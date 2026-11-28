
const userService = require('../services/userService');

async function getAll(req, res) {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({
                message: 'Somente administradores podem listar todos os usuários.'
            });
        }

        const users = await userService.getAllUsers();

        return res.status(200).json(users);

    } catch (error) {
        console.error('Erro ao buscar usuários:', error.message);

        return res.status(500).json({
            message: 'Erro interno ao buscar usuários.'
        });
    }
}

async function getById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID inválido.'
            });
        }

        if (
            req.user.role !== 'ADMIN' &&
            Number(req.user.id) !== id
        ) {
            return res.status(403).json({
                message: 'Você não tem permissão para visualizar este usuário.'
            });
        }

        const user = await userService.getUserById(id);

        if (!user) {
            return res.status(404).json({
                message: 'Usuário não encontrado.'
            });
        }

        return res.status(200).json(user);

    } catch (error) {
        console.error('Erro ao buscar usuário:', error.message);

        return res.status(500).json({
            message: 'Erro interno ao buscar usuário.'
        });
    }
}

// cadastrar usuário
async function create(req, res) {
    try {
        const user = await userService.createUser(req.body);

        return res.status(201).json({
            message: 'Cadastro realizado com sucesso!',
            user
        });

    } catch (error) {
        console.error('Erro ao cadastrar usuário:', error.message);

        if (
            error.message.includes('obrigatórios') ||
            error.message.includes('obrigatória') ||
            error.message.includes('inválido') ||
            error.message.includes('pelo menos 8') ||
            error.message.includes('Informe PF ou PJ') ||
            error.message.includes('dados da empresa')
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        if (
            error.message.includes('já está cadastrado')
        ) {
            return res.status(409).json({
                message: error.message
            });
        }

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'E-mail ou CNPJ já cadastrado.'
            });
        }

        return res.status(500).json({
            message: 'Erro interno ao realizar cadastro.'
        });
    }
}


// atualizar usuário
async function update(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID inválido.'
            });
        }

        const user = await userService.updateUser(id, req.body);

        return res.status(200).json({
            message: 'Usuário atualizado com sucesso!',
            user
        });

    } catch (error) {
        console.error('Erro ao atualizar usuário:', error.message);

        if (
            error.message.includes('obrigatórios') ||
            error.message.includes('inválido')
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        if (error.message === 'Usuário não encontrado.') {
            return res.status(404).json({
                message: error.message
            });
        }

        if (error.message.includes('já está cadastrado')) {
            return res.status(409).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: 'Erro interno ao atualizar usuário.'
        });
    }
}

// excluir usuário
async function remove(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID inválido.'
            });
        }

        const user = await userService.deleteUser(id);

        return res.status(200).json({
            message: 'Usuário excluído com sucesso!',
            user
        });

    } catch (error) {
        console.error('Erro ao excluir usuário:', error.message);

        if (error.message === 'Usuário não encontrado.') {
            return res.status(404).json({
                message: error.message
            });
        }

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Não é possível excluir este usuário porque existem reservas vinculadas a ele.'
            });
        }

        return res.status(500).json({
            message: 'Erro interno ao excluir usuário.'
        });
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
