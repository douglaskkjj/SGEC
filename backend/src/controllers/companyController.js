
const companyService = require('../services/companyService');

// Listar empresas
async function getAll(req, res) {
    try {
        const companies = await companyService.getAllCompanies();

        return res.status(200).json(companies);
    } catch (error) {
        console.error('Erro ao buscar empresas:', error);

        return res.status(500).json({
            message: 'Erro ao buscar empresas.'
        });
    }
}

// Buscar empresa por ID
async function getById(req, res) {
    try {
        const company = await companyService.getCompanyById(req.params.id);

        return res.status(200).json(company);
    } catch (error) {
        const status = error.message === 'Empresa não encontrada.'
            ? 404
            : 400;

        return res.status(status).json({
            message: error.message
        });
    }
}

// Cadastrar empresa
async function create(req, res) {
    try {
        const company = await companyService.createCompany(req.body);

        return res.status(201).json({
            message: 'Empresa cadastrada com sucesso.',
            company
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Este CNPJ já está cadastrado.'
            });
        }

        if (error.message === 'Este CNPJ já está cadastrado.') {
            return res.status(409).json({
                message: error.message
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
}

// Atualizar empresa
async function update(req, res) {
    try {
        const company = await companyService.updateCompany(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            message: 'Empresa atualizada com sucesso.',
            company
        });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Este CNPJ já está cadastrado.'
            });
        }

        if (error.message === 'Empresa não encontrada.') {
            return res.status(404).json({
                message: error.message
            });
        }

        if (error.message === 'Este CNPJ já está cadastrado.') {
            return res.status(409).json({
                message: error.message
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
}

// Excluir empresa
async function remove(req, res) {
    try {
        const company = await companyService.deleteCompany(req.params.id);

        return res.status(200).json({
            message: 'Empresa excluída com sucesso.',
            company
        });
    } catch (error) {
        if (error.message === 'Empresa não encontrada.') {
            return res.status(404).json({
                message: error.message
            });
        }

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Não é possível excluir esta empresa porque existem usuários vinculados a ela.'
            });
        }

        return res.status(400).json({
            message: error.message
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
