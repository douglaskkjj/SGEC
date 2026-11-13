
const bookingService = require('../services/bookingService');

async function getAll(req, res) {
    try {
        let bookings;

        if (req.user.role === 'ADMIN') {
            bookings = await bookingService.getAllBookings();
        } else {
            bookings = await bookingService.getBookingsByUserId(req.user.id);
        }

        res.status(200).json(bookings);

    } catch (error) {
        console.error('Erro ao listar reservas:', error.message);

        res.status(500).json({
            message: 'Erro interno ao buscar reservas.'
        });
    }
}

async function getById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID de reserva inválido.'
            });
        }

        const booking = await bookingService.getBookingById(id);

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
        return res.status(500).json({
            message: 'Erro interno ao buscar reserva.'
        });
    }
}

async function create(req, res) {
    try {
        const booking = await bookingService.createBooking({
            ...req.body,
            user_id: req.user.id
        });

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

async function update(req, res) {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Somente administradores podem atualizar reservas.'
            });
        }

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID de reserva inválido.'
            });
        }

        const booking = await bookingService.updateBooking(id, req.body);

        return res.status(200).json({
            message: 'Reserva atualizada com sucesso!',
            booking
        });

    } catch (error) {
        const status = error.message === 'Reserva não encontrada.' ? 404 : 400;

        return res.status(status).json({
            message: error.message
        });
    }
}

async function remove(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID de reserva inválido.'
            });
        }

        const booking = await bookingService.getBookingById(id);

        if (!booking) {
            return res.status(404).json({
                message: 'Reserva não encontrada.'
            });
        }
//  apenas adm 
        if (
            req.user.role !== 'ADMIN' &&
            Number(booking.user_id) !== Number(req.user.id)
        ) {
            return res.status(403).json({
                message: 'Você não tem permissão para excluir esta reserva.'
            });
        }

        await bookingService.deleteBooking(id);

        return res.status(200).json({
            message: 'Reserva excluída com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao excluir reserva:', error.message);

        return res.status(500).json({
            message: 'Erro interno ao excluir reserva.'
    });
}
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};