import api from './api';
import { hhmmToMin, isSameDay, minutesOf } from '../utils/dates';

/*
 * Disponibilidade semanal (tabela space_availability).
 * A API usa dias ISO: 1 = segunda ... 7 = domingo, e permite várias janelas por dia.
 * `is_external_allowed = false` significa que só o administrador pode reservar naquela janela.
 * Janela normalizada: { id, space_id, day (1-7), start: 'HH:MM', end: 'HH:MM', external }
 */
export const ISO_DAYS = [1, 2, 3, 4, 5, 6, 7];
export const ISO_DAY_LABEL = { 1: 'Segunda', 2: 'Terça', 3: 'Quarta', 4: 'Quinta', 5: 'Sexta', 6: 'Sábado', 7: 'Domingo' };
export const ISO_DAY_SHORT = { 1: 'Seg', 2: 'Ter', 3: 'Qua', 4: 'Qui', 5: 'Sex', 6: 'Sáb', 7: 'Dom' };
export const isoDay = (date) => (date.getDay() === 0 ? 7 : date.getDay());

const hhmm = (t) => String(t).slice(0, 5);

export const normalizeWindow = (r) => ({
  id: r.id,
  space_id: Number(r.space_id),
  day: Number(r.day_of_week),
  start: hhmm(r.start_time),
  end: hhmm(r.end_time),
  external: r.is_external_allowed !== false,
});

export async function fetchAllWindows() {
  const { data } = await api.get('/spaces/availability');
  return data.map(normalizeWindow);
}

export const windowsForSpace = (all, spaceId) => all.filter((w) => w.space_id === Number(spaceId));

/** Janelas (em minutos desde 00:00) válidas para o dia; o solicitante só enxerga as liberadas para externos. */
export function dayWindows(windows, date, isAdmin = false) {
  const day = isoDay(date);
  return windows
    .filter((w) => w.day === day && (isAdmin || w.external))
    .map((w) => ({ start: hhmmToMin(w.start), end: hhmmToMin(w.end) }));
}

export function isInsideWindow(windows, start, end, isAdmin = false) {
  if (!isSameDay(start, end)) return false;
  const a = minutesOf(start);
  const b = minutesOf(end);
  return dayWindows(windows, start, isAdmin).some((w) => a >= w.start && b <= w.end);
}

const body = (r) => ({
  day_of_week: r.day,
  start_time: r.start,
  end_time: r.end,
  is_external_allowed: !!r.external,
});

/**
 * Aplica as diferenças entre as janelas originais e as editadas. As janelas iguais não são tocadas;
 * as alteradas são excluídas antes de recriadas. Atualizar uma por vez falharia ao mover o limite
 * entre duas janelas vizinhas: a primeira passaria a sobrepor a outra, e a API recusa sobreposição.
 */
export async function saveSpaceWindows(spaceId, original, rows) {
  const byId = new Map(original.map((w) => [w.id, w]));
  const same = (o, r) => o.day === r.day && o.start === r.start && o.end === r.end && o.external === r.external;
  const unchanged = new Set(rows.filter((r) => r.id && byId.has(r.id) && same(byId.get(r.id), r)).map((r) => r.id));
  for (const w of original) {
    if (!unchanged.has(w.id)) await api.delete(`/spaces/availability/${w.id}`);
  }
  for (const r of rows) {
    if (!unchanged.has(r.id)) await api.post(`/spaces/${spaceId}/availability`, body(r));
  }
}

// ----- bloqueios (manutenção / eventos internos) -----
export const fetchBlocks = async (spaceId) => (await api.get(`/spaces/${spaceId}/blocks`)).data;
export const createBlock = (spaceId, { start, end, reason }) =>
  api.post(`/spaces/${spaceId}/blocks`, { start_datetime: start, end_datetime: end, reason });
export const deleteBlock = (blockId) => api.delete(`/spaces/blocks/${blockId}`);
