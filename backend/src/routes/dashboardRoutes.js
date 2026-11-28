const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Indicadores e estatísticas do sistema
 */

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Consultar indicadores do Dashboard
 *     description: Retorna estatísticas das reservas, quantidade de espaços, os cinco espaços mais utilizados e o total de horas de utilização dos espaços, com filtros por período.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         required: false
 *         schema:
 *           type: string
 *           enum: [all, today, week, month, custom]
 *           default: all
 *         description: Período das estatísticas.
 *       - in: query
 *         name: start_date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *           example: '2026-11-01'
 *         description: Data inicial. Obrigatória quando period=custom.
 *       - in: query
 *         name: end_date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *           example: '2026-11-27'
 *         description: Data final. Obrigatória quando period=custom.
 *     responses:
 *       200:
 *         description: Indicadores retornados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 period:
 *                   type: string
 *                 bookings:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     pending:
 *                       type: integer
 *                     approved:
 *                       type: integer
 *                     rejected:
 *                       type: integer
 *                     cancelled:
 *                       type: integer
 *                 spaces:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                 most_used_spaces:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       total_bookings:
 *                         type: integer
 *                 total_usage_hours:
 *                   type: number
 *                   format: double
 *                   description: Total de horas de utilização dos espaços em reservas aprovadas.
 *                   example: 12.5
 *                 occupancy_rate:
 *                   type: number
 *                   format: double
 *                   description: Taxa de ocupação dos espaços em porcentagem, considerando reservas aprovadas e horas disponíveis.
 *                   example: 0.45
 *                 peak_hours:
 *                   type: array
 *                   description: Os 5 horários com mais reservas aprovadas.
 *                   items:
 *                     type: object
 *                     properties:
 *                       hour:
 *                         type: integer
 *                       label:
 *                         type: string
 *                         example: "14:00"
 *                       total_bookings:
 *                         type: integer
 *                 requester_profiles:
 *                   type: array
 *                   description: Empresas (ou pessoa física) que mais reservam.
 *                   items:
 *                     type: object
 *                     properties:
 *                       company_id:
 *                         type: integer
 *                         nullable: true
 *                       name:
 *                         type: string
 *                       total_bookings:
 *                         type: integer
 *                       total_hours:
 *                         type: number
 *       400:
 *         description: Parâmetros ou período inválidos
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Acesso permitido somente para administradores
 *       500:
 *         description: Erro interno do servidor
 */

router.get(
    '/',
    authMiddleware,
    adminMiddleware,
    dashboardController.getDashboard
);

module.exports = router;