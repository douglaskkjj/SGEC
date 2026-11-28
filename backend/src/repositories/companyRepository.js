
const pool = require('../config/database');

// Buscar todas as empresas
async function findAll() {
    const result = await pool.query(
        `SELECT id, name, corporate_name, trade_name, cnpj, email, phone, created_at
         FROM companies
         ORDER BY id`
    );

    return result.rows;
}

// Buscar empresa pelo ID
async function findById(id) {
    const result = await pool.query(
        `SELECT id, name, corporate_name, trade_name, cnpj, email, phone, created_at
         FROM companies
         WHERE id = $1`,
        [id]
    );

    return result.rows[0];
}

// Buscar empresa pelo CNPJ
async function findByCnpj(cnpj) {
    const result = await pool.query(
        `SELECT *
         FROM companies
         WHERE regexp_replace(cnpj, '[^0-9]', '', 'g') = $1`,
        [cnpj.replace(/\D/g, '')]
    );

    return result.rows[0];
}

// Cadastrar empresa
async function create(company) {
    const {
        name,
        corporate_name,
        trade_name,
        cnpj,
        email,
        phone
    } = company;

    const result = await pool.query(
        `INSERT INTO companies
         (name, corporate_name, trade_name, cnpj, email, phone)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, corporate_name, trade_name, cnpj, email, phone, created_at`,
        [name, corporate_name, trade_name, cnpj, email, phone]
    );

    return result.rows[0];
}

// Atualizar empresa
async function update(id, company) {
    const {
        name,
        corporate_name,
        trade_name,
        cnpj,
        email,
        phone
    } = company;

    const result = await pool.query(
        `UPDATE companies
         SET name = $1,
             corporate_name = $2,
             trade_name = $3,
             cnpj = $4,
             email = $5,
             phone = $6
         WHERE id = $7
         RETURNING id, name, corporate_name, trade_name, cnpj, email, phone, created_at`,
        [name, corporate_name, trade_name, cnpj, email, phone, id]
    );

    return result.rows[0];
}

// Excluir empresa
async function remove(id) {
    const result = await pool.query(
        `DELETE FROM companies
         WHERE id = $1
         RETURNING id, name, corporate_name, trade_name, cnpj, email, phone, created_at`,
        [id]
    );

    return result.rows[0];
}

module.exports = {
    findAll,
    findById,
    findByCnpj,
    create,
    update,
    remove
};
