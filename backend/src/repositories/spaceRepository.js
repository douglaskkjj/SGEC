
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
    const { name, description, type, capacity, location } = space;

    const result = await pool.query(
        `INSERT INTO spaces
        (name, description, type, capacity, location)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [name, description, type, capacity, location]
    );

    return result.rows[0];
}

async function update(id, space) {
    const { name, description, type, capacity, location } = space;

    const result = await pool.query(
        `UPDATE spaces
        SET name = $1,
            description = $2,
            type = $3,
            capacity = $4,
            location = $5
        WHERE id = $6
        RETURNING *`,
        [name, description, type, capacity, location, id]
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

module.exports = {
    findAll,
    findById,
    create,
    update,
    remove
};
