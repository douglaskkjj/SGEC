
const bookingRepository = require('../repositories/bookingRepository');
const spaceRepository = require('../repositories/spaceRepository');
const userRepository = require('../repositories/userRepository');

// Validar ID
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
async function validateBooking(booking, excludeId = null) {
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
        throw new Error('Usuário, espaço, datas e participantes são obrigatórios.');
    }

    const participantsNumber = Number(participants);

    if (
        participants === '' ||
        !Number.isInteger(participantsNumber) ||
        participantsNumber <= 0
    ) {
        throw new Error('A quantidade de participantes deve ser um inteiro maior que zero.');
    }

    if (
        !Number.isInteger(Number(participants)) ||
        Number(participants) <= 0
    ) {
        throw new Error('A quantidade de participantes deve ser um inteiro maior que zero.');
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
        throw new Error('A data de início deve ser anterior à data de término.');
    }

    // verificar se o usuário existe
    const user = await userRepository.findById(Number(user_id));

    if (!user) {
        throw new Error('Usuário não encontrado.');
    }

    // vrificar se o espaço existe
    const space = await spaceRepository.findById(Number(space_id));

    if (!space) {
        throw new Error('Espaço não encontrado.');
    }

    if (Number(participants) > Number(space.capacity)) {
        throw new Error('A quantidade de participantes excede a capacidade do espaço.');
    }

    // verificar conflitos de horários
    const conflict = await bookingRepository.findConflict(
        Number(space_id),
        start_datetime,
        end_datetime,
        excludeId === null ? null : Number(excludeId)
    );

    if (conflict) {
        throw new Error('Este espaço já possui uma reserva nesse horário.');
    }

    // Retornar dados normalizados
    return {
        ...booking,
        user_id: Number(user_id),
        space_id: Number(space_id),
        participants: participantsNumber
    };
}

// Criar uma reserva
async function createBooking(booking) {
    const validatedBooking = await validateBooking(booking);

    return await bookingRepository.create(validatedBooking);
}

// Atualizar uma reserva
async function updateBooking(id, booking) {
    validateId(id);

    const existingBooking = await bookingRepository.findById(id);

    if (!existingBooking) {
        throw new Error('Reserva não encontrada.');
    }

    const allowedStatuses = [
    'PENDING',
    'APPROVED',
    'REJECTED',
    'CANCELLED'
    ];

    const status = String(booking.status || '').toUpperCase();

    if (!allowedStatuses.includes(status)) {
        throw new Error('Status da reserva inválido.');
    }

    booking.status = status;
    const validatedBooking = await validateBooking(booking, id);

    return await bookingRepository.update(id, validatedBooking);
}

// Excluir uma reserva
async function deleteBooking(id) {
    validateId(id);

    const existingBooking = await bookingRepository.findById(id);

    if (!existingBooking) {
        throw new Error('Reserva não encontrada.');
    }

    return await bookingRepository.remove(id);
}

module.exports = {
    getAllBookings,
    getBookingsByUserId,
    getBookingById,
    createBooking,
    updateBooking,
    deleteBooking
};
