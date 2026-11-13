
const pool = require('../config/database');

// Buscar todas as reservas
async function findAll() {
    const result = await pool.query(
        `SELECT * FROM bookings ORDER BY id`
    );

    return result.rows;
}
async function findByUserId(userId) {
    const result = await pool.query(
        `SELECT *
        FROM bookings
        WHERE user_id = $1
        ORDER BY id`,
        [userId]
    );

    return result.rows;
}
// Buscar reserva pelo ID
async function findById(id) {
    const result = await pool.query(
        `SELECT * FROM bookings WHERE id = $1`,
        [id]
    );

    return result.rows[0];
}

// Criar uma reserva
async function create(booking) {
    const {
        user_id,
        space_id,
        company_id,
        start_datetime,
        end_datetime,
        purpose,
        participants
    } = booking;

    const result = await pool.query(
        `INSERT INTO bookings (
            user_id,
            space_id,
            company_id,
            start_datetime,
            end_datetime,
            purpose,
            participants
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
            user_id,
            space_id,
            company_id ?? null,
            start_datetime,
            end_datetime,
            purpose,
            participants
        ]
    );

    return result.rows[0];
}

// Atualizar uma reserva
async function update(id, booking) {
    const {
        user_id,
        space_id,
        company_id,
        start_datetime,
        end_datetime,
        purpose,
        participants,
        status
    } = booking;

    const result = await pool.query(
        `UPDATE bookings
        SET user_id = $1,
            space_id = $2,
            company_id = $3,
            start_datetime = $4,
            end_datetime = $5,
            purpose = $6,
            participants = $7,
            status = $8,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $9
        RETURNING *`,
        [
            user_id,
            space_id,
            company_id ?? null,
            start_datetime,
            end_datetime,
            purpose,
            participants,
            status,
            id
        ]
    );

    return result.rows[0];
}

// Excluir uma reserva
async function remove(id) {
    const result = await pool.query(
        `DELETE FROM bookings
        WHERE id = $1
        RETURNING *`,
        [id]
    );

    return result.rows[0];
}

// Verificar conflitos de horários
async function findConflict(space_id, start_datetime, end_datetime, excludeId = null) {
    const result = await pool.query(
        `SELECT 1
        FROM bookings
        WHERE space_id = $1
        AND status IN ('PENDING', 'APPROVED')
        AND start_datetime < $3
        AND end_datetime > $2
        AND ($4::INTEGER IS NULL OR id <> $4)
        LIMIT 1`,
        [space_id, start_datetime, end_datetime, excludeId]
    );

    return result.rows[0];
}


module.exports = {
    findAll,
    findById,
    findByUserId,
    create,
    update,
    remove,
    findConflict
};
