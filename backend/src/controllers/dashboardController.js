
const dashboardService = require('../services/dashboardService');

// Buscar dados do Dashboard
async function getDashboard(req, res) {
    try {
        const filters = {
            period: req.query.period || 'all',
            start_date: req.query.start_date,
            end_date: req.query.end_date
        };

        const dashboard = await dashboardService.getDashboard(filters);

        return res.status(200).json(dashboard);
    } catch (error) {
        console.error('Erro ao buscar dados do Dashboard:', error);

        const validationErrors = [
            'Data inválida. Utilize o formato YYYY-MM-DD.',
            'Data inválida.',
            'Informe a data inicial e a data final.',
            'A data inicial não pode ser posterior à data final.',
            'Período inválido. Utilize today, week, month ou custom.'
        ];

        if (validationErrors.includes(error.message)) {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: 'Erro ao buscar dados do Dashboard.'
        });
    }
}

module.exports = {
    getDashboard
};
