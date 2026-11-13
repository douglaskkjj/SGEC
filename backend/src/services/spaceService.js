
const spaceRepository = require('../repositories/spaceRepository');

// Validar ID
function validateId(id) {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error('ID do espaço inválido.');
    }
}

// Listar todos os espaços
async function getAllSpaces() {
    return await spaceRepository.findAll();
}

// Buscar espaço por ID
async function getSpaceById(id) {
    validateId(id);

    const space = await spaceRepository.findById(id);

    if (!space) {
        throw new Error('Espaço não encontrado.');
    }

    return space;
}

// Criar novo espaço
async function createSpace(space) {
    const { name, type, capacity } = space;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof type !== 'string' ||
        !type.trim() ||
        capacity === undefined ||
        capacity === null
    ) {
        throw new Error('Preencha todos os campos obrigatórios.');
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
        throw new Error('A capacidade deve ser um número inteiro maior que zero.');
    }

    const newSpace = {
        ...space,
        name: name.trim(),
        type: type.trim()
    };

    return await spaceRepository.create(newSpace);
}

// Atualizar espaço
async function updateSpace(id, space) {
    validateId(id);

    const { name, type, capacity } = space;

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof type !== 'string' ||
        !type.trim() ||
        capacity === undefined ||
        capacity === null
    ) {
        throw new Error('Nome, tipo e capacidade são obrigatórios.');
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
        throw new Error('A capacidade deve ser um número inteiro maior que zero.');
    }

    const existingSpace = await spaceRepository.findById(id);

    if (!existingSpace) {
        throw new Error('Espaço não encontrado.');
    }

    const updatedSpace = {
        ...space,
        name: name.trim(),
        type: type.trim()
    };

    return await spaceRepository.update(id, updatedSpace);
}

// Excluir espaço
async function deleteSpace(id) {
    validateId(id);

    const existingSpace = await spaceRepository.findById(id);

    if (!existingSpace) {
        throw new Error('Espaço não encontrado.');
    }

    return await spaceRepository.remove(id);
}

module.exports = {
    getAllSpaces,
    getSpaceById,
    createSpace,
    updateSpace,
    deleteSpace
};
