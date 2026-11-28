
const spaceRepository = require('../repositories/spaceRepository');

// Validar ID
function validateId(id) {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error('ID do espaço inválido.');
    }
}

// Validar horário
function validateTime(time) {
    return typeof time === 'string' &&
        /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(time);
}

// Validar intervalo de horários
function validateTimeRange(start, end) {
    if (!validateTime(start) || !validateTime(end)) {
        throw new Error('Informe horários válidos.');
    }

    function toSeconds(time) {
        const parts = time.split(':').map(Number);

        const hours = parts[0];
        const minutes = parts[1];
        const seconds = parts[2] || 0;

        return hours * 3600 + minutes * 60 + seconds;
    }

    if (toSeconds(start) >= toSeconds(end)) {
        throw new Error('O horário final deve ser posterior ao inicial.');
    }
}

// Validar dia da semana (1 = segunda, 7 = domingo)
function validateDayOfWeek(day) {
    if (
        !Number.isInteger(Number(day)) ||
        Number(day) < 1 ||
        Number(day) > 7
    ) {
        throw new Error('O dia da semana deve ser entre 1 e 7.');
    }
}

// Validar data e horário
function validateDateTime(value) {
    return typeof value === 'string' &&
        !Number.isNaN(Date.parse(value));
}

// Validar intervalo de datas
function validateDateRange(start, end) {
    if (!validateDateTime(start) || !validateDateTime(end)) {
        throw new Error('Informe datas e horários válidos.');
    }

    if (new Date(start) >= new Date(end)) {
        throw new Error('A data final deve ser posterior à inicial.');
    }
}

// Validar campos opcionais de texto
function validateOptionalText(value, fieldName) {
    if (value !== undefined && value !== null && typeof value !== 'string') {
        throw new Error(`${fieldName} deve ser um texto.`);
    }

    if (typeof value === 'string') {
        return value.trim() || null;
    }

    return value;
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
    const {
        name,
        type,
        capacity,
        equipment,
        terms_of_use
    } = space;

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
        type: type.trim(),
        equipment: validateOptionalText(equipment, 'Equipamentos'),
        terms_of_use: validateOptionalText(terms_of_use, 'Termos de uso')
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
        type: type.trim(),

        equipment: space.equipment === undefined
            ? existingSpace.equipment
            : validateOptionalText(space.equipment, 'Equipamentos'),

        terms_of_use: space.terms_of_use === undefined
            ? existingSpace.terms_of_use
            : validateOptionalText(space.terms_of_use, 'Termos de uso')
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


async function getAllAvailability() {
    return await spaceRepository.findAllAvailability();
}

async function getSpaceAvailability(spaceId) {
    validateId(spaceId);

    await getSpaceById(spaceId);

    return await spaceRepository.findAvailabilityBySpace(spaceId);
}

async function createAvailability(spaceId, data) {
    validateId(spaceId);

    await getSpaceById(spaceId);

    const {
        day_of_week,
        start_time,
        end_time,
        is_external_allowed = true
    } = data;

    validateDayOfWeek(day_of_week);
    validateTimeRange(start_time, end_time);

    if (typeof is_external_allowed !== 'boolean') {
        throw new Error('is_external_allowed deve ser verdadeiro ou falso.');
    }

    const conflict = await spaceRepository.findAvailabilityConflict(
        spaceId,
        day_of_week,
        start_time,
        end_time
    );

    if (conflict) {
        throw new Error('Já existe uma disponibilidade sobreposta nesse dia.');
    }

    return await spaceRepository.createAvailability({
        space_id: Number(spaceId),
        day_of_week: Number(day_of_week),
        start_time,
        end_time,
        is_external_allowed
    });
}

async function updateAvailability(id, data) {
    validateId(id);

    const existing = await spaceRepository.findAvailabilityById(id);

    if (!existing) {
        throw new Error('Disponibilidade não encontrada.');
    }

    const {
        day_of_week,
        start_time,
        end_time,
        is_external_allowed
    } = data;

    validateDayOfWeek(day_of_week);
    validateTimeRange(start_time, end_time);

    if (typeof is_external_allowed !== 'boolean') {
        throw new Error('is_external_allowed deve ser verdadeiro ou falso.');
    }

    const conflict = await spaceRepository.findAvailabilityConflict(
        existing.space_id,
        day_of_week,
        start_time,
        end_time,
        Number(id)
    );

    if (conflict) {
        throw new Error('Já existe uma disponibilidade sobreposta nesse dia.');
    }

    return await spaceRepository.updateAvailability(id, {
        day_of_week: Number(day_of_week),
        start_time,
        end_time,
        is_external_allowed
    });
}

async function deleteAvailability(id) {
    validateId(id);

    const existing = await spaceRepository.findAvailabilityById(id);

    if (!existing) {
        throw new Error('Disponibilidade não encontrada.');
    }

    return await spaceRepository.removeAvailability(id);
}


async function getAllBlocks() {
    return await spaceRepository.findAllBlocks();
}

async function getSpaceBlocks(spaceId) {
    validateId(spaceId);

    await getSpaceById(spaceId);

    return await spaceRepository.findBlocksBySpace(spaceId);
}

async function createBlock(spaceId, data, userId) {
    validateId(spaceId);

    await getSpaceById(spaceId);

    const {
        start_datetime,
        end_datetime,
        reason
    } = data;

    validateDateRange(start_datetime, end_datetime);

    if (typeof reason !== 'string' || !reason.trim()) {
        throw new Error('O motivo do bloqueio é obrigatório.');
    }

    const conflict = await spaceRepository.findBlockConflict(
        spaceId,
        start_datetime,
        end_datetime
    );

    if (conflict) {
        throw new Error('Já existe um bloqueio sobreposto nesse período.');
    }

    return await spaceRepository.createBlock({
        space_id: Number(spaceId),
        created_by_user_id: userId || null,
        start_datetime,
        end_datetime,
        reason: reason.trim()
    });
}

async function updateBlock(id, data) {
    validateId(id);

    const existing = await spaceRepository.findBlockById(id);

    if (!existing) {
        throw new Error('Bloqueio não encontrado.');
    }

    const {
        start_datetime,
        end_datetime,
        reason
    } = data;

    validateDateRange(start_datetime, end_datetime);

    if (typeof reason !== 'string' || !reason.trim()) {
        throw new Error('O motivo do bloqueio é obrigatório.');
    }

    const conflict = await spaceRepository.findBlockConflict(
        existing.space_id,
        start_datetime,
        end_datetime,
        Number(id)
    );

    if (conflict) {
        throw new Error('Já existe um bloqueio sobreposto nesse período.');
    }

    return await spaceRepository.updateBlock(id, {
        start_datetime,
        end_datetime,
        reason: reason.trim()
    });
}

async function deleteBlock(id) {
    validateId(id);

    const existing = await spaceRepository.findBlockById(id);

    if (!existing) {
        throw new Error('Bloqueio não encontrado.');
    }

    return await spaceRepository.removeBlock(id);
} 

function toCalendarTimestamp(value) {
    const normalized = String(value).slice(0, 19).replace(' ', 'T');
    const [datePart, timePart = '00:00:00'] = normalized.split('T');

    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes, seconds] = timePart.split(':').map(Number);

    return Date.UTC(
        year,
        month - 1,
        day,
        hours,
        minutes,
        seconds || 0
    );
}

