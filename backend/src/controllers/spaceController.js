
const spaceService = require('../services/spaceService');

// CRUD DE ESPAÇOS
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
            return res.status(400).json({ message: 'ID inválido.' });
        }

        const space = await spaceService.getSpaceById(id);

        res.status(200).json(space);
    } catch (error) {
        console.error('Erro ao buscar espaço:', error.message);

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao buscar espaço.'
        });
    }
}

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
            return res.status(400).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao cadastrar espaço.'
        });
    }
}

async function update(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'ID inválido.' });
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
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao atualizar espaço.'
        });
    }
}

async function remove(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'ID inválido.' });
        }

        const space = await spaceService.deleteSpace(id);

        res.status(200).json({
            message: 'Espaço excluído com sucesso!',
            space
        });
    } catch (error) {
        console.error('Erro ao excluir espaço:', error.message);

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Não é possível excluir este espaço porque existem registros vinculados a ele.'
            });
        }

        res.status(500).json({
            message: 'Erro interno ao excluir espaço.'
        });
    }
}

// DISPONIBILIDADE SEMANAL
async function getAllAvailability(req, res) {
    try {
        const availability = await spaceService.getAllAvailability();
        res.status(200).json(availability);
    } catch (error) {
        console.error('Erro ao listar disponibilidades:', error.message);
        res.status(500).json({
            message: 'Erro interno ao listar disponibilidades.'
        });
    }
}

async function getSpaceAvailability(req, res) {
    try {
        const spaceId = Number(req.params.id);

        const availability = await spaceService.getSpaceAvailability(spaceId);

        res.status(200).json(availability);
    } catch (error) {
        console.error('Erro ao buscar disponibilidade:', error.message);

        if (error.message.includes('inválido')) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao buscar disponibilidade.'
        });
    }
}

async function createAvailability(req, res) {
    try {
        const spaceId = Number(req.params.id);

        const availability = await spaceService.createAvailability(
            spaceId,
            req.body
        );

        res.status(201).json({
            message: 'Disponibilidade cadastrada com sucesso!',
            availability
        });
    } catch (error) {
        console.error('Erro ao cadastrar disponibilidade:', error.message);

        if (
            error.message.includes('inválido') ||
            error.message.includes('horário') ||
            error.message.includes('dia da semana') ||
            error.message.includes('verdadeiro') ||
            error.message.includes('sobreposta')
        ) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao cadastrar disponibilidade.'
        });
    }
}

async function updateAvailability(req, res) {
    try {
        const id = Number(req.params.availabilityId);

        const availability = await spaceService.updateAvailability(
            id,
            req.body
        );

        res.status(200).json({
            message: 'Disponibilidade atualizada com sucesso!',
            availability
        });
    } catch (error) {
        console.error('Erro ao atualizar disponibilidade:', error.message);

        if (
            error.message.includes('inválido') ||
            error.message.includes('horário') ||
            error.message.includes('dia da semana') ||
            error.message.includes('verdadeiro') ||
            error.message.includes('sobreposta')
        ) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Disponibilidade não encontrada.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao atualizar disponibilidade.'
        });
    }
}

async function deleteAvailability(req, res) {
    try {
        const id = Number(req.params.availabilityId);

        const availability = await spaceService.deleteAvailability(id);

        res.status(200).json({
            message: 'Disponibilidade excluída com sucesso!',
            availability
        });
    } catch (error) {
        console.error('Erro ao excluir disponibilidade:', error.message);

        if (error.message.includes('inválido')) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Disponibilidade não encontrada.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao excluir disponibilidade.'
        });
    }
}

// BLOQUEIOS DE ESPAÇOS
async function getAllBlocks(req, res) {
    try {
        const blocks = await spaceService.getAllBlocks();
        res.status(200).json(blocks);
    } catch (error) {
        console.error('Erro ao listar bloqueios:', error.message);
        res.status(500).json({
            message: 'Erro interno ao listar bloqueios.'
        });
    }
}

async function getSpaceBlocks(req, res) {
    try {
        const spaceId = Number(req.params.id);

        const blocks = await spaceService.getSpaceBlocks(spaceId);

        res.status(200).json(blocks);
    } catch (error) {
        console.error('Erro ao buscar bloqueios:', error.message);

        if (error.message.includes('inválido')) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao buscar bloqueios.'
        });
    }
}

async function createBlock(req, res) {
    try {
        const spaceId = Number(req.params.id);
        const userId = req.user.id;

        const block = await spaceService.createBlock(
            spaceId,
            req.body,
            userId
        );

        res.status(201).json({
            message: 'Bloqueio cadastrado com sucesso!',
            block
        });
    } catch (error) {
        console.error('Erro ao cadastrar bloqueio:', error.message);

        if (
            error.message.includes('inválido') ||
            error.message.includes('datas e horários') ||
            error.message.includes('data final') ||
            error.message.includes('motivo') ||
            error.message.includes('sobreposto')
        ) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Espaço não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao cadastrar bloqueio.'
        });
    }
}

async function updateBlock(req, res) {
    try {
        const id = Number(req.params.blockId);

        const block = await spaceService.updateBlock(id, req.body);

        res.status(200).json({
            message: 'Bloqueio atualizado com sucesso!',
            block
        });
    } catch (error) {
        console.error('Erro ao atualizar bloqueio:', error.message);

        if (
            error.message.includes('inválido') ||
            error.message.includes('datas e horários') ||
            error.message.includes('data final') ||
            error.message.includes('motivo') ||
            error.message.includes('sobreposto')
        ) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Bloqueio não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao atualizar bloqueio.'
        });
    }
}

async function deleteBlock(req, res) {
    try {
        const id = Number(req.params.blockId);

        const block = await spaceService.deleteBlock(id);

        res.status(200).json({
            message: 'Bloqueio excluído com sucesso!',
            block
        });
    } catch (error) {
        console.error('Erro ao excluir bloqueio:', error.message);

        if (error.message.includes('inválido')) {
            return res.status(400).json({ message: error.message });
        }

        if (error.message === 'Bloqueio não encontrado.') {
            return res.status(404).json({ message: error.message });
        }

        res.status(500).json({
            message: 'Erro interno ao excluir bloqueio.'
        });
    }
}

// EXPORTAÇÕES
module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,

    getAllAvailability,
    getSpaceAvailability,
    createAvailability,
    updateAvailability,
    deleteAvailability,

    getAllBlocks,
    getSpaceBlocks,
    createBlock,
    updateBlock,
    deleteBlock
};
