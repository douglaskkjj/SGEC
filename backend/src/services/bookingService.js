
const bookingRepository = require('../repositories/bookingRepository');
const spaceRepository = require('../repositories/spaceRepository');
const userRepository = require('../repositories/userRepository');

// Validar IDs
function validateId(id) {
    if (
        id === undefined ||
        id === null ||
        String(id).trim() === '' ||
        !Number.isInteger(Number(id)) ||
        Number(id) <= 0
    ) {
        throw new Error('ID da reserva inválido.');
    }
}

// Buscar todas as reservas
async function getAllBookings() {
    return await bookingRepository.findAll();
}

// Buscar reservas de um usuário
async function getBookingsByUserId(userId) {
    validateId(userId);
    return await bookingRepository.findByUserId(userId);
}

// Buscar reserva por ID
async function getBookingById(id) {
    validateId(id);
    return await bookingRepository.findById(id);
}

// Validar dados da reserva
async function validateBooking(booking, excludeId = null, isAdmin = false) {
    const {
        user_id,
        space_id,
        start_datetime,
        end_datetime,
        participants
    } = booking;

    if (
        !user_id ||
        !space_id ||
        !start_datetime ||
        !end_datetime ||
        participants === undefined ||
        participants === null
    ) {
        throw new Error(
            'Usuário, espaço, datas e participantes são obrigatórios.'
        );
    }

    const userId = Number(user_id);
    const spaceId = Number(space_id);
    const participantsNumber = Number(participants);

    if (
        !Number.isInteger(userId) ||
        userId <= 0 ||
        !Number.isInteger(spaceId) ||
        spaceId <= 0
    ) {
        throw new Error('Usuário ou espaço inválido.');
    }

    if (
        participants === '' ||
        !Number.isInteger(participantsNumber) ||
        participantsNumber <= 0
    ) {
        throw new Error(
            'A quantidade de participantes deve ser um inteiro maior que zero.'
        );
    }
        // Verificar se existe algum bloqueio no período solicitado
        const block = await bookingRepository.findBlock(
            spaceId,
            start_datetime,
            end_datetime
        );

        if (block) {
            throw new Error(
                `O espaço está bloqueado nesse período. Motivo: ${block.reason}`
            );
        }
        
        // Verificar se o espaço está disponível no dia e horário solicitados
        const availability = await bookingRepository.findAvailability(
            spaceId,
            start_datetime,
            end_datetime,
            isAdmin
        );

        if (!availability) {
            throw new Error(
                'O espaço não está disponível nesse dia ou horário.'
            );
        }

    const startDate = new Date(start_datetime);
    const endDate = new Date(end_datetime);

    if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime())
    ) {
        throw new Error('Data ou horário inválido.');
    }

    if (startDate >= endDate) {
        throw new Error(
            'A data de início deve ser anterior à data de término.'
        );
    }

    // Verificar se o usuário existe
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new Error('Usuário não encontrado.');
    }

    // Verificar se o espaço existe
    const space = await spaceRepository.findById(spaceId);

    if (!space) {
        throw new Error('Espaço não encontrado.');
    }

    // Verificar capacidade do espaço
    if (participantsNumber > Number(space.capacity)) {
        throw new Error(
            'A quantidade de participantes excede a capacidade do espaço.'
        );
    }

    // Verificar conflitos de horários
    const conflict = await bookingRepository.findConflict(
        spaceId,
        start_datetime,
        end_datetime,
        excludeId === null ? null : Number(excludeId)
    );

    if (conflict) {
        throw new Error(
            'Este espaço já possui uma reserva nesse horário.'
        );
    }

   return {
    ...booking,
    user_id: userId,
    space_id: spaceId,
    participants: participantsNumber,
    observations: booking.observations ?? null
};
}

// Criar uma reserva
async function createBooking(booking, isAdmin = false) {
    const validatedBooking = await validateBooking(booking, null, isAdmin);

    return await bookingRepository.create(validatedBooking);
}

async function updateBooking(id, booking, changedByUserId = null) {
    validateId(id);

    const existingBooking = await bookingRepository.findById(id);

    if (!existingBooking) {
        throw new Error('Reserva não encontrada.');
    }

    const updatedData = {
        ...existingBooking,
        ...booking,
        status: existingBooking.status
    };

    const validatedBooking = await validateBooking(updatedData, id, true);

    return await bookingRepository.update(
        id,
        validatedBooking,
        changedByUserId
    );
}

// Excluir fisicamente uma reserva
async function deleteBooking(id, userId) {
    validateId(id);
    validateId(userId);

    const existingBooking = await bookingRepository.findById(id);

    if (!existingBooking) {
        throw new Error('Reserva não encontrada.');
    }

    const booking = await bookingRepository.changeStatus(
        id,
        'CANCELLED',
        userId,
        'Reserva cancelada pela solicitação de exclusão',
        ['PENDING', 'APPROVED']
    );

    if (!booking) {
        throw new Error('Reserva não encontrada.');
    }

    return booking;
}


// Aprovar somente reservas pendentes
async function approveBooking(id, adminId) {
    validateId(id);
    validateId(adminId);

    const booking = await bookingRepository.changeStatus(
        id,
        'APPROVED',
        adminId,
        'Reserva aprovada',
        ['PENDING']
    );

    if (!booking) {
        throw new Error('Reserva não encontrada.');
    }

    return booking;
}

// Rejeitar somente reservas pendentes
async function rejectBooking(id, adminId, reason) {
    validateId(id);
    validateId(adminId);

    if (
        typeof reason !== 'string' ||
        reason.trim().length === 0
    ) {
        throw new Error(
            'A justificativa é obrigatória para rejeitar uma reserva.'
        );
    }

    const booking = await bookingRepository.changeStatus(
        id,
        'REJECTED',
        adminId,
        reason.trim(),
        ['PENDING']
    );

    if (!booking) {
        throw new Error('Reserva não encontrada.');
    }

    return booking;
}

// Cancelar reserva pendente ou aprovada
async function cancelBooking(id, userId, isAdmin = false) {
    validateId(id);
    validateId(userId);

    const existingBooking = await bookingRepository.findById(id);

    if (!existingBooking) {
        throw new Error('Reserva não encontrada.');
    }

    // Usuários comuns só podem cancelar suas próprias reservas
    if (
        !isAdmin &&
        Number(existingBooking.user_id) !== Number(userId)
    ) {
        throw new Error(
            'Você não tem permissão para cancelar esta reserva.'
        );
    }

    const booking = await bookingRepository.changeStatus(
        id,
        'CANCELLED',
        userId,
        'Reserva cancelada',
        ['PENDING', 'APPROVED']
    );

    if (!booking) {
        throw new Error('Reserva não encontrada.');
    }

    return booking;
}

async function getBookingHistory(id) {
    validateId(id);

    return await bookingRepository.findHistoryByBookingId(id);
}

module.exports = {
    getAllBookings,
    getBookingsByUserId,
    getBookingById,
    getBookingHistory,
    createBooking,
    updateBooking,
    deleteBooking,
    approveBooking,
    rejectBooking,
    cancelBooking
};
