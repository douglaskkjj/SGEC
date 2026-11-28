
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const spaceController = require('../controllers/spaceController');
const spaceService = require('../services/spaceService');

// Todas as rotas exigem autenticação
router.use(authMiddleware);



// ESPAÇOS


/**
 * @swagger
 * /api/spaces/{id}/calendar:
 *   get:
 *     summary: Consultar agenda de um espaço
 *     tags: [Spaces]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do espaço
 *       - in: query
 *         name: start_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Data e horário inicial do período
 *       - in: query
 *         name: end_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Data e horário final do período
 *     responses:
 *       200:
 *         description: Eventos da agenda encontrados
 *       400:
 *         description: Parâmetros inválidos
 *       404:
 *         description: Espaço não encontrado
 */
router.get('/:id/calendar', async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const events = await spaceService.getSpaceCalendar(
            req.params.id,
            start_date,
            end_date,
            req.user.role === 'ADMIN'
        );

        return res.status(200).json(events);
    } catch (error) {
        const status = error.message === 'Espaço não encontrado.'
            ? 404
            : 400;

        return res.status(status).json({
            message: error.message
        });
    }
});


/**
 * @swagger
 * tags:
 *   - name: Spaces
 *     description: Gerenciamento dos espaços físicos
 */

/**
 * @swagger
 * /api/spaces:
 *   get:
 *     summary: Listar todos os espaços
 *     tags: [Spaces]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de espaços cadastrados.
 *
 *   post:
 *     summary: Cadastrar um novo espaço
 *     tags: [Spaces]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - type
 *               - capacity
 *             properties:
 *               name:
 *                 type: string
 *                 example: Laboratório de Informática
 *               description:
 *                 type: string
 *                 example: Laboratório para aulas e pesquisas
 *               type:
 *                 type: string
 *                 example: Laboratório
 *               capacity:
 *                 type: integer
 *                 example: 20
 *               location:
 *                 type: string
 *                 example: Bloco A
 *               equipment:
 *                 type: string
 *                 example: 20 computadores e 1 projetor
 *               terms_of_use:
 *                 type: string
 *                 example: Manter o espaço organizado
 *     responses:
 *       201:
 *         description: Espaço cadastrado com sucesso.
 *       400:
 *         description: Dados inválidos.
 *       403:
 *         description: Acesso permitido somente para administradores.
 */

/**
 * @swagger
 * /api/spaces/{id}:
 *   get:
 *     summary: Buscar espaço por ID
 *     tags: [Spaces]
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
 *         description: Espaço encontrado.
 *       404:
 *         description: Espaço não encontrado.
 *
 *   put:
 *     summary: Atualizar espaço
 *     tags: [Spaces]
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
 *               - name
 *               - type
 *               - capacity
 *             properties:
 *               name:
 *                 type: string
 *                 example: Laboratório atualizado
 *               description:
 *                 type: string
 *               type:
 *                 type: string
 *                 example: Laboratório
 *               capacity:
 *                 type: integer
 *                 example: 25
 *               location:
 *                 type: string
 *               equipment:
 *                 type: string
 *               terms_of_use:
 *                 type: string
 *     responses:
 *       200:
 *         description: Espaço atualizado com sucesso.
 *       400:
 *         description: Dados inválidos.
 *       404:
 *         description: Espaço não encontrado.
 *
 *   delete:
 *     summary: Excluir espaço
 *     tags: [Spaces]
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
 *         description: Espaço excluído com sucesso.
 *       404:
 *         description: Espaço não encontrado.
 *       403:
 *         description: Acesso permitido somente para administradores.
 */

// Cadastrar espaço
router.post('/', adminMiddleware, spaceController.create);

// Listar espaços
router.get('/', spaceController.getAll);

// Atualizar espaço
router.put('/:id', adminMiddleware, spaceController.update);

// Excluir espaço
router.delete('/:id', adminMiddleware, spaceController.remove);

// DISPONIBILIDADE SEMANAL
/**
 * @swagger
 * /api/spaces/availability:
 *   get:
 *     summary: Listar todas as disponibilidades
 *     tags: [Disponibilidade]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de disponibilidades.
 */
router.get('/availability', spaceController.getAllAvailability);

/**
 * @swagger
 * /api/spaces/{id}/availability:
 *   get:
 *     summary: Listar disponibilidade de um espaço
 *     tags: [Disponibilidade]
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
 *         description: Disponibilidades encontradas.
 *       404:
 *         description: Espaço não encontrado.
 */
router.get('/:id/availability', spaceController.getSpaceAvailability);

