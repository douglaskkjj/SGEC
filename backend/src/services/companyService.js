
const companyRepository = require('../repositories/companyRepository');

// Validar ID
function validateId(id) {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error('ID da empresa inválido.');
    }
}

// Normalizar e validar CNPJ
function normalizeCnpj(cnpj) {
    if (typeof cnpj !== 'string' || !cnpj.trim()) {
        throw new Error('O CNPJ é obrigatório.');
    }

    const normalized = cnpj
        .replace(/[.\-/\s]/g, '')
        .toUpperCase();

    // CNPJ possui 12 caracteres alfanuméricos e 2 dígitos verificadores
    if (!/^[A-Z0-9]{12}\d{2}$/.test(normalized)) {
        throw new Error('CNPJ inválido.');
    }

    // Calcular os dígitos verificadores
    function calculateDigit(value, weights) {
        const sum = value
            .split('')
            .reduce((total, character, index) => {
                return total + (character.charCodeAt(0) - 48) * weights[index];
            }, 0);

        const remainder = sum % 11;
        return remainder < 2 ? 0 : 11 - remainder;
    }

    const firstWeights = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const secondWeights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    const firstDigit = calculateDigit(
        normalized.substring(0, 12),
        firstWeights
    );

    const secondDigit = calculateDigit(
        normalized.substring(0, 12) + firstDigit,
        secondWeights
    );

    if (
        Number(normalized[12]) !== firstDigit ||
        Number(normalized[13]) !== secondDigit
    ) {
        throw new Error('CNPJ inválido.');
    }

    return normalized;
}

// Validar e preparar os dados da empresa
function validateCompany(company) {
    const {
        corporate_name,
        trade_name,
        cnpj,
        email,
        phone
    } = company;

    if (
        typeof corporate_name !== 'string' ||
        !corporate_name.trim()
    ) {
        throw new Error('A razão social é obrigatória.');
    }

    if (
        trade_name !== undefined &&
        trade_name !== null &&
        typeof trade_name !== 'string'
    ) {
        throw new Error('Nome fantasia inválido.');
    }

    const normalizedCorporateName = corporate_name.trim();

    const normalizedTradeName =
        typeof trade_name === 'string' && trade_name.trim()
            ? trade_name.trim()
            : null;

    const normalizedCnpj = normalizeCnpj(cnpj);

    const normalizedEmail =
        typeof email === 'string' && email.trim()
            ? email.trim().toLowerCase()
            : null;

    if (normalizedEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            throw new Error('E-mail inválido.');
        }
    }

    const normalizedPhone =
        typeof phone === 'string' && phone.trim()
            ? phone.trim()
            : null;

    return {
        // A coluna name é obrigatória no banco
        name: normalizedTradeName || normalizedCorporateName,
        corporate_name: normalizedCorporateName,
        trade_name: normalizedTradeName,
        cnpj: normalizedCnpj,
        email: normalizedEmail,
        phone: normalizedPhone
    };
}

// Buscar todas as empresas
async function getAllCompanies() {
    return await companyRepository.findAll();
}

// Buscar empresa pelo ID
async function getCompanyById(id) {
    validateId(id);

    const company = await companyRepository.findById(id);

    if (!company) {
        throw new Error('Empresa não encontrada.');
    }

    return company;
}

// Criar empresa
async function createCompany(company) {
    const normalizedCompany = validateCompany(company);

    const existingCompany = await companyRepository.findByCnpj(
        normalizedCompany.cnpj
    );

    if (existingCompany) {
        throw new Error('Este CNPJ já está cadastrado.');
    }

    return await companyRepository.create(normalizedCompany);
}

// Atualizar empresa
async function updateCompany(id, company) {
    validateId(id);

    const existingCompany = await companyRepository.findById(id);

    if (!existingCompany) {
        throw new Error('Empresa não encontrada.');
    }

    const normalizedCompany = validateCompany(company);

    const companyWithCnpj = await companyRepository.findByCnpj(
        normalizedCompany.cnpj
    );

    if (
        companyWithCnpj &&
        Number(companyWithCnpj.id) !== Number(id)
    ) {
        throw new Error('Este CNPJ já está cadastrado.');
    }

    return await companyRepository.update(id, normalizedCompany);
}

// Excluir empresa
async function deleteCompany(id) {
    validateId(id);

    const existingCompany = await companyRepository.findById(id);

    if (!existingCompany) {
        throw new Error('Empresa não encontrada.');
    }

    return await companyRepository.remove(id);
}

module.exports = {
    getAllCompanies,
    getCompanyById,
    createCompany,
    updateCompany,
    deleteCompany,
    validateCompany
};
