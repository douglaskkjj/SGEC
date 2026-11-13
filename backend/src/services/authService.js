
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const userRepository = require('../repositories/userRepository');

async function login(email, password) {
    if (!email || !password) {
        throw new Error('E-mail e senha são obrigatórios.');
    }
    const user = await userRepository.findByEmail(email);

    if (!user) {
        throw new Error('E-mail ou senha incorretos.');
    }
    const passwordMatch = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatch) {
        throw new Error('E-mail ou senha incorretos.');
    }

    // token de autenticação
    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1d'
        }
    );

    return {
        message: 'Login realizado com sucesso!',
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
}

module.exports = {
    login
};
