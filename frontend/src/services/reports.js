import api from './api';
import { fetchAllWindows, isoDay } from './availability';
import { addDays, hhmmToMin, startOfDay, toDateKey } from '../utils/dates';
import { parseObservations } from '../utils/observations';

/*
 * Indicadores de "Relatórios e ocupação" calculados no navegador.
 * Usado quando GET /dashboard falha (ex.: banco com schema antigo, sem users.company_id):
 * reproduz as mesmas regras do backend a partir de rotas que funcionam
 * (GET /bookings, /spaces, /spaces/availability e, se disponível, /companies).
 */

/** Mesmo intervalo do backend (dashboardService.getDateRange); `end` é exclusivo. */
export function periodRange(period, startDate, endDate, today = new Date()) {
  const day = startOfDay(today);
  if (period === 'today') return { start: day, end: addDays(day, 1) };
  if (period === 'week') {
    const start = addDays(day, -((day.getDay() + 6) % 7)); // segunda-feira
    return { start, end: addDays(start, 7) };
  }
  if (period === 'month') return { start: new Date(day.getFullYear(), day.getMonth(), 1), end: new Date(day.getFullYear(), day.getMonth() + 1, 1) };
  if (period === 'custom') {
    const [y1, m1, d1] = startDate.split('-').map(Number);
    const [y2, m2, d2] = endDate.split('-').map(Number);
    const start = new Date(y1, m1 - 1, d1);
    const last = new Date(y2, m2 - 1, d2);
    if (start > last) throw new Error('A data inicial não pode ser posterior à data final.');
    return { start, end: addDays(last, 1) };
  }
  return { start: null, end: null }; // todo o período
}

export async function loadReportData() {
  const [bookings, spaces, windows, companies] = await Promise.all([
    api.get('/bookings').then((r) => r.data),
    api.get('/spaces').then((r) => r.data),
    fetchAllWindows(),
    api
      .get('/companies')
      .then((r) => r.data)
      .catch(() => []), // em bancos antigos esta rota também falha; usa "Empresa #id"
  ]);
  return { bookings, spaces, windows, companies };
}

const hoursOf = (b) => (new Date(b.end_datetime) - new Date(b.start_datetime)) / 3600000;
const inRange = (b, { start, end }) => {
  const s = new Date(b.start_datetime);
  return (!start || s >= start) && (!end || s < end);
};

export function buildReport({ bookings, spaces, windows, companies }, range, today = new Date()) {
  const inPeriod = bookings.filter((b) => inRange(b, range));
  const approved = inPeriod.filter((b) => b.status === 'APPROVED');
  const count = (status) => inPeriod.filter((b) => b.status === status).length;

  // Espaços mais utilizados (top 5, inclusive os sem reservas)
  const most = spaces
    .map((s) => ({ id: s.id, name: s.name, total_bookings: approved.filter((b) => Number(b.space_id) === Number(s.id)).length }))
    .sort((a, b) => b.total_bookings - a.total_bookings || a.name.localeCompare(b.name))
    .slice(0, 5);

  const totalHours = approved.reduce((acc, b) => acc + hoursOf(b), 0);

  // Taxa de ocupação: horas aprovadas ÷ horas das janelas de disponibilidade no período
  const first = bookings.length ? startOfDay(new Date(Math.min(...bookings.map((b) => new Date(b.start_datetime))))) : null;
  const from = range.start ? startOfDay(range.start) : first;
  const to = range.end ? startOfDay(range.end) : addDays(startOfDay(today), 1);
  let available = 0;
  if (from && from < to) {
    for (let d = new Date(from); d < to; d = addDays(d, 1)) {
      const day = isoDay(d);
      for (const w of windows) if (w.day === day) available += (hhmmToMin(w.end) - hhmmToMin(w.start)) / 60;
    }
  }
  const used = from
    ? bookings
        .filter((b) => b.status === 'APPROVED' && new Date(b.start_datetime) >= from && new Date(b.start_datetime) < to)
        .reduce((acc, b) => acc + hoursOf(b), 0)
    : 0;
  const occupancy = available ? Math.round((used / available) * 10000) / 100 : 0;

  // Horários de pico: cada hora ocupada por reserva aprovada conta uma vez
  const perHour = new Map();
  for (const b of approved) {
    const end = new Date(b.end_datetime).getTime() - 1000;
    const slot = new Date(b.start_datetime);
    slot.setMinutes(0, 0, 0);
    for (; slot.getTime() <= end; slot.setHours(slot.getHours() + 1)) {
      perHour.set(slot.getHours(), (perHour.get(slot.getHours()) || 0) + 1);
    }
  }
  const peaks = [...perHour.entries()]
    .map(([hour, total]) => ({ hour, label: `${String(hour).padStart(2, '0')}:00`, total_bookings: total }))
    .sort((a, b) => b.total_bookings - a.total_bookings || a.hour - b.hour)
    .slice(0, 5);

  // Perfil dos solicitantes por empresa (reserva sem empresa = pessoa física)
  const companyName = new Map(companies.map((c) => [Number(c.id), c.name || c.trade_name || c.corporate_name]));
  const profiles = new Map();
  for (const b of approved) {
    const id = b.company_id == null ? null : Number(b.company_id);
    const name = id == null ? 'Pessoa física' : companyName.get(id) || `Empresa #${id}`;
    const p = profiles.get(id) || { company_id: id, name, total_bookings: 0, total_hours: 0 };
    p.total_bookings += 1;
    p.total_hours += hoursOf(b);
    profiles.set(id, p);
  }

  return {
    period: 'browser',
    bookings: { total: inPeriod.length, pending: count('PENDING'), approved: approved.length, rejected: count('REJECTED'), cancelled: count('CANCELLED') },
    spaces: { total: spaces.length },
    most_used_spaces: most,
    total_usage_hours: totalHours,
    occupancy_rate: occupancy,
    peak_hours: peaks,
    requester_profiles: [...profiles.values()]
      .sort((a, b) => b.total_bookings - a.total_bookings || a.name.localeCompare(b.name))
      .slice(0, 10),
  };
}

/** Equipamentos e insumos mais pedidos (reservas pendentes e aprovadas do período). */
export function topItems(bookings, range, limit = 8) {
  const counts = new Map();
  for (const b of bookings) {
    if (!['PENDING', 'APPROVED'].includes(b.status) || !inRange(b, range)) continue;
    for (const item of parseObservations(b.observations).items) {
      const key = item.toLowerCase();
      const entry = counts.get(key) || { name: item, total: 0 };
      entry.total += 1;
      counts.set(key, entry);
    }
  }
  return [...counts.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)).slice(0, limit);
}

export const rangeLabel = ({ start, end }) =>
  start ? `${toDateKey(start).split('-').reverse().join('/')} a ${toDateKey(addDays(end, -1)).split('-').reverse().join('/')}` : 'todo o período';
