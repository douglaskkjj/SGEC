
const pool = require('../config/database');

// Buscar todos os usuários
async function findAll() {
    const result = await pool.query(
        `SELECT id, name, email, role, created_at
        FROM users
        ORDER BY id`
    );

    return result.rows;
}

// Buscar usuário pelo ID
async function findById(id) {
    const result = await pool.query(
        `SELECT id, name, email, role, created_at
        FROM users
        WHERE id = $1`,
        [id]
    );

    return result.rows[0];
}
async function findByEmail(email) {
    const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
    );

    return result.rows[0];
}

// Cadastrar usuário
async function create(user) {
    const { name, email, password_hash, role } = user;

    const result = await pool.query(
        `INSERT INTO users
        (name, email, password_hash, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, role, created_at`,
        [name, email, password_hash, role || 'USER']
    );

    return result.rows[0];
}
async function update(id, user) {
    const { name, email } = user;

    const result = await pool.query(
        `UPDATE users
        SET name = $1,
            email = $2
        WHERE id = $3
        RETURNING id, name, email, role, created_at`,
        [name, email, id]
    );

    return result.rows[0];
}
async function remove(id) {
    const result = await pool.query(
        `DELETE FROM users
        WHERE id = $1
        RETURNING id, name, email, role, created_at`,
        [id]
    );

    return result.rows[0];
}

module.exports = {
    findAll,
    findById,
    findByEmail,
    create,
    update,
    remove
};
