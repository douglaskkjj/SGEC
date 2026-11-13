const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET não configurado.');

    return res.status(500).json({
        message: 'Erro interno de configuração do servidor.'
    });
}

    if (!authHeader) {
        return res.status(401).json({
            message: 'Token de autenticação não informado.'
        });
    }

    const parts = authHeader.split(' ');

    if (
    parts.length !== 2 ||
    parts[0].toLowerCase() !== 'bearer' ||
    !parts[1]
) {
        return res.status(401).json({
            message: 'Formato do token inválido.'
        });
    }

    const token = parts[1];

    try {
        // Verifica se o token é válido
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Token inválido ou expirado.'
        });
    }
}

module.exports = authMiddleware;