/**
 * @swagger
 * /api/spaces/{id}/availability:
 *   post:
 *     summary: Cadastrar disponibilidade semanal
 *     description: Operação permitida somente para administradores.
 *     tags: [Disponibilidade]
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
 *               - day_of_week
 *               - start_time
 *               - end_time
 *             properties:
 *               day_of_week:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 7
 *                 example: 1
 *               start_time:
 *                 type: string
 *                 example: "08:00"
 *               end_time:
 *                 type: string
 *                 example: "18:00"
 *               is_external_allowed:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Disponibilidade cadastrada.
 *       400:
 *         description: Dados inválidos ou horário sobreposto.
 *       404:
 *         description: Espaço não encontrado.
 *       403:
 *         description: Acesso permitido somente para administradores.
 */
router.post(
    '/:id/availability',
    adminMiddleware,
    spaceController.createAvailability
);

/**
 * @swagger
 * /api/spaces/availability/{availabilityId}:
 *   put:
 *     summary: Atualizar disponibilidade
 *     tags: [Disponibilidade]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: availabilityId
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
 *               - day_of_week
 *               - start_time
 *               - end_time
 *               - is_external_allowed
 *             properties:
 *               day_of_week:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 7
 *                 example: 1
 *               start_time:
 *                 type: string
 *                 example: "08:00"
 *               end_time:
 *                 type: string
 *                 example: "18:00"
 *               is_external_allowed:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Disponibilidade atualizada.
 *       400:
 *         description: Dados inválidos ou horário sobreposto.
 *       404:
 *         description: Disponibilidade não encontrada.
 */
router.put(
    '/availability/:availabilityId',
    adminMiddleware,
    spaceController.updateAvailability
);

/**
 * @swagger
 * /api/spaces/availability/{availabilityId}:
 *   delete:
 *     summary: Excluir disponibilidade
 *     tags: [Disponibilidade]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: availabilityId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Disponibilidade excluída.
 *       404:
 *         description: Disponibilidade não encontrada.
 */
router.delete(
    '/availability/:availabilityId',
    adminMiddleware,
    spaceController.deleteAvailability
);

// BLOQUEIOS

/**
 * @swagger
 * /api/spaces/blocks:
 *   get:
 *     summary: Listar todos os bloqueios
 *     tags: [Bloqueios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de bloqueios.
 */
router.get('/blocks', spaceController.getAllBlocks);

/**
 * @swagger
 * /api/spaces/{id}/blocks:
 *   get:
 *     summary: Listar bloqueios de um espaço
 *     tags: [Bloqueios]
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
 *         description: Bloqueios encontrados.
 *       404:
 *         description: Espaço não encontrado.
 */
router.get('/:id/blocks', spaceController.getSpaceBlocks);

/**
 * @swagger
 * /api/spaces/{id}/blocks:
 *   post:
 *     summary: Criar bloqueio em um espaço
 *     description: Operação permitida somente para administradores.
 *     tags: [Bloqueios]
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
 *               - start_datetime
 *               - end_datetime
 *               - reason
 *             properties:
 *               start_datetime:
 *                 type: string
 *                 example: "2026-11-30T08:00:00"
 *               end_datetime:
 *                 type: string
 *                 example: "2026-11-30T12:00:00"
 *               reason:
 *                 type: string
 *                 example: "Manutenção programada"
 *     responses:
 *       201:
 *         description: Bloqueio cadastrado.
 *       400:
 *         description: Dados inválidos ou bloqueio sobreposto.
 *       404:
 *         description: Espaço não encontrado.
 *       403:
 *         description: Acesso permitido somente para administradores.
 */
router.post('/:id/blocks', adminMiddleware, spaceController.createBlock);

/**
 * @swagger
 * /api/spaces/blocks/{blockId}:
 *   put:
 *     summary: Atualizar bloqueio
 *     tags: [Bloqueios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: blockId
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
 *               - start_datetime
 *               - end_datetime
 *               - reason
 *             properties:
 *               start_datetime:
 *                 type: string
 *                 example: "2026-11-30T08:00:00"
 *               end_datetime:
 *                 type: string
 *                 example: "2026-11-30T12:00:00"
 *               reason:
 *                 type: string
 *                 example: "Manutenção atualizada"
 *     responses:
 *       200:
 *         description: Bloqueio atualizado.
 *       400:
 *         description: Dados inválidos ou bloqueio sobreposto.
 *       404:
 *         description: Bloqueio não encontrado.
 */
router.put('/blocks/:blockId', adminMiddleware, spaceController.updateBlock);

/**
 * @swagger
 * /api/spaces/blocks/{blockId}:
 *   delete:
 *     summary: Excluir bloqueio
 *     tags: [Bloqueios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: blockId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Bloqueio excluído.
 *       404:
 *         description: Bloqueio não encontrado.
 */
router.delete('/blocks/:blockId', adminMiddleware, spaceController.deleteBlock);


// BUSCAR ESPAÇO POR ID

router.get('/:id', spaceController.getById);

module.exports = router;
