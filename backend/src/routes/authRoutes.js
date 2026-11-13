const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Realizar login no sistema
 *     description: Autentica um usuário e retorna um token JWT.
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@sgec.com
 *               password:
 *                 type: string
 *                 example: AdminTeste123!
 *     responses:
 *       200:
 *         description: Login realizado com sucesso.
 *       400:
 *         description: E-mail ou senha incorretos, ou campos obrigatórios ausentes.
 *       500:
 *         description: Erro interno do servidor.
 */
router.post('/login', authController.login);

module.exports = router;