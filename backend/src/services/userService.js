
const userRepository = require('../repositories/userRepository');
const bcrypt = require('bcryptjs');

// Validar ID
function validateId(id) {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error('ID do usuário inválido.');
    }
}
async function getAllUsers() {
    return await userRepository.findAll();
}

async function getUserById(id) {
    validateId(id);
    return await userRepository.findById(id);
}

// criar usuário
async function createUser(user) {
    const { name, email, password } = user;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof email !== 'string' ||
        !email.trim() ||
        typeof password !== 'string' ||
        !password
    ) {
        throw new Error('Nome, e-mail e senha são obrigatórios.');
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
        throw new Error('E-mail inválido.');
    }

    if (password.length < 8) {
        throw new Error('A senha deve ter pelo menos 8 caracteres.');
    }

    const existingUser = await userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    const password_hash = await bcrypt.hash(password, 10);

    return await userRepository.create({
        name: normalizedName,
        email: normalizedEmail,
        password_hash,
        role: 'USER'
    });
}

// atualizar usuário
async function updateUser(id, user) {
    validateId(id);

    const { name, email } = user;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof email !== 'string' ||
        !email.trim()
    ) {
        throw new Error('Nome e e-mail são obrigatórios.');
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
        throw new Error('E-mail inválido.');
    }

    const existingUser = await userRepository.findById(id);

    if (!existingUser) {
        throw new Error('Usuário não encontrado.');
    }

    const userWithEmail = await userRepository.findByEmail(normalizedEmail);

    if (userWithEmail && Number(userWithEmail.id) !== Number(id)) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    return await userRepository.update(id, {
        name: normalizedName,
        email: normalizedEmail
    });
}

// excluir usuário
async function deleteUser(id) {
    validateId(id);

    const existingUser = await userRepository.findById(id);

    if (!existingUser) {
        throw new Error('Usuário não encontrado.');
    }

    return await userRepository.remove(id);
}

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
