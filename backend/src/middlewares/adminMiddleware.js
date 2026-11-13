function adminMiddleware(req, res, next) {
    if (!req.user || req.user.role !== 'ADMIN') {
        return res.status(403).json({
            message: 'Acesso permitido somente para administradores.'
        });
    }

    next();
}

module.exports = adminMiddleware;