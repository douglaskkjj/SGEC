import api from './api';
import { toLocalISO } from '../utils/dates';

export async function loadAll(isAdmin) {
  const [spaces, bookings, users] = await Promise.all([
    api.get('/spaces'),
    api.get('/bookings'),
    isAdmin ? api.get('/users') : Promise.resolve({ data: [] }),
  ]);
  return { spaces: spaces.data, bookings: bookings.data, users: users.data };
}

export function createBooking({ space_id, start, end, participants, purpose, observations }) {
  return api.post('/bookings', {
    space_id: Number(space_id),
    start_datetime: toLocalISO(start),
    end_datetime: toLocalISO(end),
    participants: Number(participants),
    purpose: purpose?.trim() || null,
    observations: observations?.trim() || null,
  });
}

// Fluxo de aprovação: rotas próprias (o PUT /bookings/:id não altera o status).
export const approveBooking = (id) => api.post(`/bookings/${id}/approve`);
export const rejectBooking = (id, reason) => api.post(`/bookings/${id}/reject`, { reason });
export const cancelBooking = (id) => api.post(`/bookings/${id}/cancel`);
export const fetchHistory = async (id) => (await api.get(`/bookings/${id}/history`)).data;

/** Ocupação real do espaço (reservas de todos os usuários + bloqueios) em [from, to). */
export async function fetchCalendar(spaceId, from, to) {
  const { data } = await api.get(`/spaces/${spaceId}/calendar`, {
    params: { start_date: toLocalISO(from), end_date: toLocalISO(to) },
  });
  return data
    .filter((ev) => ev.type !== 'FREE')
    .map((ev) => ({ ...ev, s: new Date(ev.start), e: new Date(ev.end) }));
}
