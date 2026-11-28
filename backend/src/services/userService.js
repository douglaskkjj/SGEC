const userRepository = require('../repositories/userRepository');
const bcrypt = require('bcryptjs');

const companyRepository = require('../repositories/companyRepository');
const companyService = require('./companyService');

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


function normalizeCpf(cpf) {
    if (typeof cpf !== 'string' || !cpf.trim()) {
        throw new Error('O CPF do responsável é obrigatório.');
    }

    const digits = cpf.replace(/\D/g, '');

    if (
        digits.length !== 11 ||
        /^(\d)\1{10}$/.test(digits)
    ) {
        throw new Error('CPF inválido.');
    }

    let sum = 0;

    for (let i = 0; i < 9; i++) {
        sum += Number(digits[i]) * (10 - i);
    }

    let firstDigit = (sum * 10) % 11;
    if (firstDigit === 10) firstDigit = 0;

    if (firstDigit !== Number(digits[9])) {
        throw new Error('CPF inválido.');
    }

    sum = 0;

    for (let i = 0; i < 10; i++) {
        sum += Number(digits[i]) * (11 - i);
    }

    let secondDigit = (sum * 10) % 11;
    if (secondDigit === 10) secondDigit = 0;

    if (secondDigit !== Number(digits[10])) {
        throw new Error('CPF inválido.');
    }

    return digits;
}

// criar usuário

async function createUser(user) {
    const {
        person_type,
        name,
        email,
        password,
        cpf_cnpj
    } = user;

    if (!['PF', 'PJ'].includes(person_type)) {
        throw new Error('Tipo de cadastro inválido. Informe PF ou PJ.');
    }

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

    const normalizedCpf = normalizeCpf(cpf_cnpj);

    const existingUser = await userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    const password_hash = await bcrypt.hash(password, 10);

    // Cadastro de pf
    if (person_type === 'PF') {
        return await userRepository.create({
            name: normalizedName,
            email: normalizedEmail,
            password_hash,
            role: 'USER',
            cpf_cnpj: normalizedCpf,
            company_id: null
        });
    }

    // Cadastro de pj
    if (!user.company || typeof user.company !== 'object') {
        throw new Error('Os dados da empresa são obrigatórios.');
    }

    const normalizedCompany = companyService.validateCompany(
        user.company
    );

    const existingCompany = await companyRepository.findByCnpj(
        normalizedCompany.cnpj
    );

    if (existingCompany) {
        throw new Error('Este CNPJ já está cadastrado.');
    }

    return await userRepository.createWithCompany(
        {
            name: normalizedName,
            email: normalizedEmail,
            password_hash,
            role: 'USER',
            cpf_cnpj: normalizedCpf
        },
        normalizedCompany
    );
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
