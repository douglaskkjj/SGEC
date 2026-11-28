
const bookingService = require('../services/bookingService');

// Listar reservas
async function getAll(req, res) {
    try {
        let bookings;

        if (req.user.role === 'ADMIN') {
            bookings = await bookingService.getAllBookings();
        } else {
            bookings = await bookingService.getBookingsByUserId(req.user.id);
        }

        return res.status(200).json(bookings);
    } catch (error) {
        console.error('Erro ao listar reservas:', error.message);

        return res.status(500).json({
            message: 'Erro interno ao buscar reservas.'
        });
    }
}

// Buscar reserva por ID
async function getById(req, res) {
    try {
        const booking = await bookingService.getBookingById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: 'Reserva não encontrada.'
            });
        }

        if (
            req.user.role !== 'ADMIN' &&
            Number(booking.user_id) !== Number(req.user.id)
        ) {
            return res.status(403).json({
                message: 'Você não tem permissão para visualizar esta reserva.'
            });
        }

        return res.status(200).json(booking);
    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
}

// Criar reserva
async function create(req, res) {
    try {
        const booking = await bookingService.createBooking(
            {
                ...req.body,
                user_id: req.user.id
            },
            req.user.role === 'ADMIN'
        );

        return res.status(201).json({
            message: 'Reserva criada com sucesso!',
            booking
        });
    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
}

// Atualizar reserva (somente ADMIN)
async function update(req, res) {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Somente administradores podem atualizar reservas.'
            });
        }

        const booking = await bookingService.updateBooking(
            req.params.id,
            req.body,
            req.user.id
        );

        return res.status(200).json({
            message: 'Reserva atualizada com sucesso!',
            booking
        });
    } catch (error) {
        const status = error.message === 'Reserva não encontrada.'
            ? 404
            : 400;

        return res.status(status).json({
            message: error.message
        });
    }
}

// Excluir reserva 
async function remove(req, res) {
    try {
        const existingBooking = await bookingService.getBookingById(
            req.params.id
        );

        if (!existingBooking) {
            return res.status(404).json({
                message: 'Reserva não encontrada.'
            });
        }

        if (
            req.user.role !== 'ADMIN' &&
            Number(existingBooking.user_id) !== Number(req.user.id)
        ) {
            return res.status(403).json({
                message: 'Você não tem permissão para cancelar esta reserva.'
            });
        }

        const booking = await bookingService.deleteBooking(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            message: 'Reserva cancelada com sucesso!',
            booking
        });
    } catch (error) {
        const status = error.message === 'Reserva não encontrada.'
            ? 404
            : 400;

        return res.status(status).json({
            message: error.message
        });
    }
}


// Aprovar reserva (somente ADMIN)
async function approve(req, res) {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Somente administradores podem aprovar reservas.'
            });
        }

        const booking = await bookingService.approveBooking(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            message: 'Reserva aprovada com sucesso!',
            booking
        });
    } catch (error) {
        const status = error.message === 'Reserva não encontrada.'
            ? 404
            : 400;

        return res.status(status).json({
            message: error.message
        });
    }
}

// Rejeitar reserva (somente ADMIN)
async function reject(req, res) {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Somente administradores podem rejeitar reservas.'
            });
        }

        const booking = await bookingService.rejectBooking(
            req.params.id,
            req.user.id,
            req.body.reason
        );

        return res.status(200).json({
            message: 'Reserva rejeitada com sucesso!',
            booking
        });
    } catch (error) {
        const status = error.message === 'Reserva não encontrada.'
            ? 404
            : 400;

        return res.status(status).json({
            message: error.message
        });
    }
}

// Cancelar reserva (proprietário ou ADMIN)
async function cancel(req, res) {
    try {
        const booking = await bookingService.cancelBooking(
            req.params.id,
            req.user.id,
            req.user.role === 'ADMIN'
        );

        return res.status(200).json({
            message: 'Reserva cancelada com sucesso!',
            booking
        });
    } catch (error) {
        const status = error.message === 'Reserva não encontrada.'
            ? 404
            : error.message.includes('permissão')
                ? 403
                : 400;

        return res.status(status).json({
            message: error.message
        });
    }
}

async function getHistory(req, res) {
    try {
        const booking = await bookingService.getBookingById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: 'Reserva não encontrada.'
            });
        }

        if (
            req.user.role !== 'ADMIN' &&
            Number(booking.user_id) !== Number(req.user.id)
        ) {
            return res.status(403).json({
                message: 'Você não tem permissão para visualizar o histórico desta reserva.'
            });
        }

        const history = await bookingService.getBookingHistory(req.params.id);

        return res.status(200).json(history);
    } catch (error) {
        return res.status(400).json({
            message: error.message
        });
    }
}

module.exports = {
    getAll,
    getById,
    getHistory,
    create,
    update,
    remove,
    approve,
    reject,
    cancel
};
