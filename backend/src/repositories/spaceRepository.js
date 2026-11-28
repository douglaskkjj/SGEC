const pool = require('../config/database');

async function findAll() {
    const result = await pool.query(
        'SELECT * FROM spaces ORDER BY id'
    );

    return result.rows;
}

async function findById(id) {
    const result = await pool.query(
        'SELECT * FROM spaces WHERE id = $1',
        [id]
    );

    return result.rows[0];
}

// Criar um novo espaço
async function create(space) {
    const {
        name,
        description,
        type,
        capacity,
        location,
        equipment,
        terms_of_use
    } = space;

    const result = await pool.query(
        `INSERT INTO spaces
        (name, description, type, capacity, location, equipment, terms_of_use)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
            name,
            description,
            type,
            capacity,
            location,
            equipment,
            terms_of_use
        ]
    );

    return result.rows[0];
}

// Atualizar um espaço existente
async function update(id, space) {
    const {
        name,
        description,
        type,
        capacity,
        location,
        equipment,
        terms_of_use
    } = space;

    const result = await pool.query(
        `UPDATE spaces
        SET name = $1,
            description = $2,
            type = $3,
            capacity = $4,
            location = $5,
            equipment = $6,
            terms_of_use = $7
        WHERE id = $8
        RETURNING *`,
        [
            name,
            description,
            type,
            capacity,
            location,
            equipment,
            terms_of_use,
            id
        ]
    );

    return result.rows[0];
}

// excluir espaço
async function remove(id) {
    const result = await pool.query(
        'DELETE FROM spaces WHERE id = $1 RETURNING *',
        [id]
    );

    return result.rows[0];
}

// Buscar quantidade total de espaços cadastrados
async function getSpaceCount() {
    const result = await pool.query(
        `SELECT COUNT(*)::INTEGER AS total
         FROM spaces`
    );

    return result.rows[0];
}

// Listar todas as disponibilidades
async function findAllAvailability() {
    const result = await pool.query(
        `SELECT sa.*, s.name AS space_name
         FROM space_availability sa
         JOIN spaces s ON s.id = sa.space_id
         ORDER BY sa.space_id, sa.day_of_week, sa.start_time`
    );

    return result.rows;
}

// Listar disponibilidades de um espaço
async function findAvailabilityBySpace(spaceId) {
    const result = await pool.query(
        `SELECT *
         FROM space_availability
         WHERE space_id = $1
         ORDER BY day_of_week, start_time`,
        [spaceId]
    );

    return result.rows;
}

// Buscar disponibilidade pelo ID
async function findAvailabilityById(id) {
    const result = await pool.query(
        'SELECT * FROM space_availability WHERE id = $1',
        [id]
    );

    return result.rows[0];
}

// Verificar sobreposição de horários
async function findAvailabilityConflict(
    spaceId,
    dayOfWeek,
    startTime,
    endTime,
    excludeId = null
) {
    const result = await pool.query(
        `SELECT *
         FROM space_availability
         WHERE space_id = $1
         AND day_of_week = $2
         AND start_time < $4
         AND end_time > $3
         AND ($5::INTEGER IS NULL OR id != $5)
         LIMIT 1`,
        [spaceId, dayOfWeek, startTime, endTime, excludeId]
    );

    return result.rows[0];
}

// Criar disponibilidade
async function createAvailability(data) {
    const {
        space_id,
        day_of_week,
        start_time,
        end_time,
        is_external_allowed
    } = data;

    const result = await pool.query(
        `INSERT INTO space_availability
         (space_id, day_of_week, start_time, end_time, is_external_allowed)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
            space_id,
            day_of_week,
            start_time,
            end_time,
            is_external_allowed
        ]
    );

    return result.rows[0];
}

// Atualizar disponibilidade
async function updateAvailability(id, data) {
    const {
        day_of_week,
        start_time,
        end_time,
        is_external_allowed
    } = data;

    const result = await pool.query(
        `UPDATE space_availability
         SET day_of_week = $1,
             start_time = $2,
             end_time = $3,
             is_external_allowed = $4
         WHERE id = $5
         RETURNING *`,
        [
            day_of_week,
            start_time,
            end_time,
            is_external_allowed,
            id
        ]
    );

    return result.rows[0];
}

