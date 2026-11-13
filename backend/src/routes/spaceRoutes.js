
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const spaceController = require('../controllers/spaceController');

// Todas as rotas exigem autenticação
router.use(authMiddleware);

/**
 * @swagger
 * /api/spaces:
 *   post:
 *     summary: Cadastrar um novo espaço
 *     description: Cria um novo espaço no sistema. Operação permitida somente para administradores.
 *     tags: [Espaços]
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
 *                 example: Sala de Estudos
 *               description:
 *                 type: string
 *                 example: Espaço para estudos em grupo
 *               type:
 *                 type: string
 *                 example: STUDY_ROOM
 *               capacity:
 *                 type: integer
 *                 example: 8
 *               location:
 *                 type: string
 *                 example: Bloco D
 *     responses:
 *       201:
 *         description: Espaço cadastrado com sucesso.
 *       400:
 *         description: Dados inválidos ou campos obrigatórios ausentes.
 *       401:
 *         description: Token de autenticação não informado ou inválido.
 *       403:
 *         description: Acesso permitido somente para administradores.
 *       500:
 *         description: Erro interno do servidor.
 */
router.post('/', adminMiddleware, spaceController.create);

/**
 * @swagger
 * /api/spaces:
 *   get:
 *     summary: Listar todos os espaços
 *     description: Retorna todos os espaços cadastrados no sistema. Disponível para usuários autenticados.
 *     tags: [Espaços]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de espaços retornada com sucesso.
 *       401:
 *         description: Token de autenticação não informado ou inválido.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get('/', spaceController.getAll);

/**
 * @swagger
 * /api/spaces/{id}:
 *   get:
 *     summary: Buscar espaço por ID
 *     description: Retorna os detalhes de um espaço específico. Disponível para usuários autenticados.
 *     tags: [Espaços]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do espaço.
 *     responses:
 *       200:
 *         description: Espaço encontrado.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: Token de autenticação não informado ou inválido.
 *       404:
 *         description: Espaço não encontrado.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get('/:id', spaceController.getById);

/**
 * @swagger
 * /api/spaces/{id}:
 *   put:
 *     summary: Atualizar espaço
 *     description: Atualiza os dados de um espaço cadastrado. Operação permitida somente para administradores.
 *     tags: [Espaços]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do espaço.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Sala de Estudos Atualizada
 *               description:
 *                 type: string
 *                 example: Espaço ampliado para estudos
 *               type:
 *                 type: string
 *                 example: STUDY_ROOM
 *               capacity:
 *                 type: integer
 *                 example: 12
 *               location:
 *                 type: string
 *                 example: Bloco B
 *     responses:
 *       200:
 *         description: Espaço atualizado com sucesso.
 *       400:
 *         description: Dados inválidos.
 *       401:
 *         description: Token de autenticação não informado ou inválido.
 *       403:
 *         description: Acesso permitido somente para administradores.
 *       404:
 *         description: Espaço não encontrado.
 *       500:
 *         description: Erro interno do servidor.
 */
router.put('/:id', adminMiddleware, spaceController.update);

/**
 * @swagger
 * /api/spaces/{id}:
 *   delete:
 *     summary: Excluir espaço
 *     description: Remove um espaço do sistema. Operação permitida somente para administradores.
 *     tags: [Espaços]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do espaço.
 *     responses:
 *       200:
 *         description: Espaço excluído com sucesso.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: Token de autenticação não informado ou inválido.
 *       403:
 *         description: Acesso permitido somente para administradores.
 *       404:
 *         description: Espaço não encontrado.
 *       409:
 *         description: Espaço possui registros vinculados e não pode ser excluído.
 *       500:
 *         description: Erro interno do servidor.
 */
router.delete('/:id', adminMiddleware, spaceController.remove);

module.exports = router;
