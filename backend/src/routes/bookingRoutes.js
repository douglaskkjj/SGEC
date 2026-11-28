
const express = require('express');
const router = express.Router();

// Imports
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware);

// Rotas

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Criar uma reserva
 *     description: Solicita a reserva de um espaço. O usuário autenticado será automaticamente definido como responsável pela reserva.
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - space_id
 *               - start_datetime
 *               - end_datetime
 *               - participants
 *             properties:
 *               space_id:
 *                 type: integer
 *                 example: 1
 *               company_id:
 *                 type: integer
 *                 nullable: true
 *                 example: null
 *               start_datetime:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-11-15T09:00:00"
 *               end_datetime:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-11-15T10:00:00"
 *               participants:
 *                 type: integer
 *                 example: 4
 *     responses:
 *       201:
 *         description: Reserva criada com sucesso.
 *       400:
 *         description: Dados inválidos ou conflito de horário.
 *       401:
 *         description: Token não informado ou inválido.
 *       404:
 *         description: Usuário ou espaço não encontrado.
 *       409:
 *         description: Espaço já possui uma reserva nesse horário.
 */
router.post('/', bookingController.create);

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Listar reservas
 *     description: Administradores visualizam todas as reservas. Usuários comuns visualizam somente suas próprias reservas.
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reservas retornada com sucesso.
 *       401:
 *         description: Token não informado ou inválido.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get('/', bookingController.getAll);

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Buscar reserva por ID
 *     description: Retorna os detalhes de uma reserva. Usuários comuns só podem consultar suas próprias reservas.
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da reserva.
 *     responses:
 *       200:
 *         description: Reserva encontrada.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: Token não informado ou inválido.
 *       403:
 *         description: Você não tem permissão para visualizar esta reserva.
 *       404:
 *         description: Reserva não encontrada.
 */
router.get('/:id', bookingController.getById);

/**
 * @swagger
 * /api/bookings/{id}/history:
 *   get:
 *     summary: Consultar histórico de status da reserva
 *     description: Retorna, em ordem cronológica, todas as mudanças de status da reserva. O dono da reserva e os administradores têm acesso.
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da reserva.
 *     responses:
 *       200:
 *         description: Histórico retornado com sucesso.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: Token não informado ou inválido.
 *       403:
 *         description: Você não tem permissão para visualizar o histórico desta reserva.
 *       404:
 *         description: Reserva não encontrada.
 */
router.get('/:id/history', bookingController.getHistory);

/**
 * @swagger
 * /api/bookings/{id}:
 *   put:
 *     summary: Atualizar reserva
 *     description: Atualiza os dados de uma reserva. Somente administradores podem realizar esta operação.
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da reserva.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user_id:
 *                 type: integer
 *                 example: 2
 *               space_id:
 *                 type: integer
 *                 example: 1
 *               company_id:
 *                 type: integer
 *                 nullable: true
 *                 example: null
 *               start_datetime:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-11-15T09:00:00"
 *               end_datetime:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-11-15T10:00:00"
 *               participants:
 *                 type: integer
 *                 example: 4
 *               status:
 *                 type: string
 *                 enum: [PENDING, APPROVED, REJECTED, CANCELLED]
 *                 example: APPROVED
 *     responses:
 *       200:
 *         description: Reserva atualizada com sucesso.
 *       400:
 *         description: Dados inválidos.
 *       401:
 *         description: Token não informado ou inválido.
 *       403:
 *         description: Somente administradores podem atualizar reservas.
 *       404:
 *         description: Reserva, usuário ou espaço não encontrado.
 *       409:
 *         description: Conflito de horário com outra reserva.
 */
router.put('/:id', bookingController.update);

/**
 * @swagger
 * /api/bookings/{id}:
 *   delete:
 *     summary: Excluir reserva
 *     description: Administradores podem excluir qualquer reserva. Usuários comuns podem excluir somente suas próprias reservas.
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da reserva.
 *     responses:
 *       200:
 *         description: Reserva excluída com sucesso.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: Token não informado ou inválido.
 *       403:
 *         description: Você não tem permissão para excluir esta reserva.
 *       404:
 *         description: Reserva não encontrada.
 */
router.delete('/:id', bookingController.remove);

/**
 * @swagger
 * /api/bookings/{id}/approve:
 *   post:
 *     summary: Aprovar reserva
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reserva aprovada com sucesso.
 *       400:
 *         description: Não foi possível aprovar a reserva.
 *       403:
 *         description: Somente administradores podem aprovar.
 *       404:
 *         description: Reserva não encontrada.
 */
router.post('/:id/approve', bookingController.approve);

/**
 * @swagger
 * /api/bookings/{id}/reject:
 *   post:
 *     summary: Rejeitar reserva
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 example: O espaço não estará disponível nessa data.
 *     responses:
 *       200:
 *         description: Reserva rejeitada com sucesso.
 *       400:
 *         description: Justificativa ausente ou dados inválidos.
 *       403:
 *         description: Somente administradores podem rejeitar.
 *       404:
 *         description: Reserva não encontrada.
 */
router.post('/:id/reject', bookingController.reject);

/**
 * @swagger
 * /api/bookings/{id}/cancel:
 *   post:
 *     summary: Cancelar reserva
 *     tags: [Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reserva cancelada com sucesso.
 *       400:
 *         description: Não foi possível cancelar a reserva.
 *       403:
 *         description: Sem permissão para cancelar.
 *       404:
 *         description: Reserva não encontrada.
 */
router.post('/:id/cancel', bookingController.cancel);


module.exports = router;
