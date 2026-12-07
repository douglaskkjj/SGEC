export const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const pad = (n) => String(n).padStart(2, '0');
export const toDateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// Horário "de parede" local, sem fuso (o PostgreSQL grava TIMESTAMP sem timezone).
export const toLocalISO = (d) => `${toDateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
export const combine = (dateKey, hhmm) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [h, min] = hhmm.split(':').map(Number);
  return new Date(y, m - 1, d, h, min || 0, 0, 0);
};

export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const startOfWeek = (d) => addDays(startOfDay(d), -d.getDay()); // semana começa no domingo (0)
export const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
export const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const minutesOf = (d) => d.getHours() * 60 + d.getMinutes();
export const hhmmToMin = (s) => {
  const [h, m] = String(s).split(':').map(Number);
  return h * 60 + (m || 0);
};
export const minToHHMM = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

export const overlapMs = (aStart, aEnd, bStart, bEnd) =>
  Math.max(0, Math.min(aEnd.getTime(), bEnd.getTime()) - Math.max(aStart.getTime(), bStart.getTime()));

const fmt = (v, opts) => new Date(v).toLocaleString('pt-BR', opts);
export const fmtDateTime = (v) => fmt(v, { dateStyle: 'short', timeStyle: 'short' });
export const fmtDate = (v) => fmt(v, { dateStyle: 'short' });
export const fmtTime = (v) => fmt(v, { timeStyle: 'short' });
export const fmtLongDate = (v) => fmt(v, { weekday: 'long', day: '2-digit', month: 'long' });
export const fmtMonthYear = (v) => fmt(v, { month: 'long', year: 'numeric' });
export const fmtHours = (minutes) =>
  `${(minutes / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} h`;
