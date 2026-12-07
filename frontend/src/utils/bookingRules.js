import { isInsideWindow, dayWindows } from '../services/availability';
import { minToHHMM } from './dates';

export const ACTIVE = ['PENDING', 'APPROVED'];

export const STATUS_LABEL = {
  PENDING: 'Pendente',
  APPROVED: 'Aprovada',
  REJECTED: 'Recusada',
  CANCELLED: 'Cancelada',
};

// O banco só aceita estes três tipos (constraint chk_space_type).
export const SPACE_TYPES = {
  COWORKING: 'Coworking',
  LAB: 'Laboratório',
  MEETING_ROOM: 'Sala de reunião',
};
export const SPACE_TYPE_KEYS = Object.keys(SPACE_TYPES);

// Bancos antigos gravaram laboratórios como LABORATORY: exibe e filtra como LAB.
const TYPE_ALIASES = { LABORATORY: 'LAB' };
export const typeKey = (type) => TYPE_ALIASES[type] || type;
export const spaceTypeLabel = (type) => SPACE_TYPES[typeKey(type)] || type;

/** Coluna spaces.is_active da especificação: espaço inativo não aparece para reserva. */
export const isActiveSpace = (space) => space?.is_active !== false;

/** Intervalo automático entre reservas do mesmo espaço (higienização e organização). */
export const BUFFER_MINUTES = 15;

/**
 * Confere a agenda real do espaço (GET /spaces/:id/calendar): conflito com reservas e bloqueios
 * e o intervalo de BUFFER_MINUTES entre reservas. `events` vem de fetchCalendar (campos s, e, type).
 */
export function scheduleProblem(events, start, end) {
  const hhmm = (d) => minToHHMM(d.getHours() * 60 + d.getMinutes());
  const clash = events.find((ev) => ev.s < end && ev.e > start);
  if (clash) {
    return clash.type === 'BLOCKED'
      ? `O espaço está bloqueado das ${hhmm(clash.s)} às ${hhmm(clash.e)}${clash.description ? ` (${clash.description})` : ''}.`
      : `Horário já ocupado por outra reserva (${hhmm(clash.s)}–${hhmm(clash.e)}).`;
  }
  const gap = BUFFER_MINUTES * 60000;
  const near = events.find(
    (ev) => ev.type !== 'BLOCKED' && ev.s.getTime() < end.getTime() + gap && ev.e.getTime() > start.getTime() - gap,
  );
  if (near) {
    return `É preciso um intervalo de ${BUFFER_MINUTES} minutos entre reservas para higienização do espaço: já existe uma reserva das ${hhmm(
      near.s,
    )} às ${hhmm(near.e)}.`;
  }
  return '';
}

/** Validação rápida no cliente. Conflitos, bloqueios e capacidade são confirmados pela API ao enviar. */
export function validateRequest({ space, windows, isAdmin, start, end, participants, now = new Date() }) {
  if (!space) return 'Selecione um espaço.';
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 'Informe data e horários válidos.';
  if (end <= start) return 'O horário de término deve ser depois do início.';
  if (start < now) return 'Não é possível reservar um horário que já passou.';
  const qty = Number(participants);
  if (!Number.isInteger(qty) || qty <= 0) return 'Informe a quantidade de participantes (inteiro maior que zero).';
  if (qty > Number(space.capacity)) return `O espaço comporta no máximo ${space.capacity} pessoas.`;
  if (start.toDateString() !== end.toDateString()) return 'A reserva deve começar e terminar no mesmo dia.';
  if (!isInsideWindow(windows, start, end, isAdmin)) {
    const day = dayWindows(windows, start, isAdmin);
    return day.length
      ? `Neste dia o espaço atende: ${day.map((w) => `${minToHHMM(w.start)}–${minToHHMM(w.end)}`).join(', ')}.`
      : 'Este espaço não está disponível para reservas neste dia da semana.';
  }
  return '';
}
