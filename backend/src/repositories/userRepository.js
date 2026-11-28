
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
    const {
        name,
        email,
        password_hash,
        role,
        cpf_cnpj,
        company_id
    } = user;

    const result = await pool.query(
        `INSERT INTO users
        (name, email, password_hash, role, cpf_cnpj, company_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, name, email, role, cpf_cnpj, company_id, created_at`,
        [
            name,
            email,
            password_hash,
            role || 'USER',
            cpf_cnpj || null,
            company_id || null
        ]
    );

    return result.rows[0];
}

// Criar empresa e usuário responsável
async function createWithCompany(user, company) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Cadastrar empresa
        const companyResult = await client.query(
            `INSERT INTO companies
            (name, corporate_name, trade_name, cnpj, email, phone)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, name, corporate_name, trade_name, cnpj, email, phone`,
            [
                company.name,
                company.corporate_name,
                company.trade_name,
                company.cnpj,
                company.email,
                company.phone
            ]
        );

        const createdCompany = companyResult.rows[0];

        // Cadastrar responsável vinculado à empresa
        const userResult = await client.query(
            `INSERT INTO users
            (name, email, password_hash, role, cpf_cnpj, company_id)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, name, email, role, cpf_cnpj, company_id, created_at`,
            [
                user.name,
                user.email,
                user.password_hash,
                user.role || 'USER',
                user.cpf_cnpj,
                createdCompany.id
            ]
        );

        await client.query('COMMIT');

        return {
            company: createdCompany,
            user: userResult.rows[0]
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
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
    createWithCompany,
    update,
    remove
};