function toCalendarDateTime(timestamp) {
    return new Date(timestamp).toISOString().slice(0, 19);
}

function timeToMilliseconds(time) {
    const [hours, minutes, seconds] = time.split(':').map(Number);

    return (
        hours * 60 * 60 * 1000 +
        minutes * 60 * 1000 +
        (seconds || 0) * 1000
    );
}

async function getSpaceCalendar(spaceId, startDate, endDate, isAdmin = false) {
    validateId(spaceId);

    await getSpaceById(spaceId);

    validateDateRange(startDate, endDate);

    const id = Number(spaceId);

    const availability = (
        await spaceRepository.findAvailabilityBySpace(id)
    ).filter(item => isAdmin || item.is_external_allowed);

    const events = await spaceRepository.findCalendarEvents(
        id,
        startDate,
        endDate
    );

    const rangeStart = toCalendarTimestamp(startDate);
    const rangeEnd = toCalendarTimestamp(endDate);

    const calendar = [...events];

    const firstDay = new Date(rangeStart);
    const lastDay = new Date(rangeEnd);

    let currentDay = Date.UTC(
        firstDay.getUTCFullYear(),
        firstDay.getUTCMonth(),
        firstDay.getUTCDate()
    );

    const finalDay = Date.UTC(
        lastDay.getUTCFullYear(),
        lastDay.getUTCMonth(),
        lastDay.getUTCDate()
    );

    while (currentDay <= finalDay) {
        const date = new Date(currentDay);

        // segunda = 1, domingo = 7
        const dayOfWeek = date.getUTCDay() === 0
            ? 7
            : date.getUTCDay();

        const dayAvailability = availability.filter(
            item => Number(item.day_of_week) === dayOfWeek
        );

        const dayEvents = events.filter(event => {
            const eventStart = toCalendarTimestamp(event.start);
            const eventEnd = toCalendarTimestamp(event.end);

            return eventStart < currentDay + 86400000 &&
                   eventEnd > currentDay;
        });

        for (const period of dayAvailability) {
            let availableStart = currentDay +
                timeToMilliseconds(period.start_time);

            let availableEnd = currentDay +
                timeToMilliseconds(period.end_time);

            availableStart = Math.max(availableStart, rangeStart);
            availableEnd = Math.min(availableEnd, rangeEnd);

            if (availableStart >= availableEnd) {
                continue;
            }

            const occupied = dayEvents
                .map(event => ({
                    start: Math.max(
                        toCalendarTimestamp(event.start),
                        availableStart
                    ),
                    end: Math.min(
                        toCalendarTimestamp(event.end),
                        availableEnd
                    )
                }))
                .filter(event => event.start < event.end)
                .sort((a, b) => a.start - b.start);

            let cursor = availableStart;

            for (const event of occupied) {
                if (event.start > cursor) {
                    calendar.push({
                        id: null,
                        space_id: id,
                        start: toCalendarDateTime(cursor),
                        end: toCalendarDateTime(event.start),
                        type: 'FREE',
                        description: 'Horário livre'
                    });
                }

                cursor = Math.max(cursor, event.end);
            }

            if (cursor < availableEnd) {
                calendar.push({
                    id: null,
                    space_id: id,
                    start: toCalendarDateTime(cursor),
                    end: toCalendarDateTime(availableEnd),
                    type: 'FREE',
                    description: 'Horário livre'
                });
            }
        }

        currentDay += 86400000;
    }

    // Ordenar todos os eventos cronologicamente
    calendar.sort(
        (a, b) =>
            toCalendarTimestamp(a.start) -
            toCalendarTimestamp(b.start)
    );

    return calendar;
}

module.exports = {
    getAllSpaces,
    getSpaceById,
    createSpace,
    updateSpace,
    deleteSpace,

    getAllAvailability,
    getSpaceAvailability,
    createAvailability,
    updateAvailability,
    deleteAvailability,

    getAllBlocks,
    getSpaceBlocks,
    createBlock,
    updateBlock,
    deleteBlock,
    getSpaceCalendar
};
