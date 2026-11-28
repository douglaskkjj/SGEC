
const express = require('express');
const router = express.Router();

const companyController = require('../controllers/companyController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @swagger
 * tags:
 *   name: Empresas
 */

/**
 * @swagger
 * /api/companies:
 *   get:
 *     summary: Listar todas as empresas
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de empresas
 */
router.get('/', companyController.getAll);

/**
 * @swagger
 * /api/companies/{id}:
 *   get:
 *     summary: Buscar empresa por ID
 *     tags: [Empresas]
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
 *         description: Empresa encontrada
 *       404:
 *         description: Empresa não encontrada
 */
router.get('/:id', companyController.getById);

/**
 * @swagger
 * /api/companies:
 *   post:
 *     summary: Cadastrar empresa
 *     tags: [Empresas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - corporate_name
 *               - cnpj
 *             properties:
 *               corporate_name:
 *                 type: string
 *               trade_name:
 *                 type: string
 *               cnpj:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Empresa cadastrada
 *       409:
 *         description: CNPJ já cadastrado
 */
router.post('/', companyController.create);

/**
 * @swagger
 * /api/companies/{id}:
 *   put:
 *     summary: Atualizar empresa
 *     tags: [Empresas]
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
 *               - corporate_name
 *               - cnpj
 *             properties:
 *               corporate_name:
 *                 type: string
 *               trade_name:
 *                 type: string
 *               cnpj:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Empresa atualizada
 *       404:
 *         description: Empresa não encontrada
 */
router.put('/:id', companyController.update);

/**
 * @swagger
 * /api/companies/{id}:
 *   delete:
 *     summary: Excluir empresa
 *     tags: [Empresas]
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
 *         description: Empresa excluída
 *       409:
 *         description: Empresa possui usuários vinculados
 */
router.delete('/:id', companyController.remove);

module.exports = router;
