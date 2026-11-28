
const bookingRepository = require('../repositories/bookingRepository');
const spaceRepository = require('../repositories/spaceRepository');

// Formatar uma data como YYYY-MM-DD, usando a data local
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Validar e converter uma data personalizada
function validateDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
        throw new Error('Data inválida. Utilize o formato YYYY-MM-DD.');
    }

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime()) || formatDate(date) !== value) {
        throw new Error('Data inválida.');
    }

    return date;
}

// Calcular o período solicitado
function getDateRange(period, startDate, endDate) {
    const today = new Date();
    let start;
    let end;

    if (period === 'today') {
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        end = new Date(start);
        end.setDate(end.getDate() + 1);

    } else if (period === 'week') {
        start = new Date(today.getFullYear(), today.getMonth(), today.getDate());

        const day = start.getDay();
        const daysSinceMonday = (day + 6) % 7;

        start.setDate(start.getDate() - daysSinceMonday);

        end = new Date(start);
        end.setDate(end.getDate() + 7);

    } else if (period === 'month') {
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    } else if (period === 'custom') {
        if (!startDate || !endDate) {
            throw new Error('Informe a data inicial e a data final.');
        }

        start = validateDate(startDate);
        const lastDay = validateDate(endDate);

        if (start > lastDay) {
            throw new Error('A data inicial não pode ser posterior à data final.');
        }

        end = new Date(lastDay);
        end.setDate(end.getDate() + 1);

    } else if (period === 'all') {
        return {
            startDate: null,
            endDate: null
        };

    } else {
        throw new Error('Período inválido. Utilize today, week, month ou custom.');
    }

    return {
        startDate: `${formatDate(start)} 00:00:00`,
        endDate: `${formatDate(end)} 00:00:00`
    };
}

// Buscar todas as informações do Dashboard
async function getDashboard(filters = {}) {
    const {
        period = 'all',
        start_date,
        end_date
    } = filters;

    const dateRange = getDateRange(period, start_date, end_date);

       const [
        bookingStatistics,
        spaceCount,
        mostUsedSpaces,
        totalUsageHours,
        occupancyRate,
        peakHours,
        requesterProfiles
    ] = await Promise.all([
        bookingRepository.getBookingStatistics(dateRange.startDate, dateRange.endDate),
        spaceRepository.getSpaceCount(),
        bookingRepository.getMostUsedSpaces(dateRange.startDate, dateRange.endDate),
        bookingRepository.getTotalUsageHours(dateRange.startDate, dateRange.endDate),
        bookingRepository.getOccupancyRate(dateRange.startDate, dateRange.endDate),
        bookingRepository.getPeakHours(dateRange.startDate, dateRange.endDate),
        bookingRepository.getRequesterProfiles(dateRange.startDate, dateRange.endDate)
    ]);

        return {
        period,
        bookings: bookingStatistics,
        spaces: spaceCount,
        most_used_spaces: mostUsedSpaces,
        total_usage_hours: totalUsageHours,
        occupancy_rate: occupancyRate,
        peak_hours: peakHours,
        requester_profiles: requesterProfiles
    };
}

module.exports = {
    getDashboard
};