// Excluir disponibilidade
async function removeAvailability(id) {
    const result = await pool.query(
        `DELETE FROM space_availability
         WHERE id = $1
         RETURNING *`,
        [id]
    );

    return result.rows[0];
}

// Listar todos os bloqueios
async function findAllBlocks() {
    const result = await pool.query(
        `SELECT sb.*, s.name AS space_name
         FROM space_blocks sb
         JOIN spaces s ON s.id = sb.space_id
         ORDER BY sb.start_datetime`
    );

    return result.rows;
}

// Listar bloqueios de um espaço
async function findBlocksBySpace(spaceId) {
    const result = await pool.query(
        `SELECT *
         FROM space_blocks
         WHERE space_id = $1
         ORDER BY start_datetime`,
        [spaceId]
    );

    return result.rows;
}

// Buscar bloqueio pelo ID
async function findBlockById(id) {
    const result = await pool.query(
        'SELECT * FROM space_blocks WHERE id = $1',
        [id]
    );

    return result.rows[0];
}

// Verificar sobreposição de bloqueios
async function findBlockConflict(
    spaceId,
    startDatetime,
    endDatetime,
    excludeId = null
) {
    const result = await pool.query(
        `SELECT *
         FROM space_blocks
         WHERE space_id = $1
         AND start_datetime < $3
         AND end_datetime > $2
         AND ($4::INTEGER IS NULL OR id != $4)
         LIMIT 1`,
        [spaceId, startDatetime, endDatetime, excludeId]
    );

    return result.rows[0];
}

// Criar bloqueio
async function createBlock(data) {
    const {
        space_id,
        created_by_user_id,
        start_datetime,
        end_datetime,
        reason
    } = data;

    const result = await pool.query(
        `INSERT INTO space_blocks
         (space_id, created_by_user_id, start_datetime, end_datetime, reason)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
            space_id,
            created_by_user_id,
            start_datetime,
            end_datetime,
            reason
        ]
    );

    return result.rows[0];
}

// Atualizar bloqueio
async function updateBlock(id, data) {
    const {
        start_datetime,
        end_datetime,
        reason
    } = data;

    const result = await pool.query(
        `UPDATE space_blocks
         SET start_datetime = $1,
             end_datetime = $2,
             reason = $3
         WHERE id = $4
         RETURNING *`,
        [start_datetime, end_datetime, reason, id]
    );

    return result.rows[0];
}

// Excluir bloqueio
async function removeBlock(id) {
    const result = await pool.query(
        `DELETE FROM space_blocks
         WHERE id = $1
         RETURNING *`,
        [id]
    );

    return result.rows[0];
}


// Buscar eventos da agenda de um espaço em determinado período
async function findCalendarEvents(spaceId, startDate, endDate) {
    const result = await pool.query(
        `SELECT
            id,
            space_id,
            TO_CHAR(start_datetime, 'YYYY-MM-DD"T"HH24:MI:SS') AS start,
            TO_CHAR(end_datetime, 'YYYY-MM-DD"T"HH24:MI:SS') AS "end",
            status AS type,
            purpose AS description
         FROM bookings
         WHERE space_id = $1
         AND status IN ('PENDING', 'APPROVED')
         AND start_datetime < $3
         AND end_datetime > $2

         UNION ALL

         SELECT
            id,
            space_id,
            TO_CHAR(start_datetime, 'YYYY-MM-DD"T"HH24:MI:SS') AS start,
            TO_CHAR(end_datetime, 'YYYY-MM-DD"T"HH24:MI:SS') AS "end",
            'BLOCKED' AS type,
            reason AS description
         FROM space_blocks
         WHERE space_id = $1
         AND start_datetime < $3
         AND end_datetime > $2

         ORDER BY start`,
        [spaceId, startDate, endDate]
    );

    return result.rows;
}

module.exports = {
    findAll,
    findById,
    create,
    update,
    remove,
    getSpaceCount,

    findAllAvailability,
    findAvailabilityBySpace,
    findAvailabilityById,
    findAvailabilityConflict,
    createAvailability,
    updateAvailability,
    removeAvailability,

    findAllBlocks,
    findBlocksBySpace,
    findBlockById,
    findBlockConflict,
    createBlock,
    updateBlock,
    removeBlock,
    findCalendarEvents
};