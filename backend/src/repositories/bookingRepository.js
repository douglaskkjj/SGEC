
const pool = require('../config/database');

// Buscar todas as reservas
async function findAll() {
    const result = await pool.query(
        `SELECT * FROM bookings ORDER BY id`
    );

    return result.rows;
}

// Buscar reservas de um usuário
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

// Criar reserva e registrar o histórico inicial
async function create(booking) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const {
            user_id,
            space_id,
            company_id,
            start_datetime,
            end_datetime,
            purpose,
            observations,
            participants
        } = booking;

        const result = await client.query(
            `INSERT INTO bookings (
                user_id,
                space_id,
                company_id,
                start_datetime,
                end_datetime,
                purpose,
                observations,
                participants,
                status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING')
            RETURNING *`,
            [
                user_id,
                space_id,
                company_id ?? null,
                start_datetime,
                end_datetime,
                purpose ?? null,
                observations ?? null,
                participants
            ]
        );

        const newBooking = result.rows[0];

        await client.query(
            `INSERT INTO booking_status_history (
                booking_id,
                changed_by_user_id,
                previous_status,
                new_status,
                notes
            )
            VALUES ($1, $2, NULL, 'PENDING', $3)`,
            [newBooking.id, user_id, 'Reserva criada']
        );

        await client.query('COMMIT');

        return newBooking;
    } catch (error) {
        await client.query('ROLLBACK');

        if (error.code === '23P01') {
            throw new Error('Este espaço já possui uma reserva nesse horário.');
        }

        throw error;
    } finally {
        client.release();
    }
}

