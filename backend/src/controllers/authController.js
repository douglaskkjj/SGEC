const authService = require('../services/authService');

async function login(req, res) {
    try {
        const { email, password } = req.body;

        const result = await authService.login(email, password);

        return res.status(200).json(result);

    } catch (error) {
        if (
            error.message === 'E-mail e senha são obrigatórios.' ||
            error.message === 'E-mail ou senha incorretos.'
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error('Erro no login:', error);

        return res.status(500).json({
            message: 'Erro interno ao realizar login.'
        });
    }
}

module.exports = {
    login
};
