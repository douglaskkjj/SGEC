const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');


/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Cadastrar usuário PF ou PJ
 *     description: Cadastro público de pessoa física ou pessoa jurídica com responsável legal.
 *     tags: [Usuários]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - person_type
 *               - name
 *               - cpf_cnpj
 *               - email
 *               - password
 *             properties:
 *               person_type:
 *                 type: string
 *                 enum: [PF, PJ]
 *                 example: PF
 *               name:
 *                 type: string
 *                 example: Carlos Silva
 *               cpf_cnpj:
 *                 type: string
 *                 example: "12345678909"
 *               email:
 *                 type: string
 *                 example: carlos@email.com
 *               password:
 *                 type: string
 *                 example: Senha123!
 *               company:
 *                 type: object
 *                 description: Obrigatório quando person_type for PJ.
 *                 properties:
 *                   corporate_name:
 *                     type: string
 *                     example: Empresa Exemplo LTDA
 *                   trade_name:
 *                     type: string
 *                     example: Empresa Exemplo
 *                   cnpj:
 *                     type: string
 *                     example: "11222333000181"
 *                   email:
 *                     type: string
 *                     example: contato@empresa.com
 *                   phone:
 *                     type: string
 *                     example: "(48) 99999-1111"
 *     responses:
 *       201:
 *         description: Cadastro realizado com sucesso.
 *       400:
 *         description: Dados inválidos.
 *       409:
 *         description: E-mail ou CNPJ já cadastrado.
 */
router.post('/', userController.create);

// Exige autenticação
router.use(authMiddleware);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Listar todos os usuários
 *     description: Retorna a lista de usuários cadastrados. Acesso exclusivo para administradores.
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuários retornada com sucesso.
 *       401:
 *         description: Token não informado ou inválido.
 *       403:
 *         description: Acesso permitido somente para administradores.
 *       500:
 *         description: Erro interno do servidor.
 */
router.get('/', userController.getAll);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Buscar usuário por ID
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do usuário.
 *     responses:
 *       200:
 *         description: Usuário encontrado.
 *       400:
 *         description: ID inválido.
 *       401:
 *         description: Não autenticado.
 *       403:
 *         description: Sem permissão para visualizar este usuário.
 *       404:
 *         description: Usuário não encontrado.
 */
router.get('/:id', userController.getById);


/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Atualizar usuário
 *     description: Atualiza os dados de um usuário. Acesso exclusivo para administradores.
 *     tags: [Usuários]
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: Carlos Silva Atualizado
 *               email:
 *                 type: string
 *                 example: carlos.novo@email.com
 *               password:
 *                 type: string
 *                 example: NovaSenha123!
 *               role:
 *                 type: string
 *                 enum: [USER, ADMIN]
 *                 example: USER
 *     responses:
 *       200:
 *         description: Usuário atualizado.
 *       400:
 *         description: Dados inválidos.
 *       401:
 *         description: Não autenticado.
 *       403:
 *         description: Somente administradores podem atualizar usuários.
 *       404:
 *         description: Usuário não encontrado.
 *       409:
 *         description: E-mail já cadastrado.
 */
router.put('/:id', adminMiddleware, userController.update);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Excluir usuário
 *     description: Exclui um usuário. Acesso exclusivo para administradores.
 *     tags: [Usuários]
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
 *         description: Usuário excluído com sucesso.
 *       401:
 *         description: Não autenticado.
 *       403:
 *         description: Somente administradores podem excluir usuários.
 *       404:
 *         description: Usuário não encontrado.
 *       409:
 *         description: Usuário possui registros vinculados e não pode ser excluído.
 */
router.delete('/:id', adminMiddleware, userController.remove);

module.exports = router;