// update booking details
async function update(id, booking, changedByUserId = null) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const currentResult = await client.query(
            `SELECT *
             FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        const currentBooking = currentResult.rows[0];

        if (!currentBooking) {
            await client.query('ROLLBACK');
            return null;
        }

        const {
            user_id,
            space_id,
            company_id,
            start_datetime,
            end_datetime,
            purpose,
            observations,
            participants,
            status
        } = booking;

        const result = await client.query(
            `UPDATE bookings
             SET user_id = $1,
                 space_id = $2,
                 company_id = $3,
                 start_datetime = $4,
                 end_datetime = $5,
                 purpose = $6,
                 observations = $7,
                 participants = $8,
                 status = $9,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $10
             RETURNING *`,
            [
                user_id,
                space_id,
                company_id ?? null,
                start_datetime,
                end_datetime,
                purpose ?? null,
                observations ?? null,
                participants,
                status,
                id
            ]
        );

        if (currentBooking.status !== status) {
            await client.query(
                `INSERT INTO booking_status_history (
                    booking_id,
                    changed_by_user_id,
                    previous_status,
                    new_status,
                    notes
                )
                VALUES ($1, $2, $3, $4, $5)`,
                [
                    id,
                    changedByUserId,
                    currentBooking.status,
                    status,
                    booking.status_notes ?? 'Status alterado durante edição'
                ]
            );
        }

        await client.query('COMMIT');

        return result.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

// Alterar status com registro obrigatório no histórico
async function changeStatus(
    id,
    newStatus,
    changedByUserId,
    notes = null,
    allowedCurrentStatuses = []
) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const currentResult = await client.query(
            `SELECT *
             FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [id]
        );

        const currentBooking = currentResult.rows[0];

        if (!currentBooking) {
            await client.query('ROLLBACK');
            return null;
        }

        if (!allowedCurrentStatuses.includes(currentBooking.status)) {
            throw new Error(
                `Não é possível alterar uma reserva com status ${currentBooking.status}.`
            );
        }

        const updateResult = await client.query(
            `UPDATE bookings
             SET status = $1,
                 rejection_reason = $2,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $3
             RETURNING *`,
            [
                newStatus,
                newStatus === 'REJECTED' ? notes : null,
                id
            ]
        );

        await client.query(
            `INSERT INTO booking_status_history (
                booking_id,
                changed_by_user_id,
                previous_status,
                new_status,
                notes
            )
            VALUES ($1, $2, $3, $4, $5)`,
            [
                id,
                changedByUserId,
                currentBooking.status,
                newStatus,
                notes
            ]
        );

        await client.query('COMMIT');

        return updateResult.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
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
async function findConflict(
    space_id,
    start_datetime,
    end_datetime,
    excludeId = null
) {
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

// Verificar se o espaço está disponível no dia e horário solicitados
async function findAvailability(space_id, start_datetime, end_datetime, isAdmin = false) {
    const result = await pool.query(
        `SELECT *
         FROM space_availability
         WHERE space_id = $1
         AND day_of_week = EXTRACT(ISODOW FROM $2::timestamp)::INTEGER
         AND DATE($2::timestamp) = DATE($3::timestamp)
         AND start_time <= ($2::timestamp)::time
         AND end_time >= ($3::timestamp)::time
         AND ($4::BOOLEAN OR is_external_allowed = TRUE)
         LIMIT 1`,
        [space_id, start_datetime, end_datetime, isAdmin]
    );

    return result.rows[0];
}

// Verificar se existe bloqueio no período solicitado
async function findBlock(space_id, start_datetime, end_datetime) {
    const result = await pool.query(
        `SELECT *
         FROM space_blocks
         WHERE space_id = $1
         AND start_datetime < $3
         AND end_datetime > $2
         LIMIT 1`,
        [space_id, start_datetime, end_datetime]
    );

    return result.rows[0];
}

// Buscar quantidade de reservas por status
async function getBookingStatistics(startDate = null, endDate = null) {
    const result = await pool.query(
        `SELECT
            COUNT(*)::INTEGER AS total,
            COUNT(*) FILTER (WHERE status = 'PENDING')::INTEGER AS pending,
            COUNT(*) FILTER (WHERE status = 'APPROVED')::INTEGER AS approved,
            COUNT(*) FILTER (WHERE status = 'REJECTED')::INTEGER AS rejected,
            COUNT(*) FILTER (WHERE status = 'CANCELLED')::INTEGER AS cancelled
         FROM bookings
         WHERE ($1::TIMESTAMP IS NULL OR start_datetime >= $1)
         AND ($2::TIMESTAMP IS NULL OR start_datetime < $2)`,
        [startDate, endDate]
    );

    return result.rows[0];
}


// Buscar os 5 espaços mais utilizados
async function getMostUsedSpaces(startDate = null, endDate = null) {
    const result = await pool.query(
        `SELECT
            s.id,
            s.name,
            COUNT(b.id)::INTEGER AS total_bookings
         FROM spaces s
         LEFT JOIN bookings b
            ON b.space_id = s.id
            AND b.status = 'APPROVED'
            AND ($1::TIMESTAMP IS NULL OR b.start_datetime >= $1)
            AND ($2::TIMESTAMP IS NULL OR b.start_datetime < $2)
         GROUP BY s.id, s.name
         ORDER BY total_bookings DESC, s.name ASC
         LIMIT 5`,
        [startDate, endDate]
    );

    return result.rows;
}

// Buscar total de horas de utilização dos espaços
async function getTotalUsageHours(startDate = null, endDate = null) {
    const result = await pool.query(
        `SELECT
            COALESCE(
                SUM(
                    EXTRACT(EPOCH FROM (end_datetime - start_datetime)) / 3600
                ),
                0
            ) AS total_hours
         FROM bookings
         WHERE status = 'APPROVED'
         AND ($1::TIMESTAMP IS NULL OR start_datetime >= $1)
         AND ($2::TIMESTAMP IS NULL OR start_datetime < $2)`,
        [startDate, endDate]
    );

    return Number(result.rows[0].total_hours);
}

// Buscar a taxa de ocupação dos espaços
async function getOccupancyRate(startDate = null, endDate = null) {
    const result = await pool.query(
        `WITH bounds AS (
            SELECT
                COALESCE(
                    $1::DATE,
                    (SELECT MIN(start_datetime)::DATE FROM bookings)
                ) AS start_date,
                COALESCE($2::DATE, CURRENT_DATE + 1) AS end_date
        ),
        available AS (
            SELECT
                COALESCE(
                    SUM(
                        EXTRACT(EPOCH FROM (a.end_time - a.start_time)) / 3600
                    ),
                    0
                ) AS total_hours
            FROM bounds b
            CROSS JOIN LATERAL generate_series(
                b.start_date::TIMESTAMP,
                (b.end_date - 1)::TIMESTAMP,
                INTERVAL '1 day'
            ) AS calendar(day)
            INNER JOIN space_availability a
                ON a.day_of_week = EXTRACT(ISODOW FROM calendar.day)::INTEGER
            INNER JOIN spaces s
                ON s.id = a.space_id
            WHERE b.start_date IS NOT NULL
            AND b.start_date < b.end_date
        ),
        used AS (
            SELECT
                COALESCE(
                    SUM(
                        EXTRACT(EPOCH FROM (bk.end_datetime - bk.start_datetime)) / 3600
                    ),
                    0
                ) AS total_hours
            FROM bookings bk
            CROSS JOIN bounds b
            WHERE bk.status = 'APPROVED'
            AND b.start_date IS NOT NULL
            AND bk.start_datetime >= b.start_date
            AND bk.start_datetime < b.end_date
        )
        SELECT
            CASE
                WHEN available.total_hours = 0 THEN 0
                ELSE ROUND(
                    (
                        used.total_hours / available.total_hours * 100
                    )::NUMERIC,
                    2
                )
            END AS occupancy_rate
        FROM available, used`,
        [startDate, endDate]
    );

    return Number(result.rows[0].occupancy_rate);
}

async function getPeakHours(startDate = null, endDate = null) {
    const result = await pool.query(
        `SELECT
            EXTRACT(HOUR FROM slot)::INTEGER AS hour,
            LPAD(EXTRACT(HOUR FROM slot)::INTEGER::TEXT, 2, '0') || ':00' AS label,
            COUNT(*)::INTEGER AS total_bookings
         FROM bookings b
         CROSS JOIN LATERAL generate_series(
            date_trunc('hour', b.start_datetime),
            b.end_datetime - INTERVAL '1 second',
            INTERVAL '1 hour'
         ) AS slot
         WHERE b.status = 'APPROVED'
         AND ($1::TIMESTAMP IS NULL OR b.start_datetime >= $1)
         AND ($2::TIMESTAMP IS NULL OR b.start_datetime < $2)
         GROUP BY 1, 2
         ORDER BY total_bookings DESC, hour ASC
         LIMIT 5`,
        [startDate, endDate]
    );

    return result.rows;
}

async function getRequesterProfiles(startDate = null, endDate = null) {
    const result = await pool.query(
        `SELECT
            c.id AS company_id,
            COALESCE(c.name, 'Pessoa física') AS name,
            COUNT(b.id)::INTEGER AS total_bookings,
            COALESCE(
                SUM(EXTRACT(EPOCH FROM (b.end_datetime - b.start_datetime)) / 3600),
                0
            )::FLOAT8 AS total_hours
         FROM bookings b
         JOIN users u ON u.id = b.user_id
         LEFT JOIN companies c ON c.id = COALESCE(b.company_id, u.company_id)
         WHERE b.status = 'APPROVED'
         AND ($1::TIMESTAMP IS NULL OR b.start_datetime >= $1)
         AND ($2::TIMESTAMP IS NULL OR b.start_datetime < $2)
         GROUP BY c.id, c.name
         ORDER BY total_bookings DESC, name ASC
         LIMIT 10`,
        [startDate, endDate]
    );

    return result.rows;
}

async function findHistoryByBookingId(bookingId) {
    const result = await pool.query(
        `SELECT
            h.id,
            h.booking_id,
            h.previous_status,
            h.new_status,
            h.notes,
            h.changed_at,
            h.changed_by_user_id,
            u.name AS changed_by
         FROM booking_status_history h
         LEFT JOIN users u ON u.id = h.changed_by_user_id
         WHERE h.booking_id = $1
         ORDER BY h.changed_at ASC, h.id ASC`,
        [bookingId]
    );

    return result.rows;
}

module.exports = {
    findAll,
    findById,
    findByUserId,
    create,
    update,
    remove,
    findConflict,
    findAvailability,
    findBlock,
    changeStatus,
    findHistoryByBookingId,
    getBookingStatistics,
    getMostUsedSpaces,
    getTotalUsageHours,
    getOccupancyRate,
    getPeakHours,
    getRequesterProfiles
};