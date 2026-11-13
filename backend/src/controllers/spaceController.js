
const spaceService = require('../services/spaceService');

async function getAll(req, res) {
    try {
        const spaces = await spaceService.getAllSpaces();
        res.status(200).json(spaces);

    } catch (error) {
        console.error('Erro ao buscar espaços:', error.message);

        res.status(500).json({
            message: 'Erro interno ao buscar espaços.'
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

        const space = await spaceService.getSpaceById(id);

        if (!space) {
            return res.status(404).json({
                message: 'Espaço não encontrado.'
            });
        }

        res.status(200).json(space);

    } catch (error) {
        console.error('Erro ao buscar espaço:', error.message);

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: 'Erro interno ao buscar espaço.'
        });
    }
}

// Criar novo espaço
async function create(req, res) {
    try {
        const space = await spaceService.createSpace(req.body);

        res.status(201).json({
            message: 'Espaço cadastrado com sucesso!',
            space
        });

    } catch (error) {
        console.error('Erro ao cadastrar espaço:', error.message);

        if (
            error.message.includes('obrigatórios') ||
            error.message.includes('capacidade')
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: 'Erro interno ao cadastrar espaço.'
        });
    }
}

// Atualizar espaço
async function update(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID inválido.'
            });
        }

        const space = await spaceService.updateSpace(id, req.body);

        res.status(200).json({
            message: 'Espaço atualizado com sucesso!',
            space
        });

    } catch (error) {
        console.error('Erro ao atualizar espaço:', error.message);

        if (
            error.message.includes('obrigatórios') ||
            error.message.includes('capacidade')
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: 'Erro interno ao atualizar espaço.'
        });
    }
}
// excluir espaço
async function remove(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'ID inválido.'
            });
        }

        const space = await spaceService.deleteSpace(id);

        res.status(200).json({
            message: 'Espaço excluído com sucesso!',
            space
        });

    } catch (error) {
        console.error('Erro ao excluir espaço:', error.message);

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({
                message: error.message
            });
        }

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Não é possível excluir este espaço porque existem reservas ou outros registros vinculados a ele.'
            });
        }

        res.status(500).json({
            message: 'Erro interno ao excluir espaço.'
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
