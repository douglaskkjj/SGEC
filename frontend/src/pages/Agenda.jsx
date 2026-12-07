import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Info, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usePolling from '../hooks/usePolling';
import useNow from '../hooks/useNow';
import useAvailability from '../hooks/useAvailability';
import { fetchCalendar, loadAll } from '../services/bookings';
import { messageOf } from '../services/api';
import { dayWindows } from '../services/availability';
import { makeLookups } from '../utils/lookups';
import {
  addDays,
  addMonths,
  fmtDate,
  fmtLongDate,
  fmtMonthYear,
  isSameDay,
  minToHHMM,
  minutesOf,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toDateKey,
  toLocalISO,
} from '../utils/dates';
import { BUFFER_MINUTES, isActiveSpace, STATUS_LABEL } from '../utils/bookingRules';
import TimeGrid from '../components/calendar/TimeGrid';
import MonthGrid from '../components/calendar/MonthGrid';
import BookingModal from '../components/BookingModal';
import Empty from '../components/Empty';

const VIEWS = [
  ['day', 'Dia'],
  ['week', 'Semana'],
  ['month', 'Mês'],
];

export default function Agenda() {
  const { user, isAdmin } = useAuth();
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const { data, error, loading, reload } = usePolling(() => loadAll(isAdmin));
  // Espaços inativos (is_active = false) só aparecem para o gestor, e sem permitir reservas.
  const spaces = (data?.spaces || []).filter((s) => isAdmin || isActiveSpace(s));
  const bookings = data?.bookings || [];
  const look = useMemo(() => makeLookups(data || {}, user), [data, user]);
  const { windowsOf } = useAvailability();

  const [view, setView] = useState('week');
  const [cursor, setCursor] = useState(() => startOfDay(new Date()));
  const [modal, setModal] = useState(null);

  // Espaço da URL (?space=) ou, se ele não existir mais, o primeiro da lista.
  const space = spaces.find((s) => Number(s.id) === Number(params.get('space'))) || spaces[0];
  const spaceId = space?.id;
  const windows = windowsOf(space?.id);
  const canBook = isActiveSpace(space);

  // Intervalo visível: [from, to)
  const range = useMemo(() => {
    if (view === 'day') return { from: cursor, to: addDays(cursor, 1) };
    if (view === 'week') {
      const from = startOfWeek(cursor);
      return { from, to: addDays(from, 7) };
    }
    const from = startOfWeek(startOfMonth(cursor));
    return { from, to: addDays(from, 42) };
  }, [view, cursor]);
  const fromKey = toLocalISO(range.from);
  const toKey = toLocalISO(range.to);

  // Ocupação real do espaço (reservas de todos + bloqueios), direto da API.
  const [events, setEvents] = useState([]);
  const [calError, setCalError] = useState('');
  const loadEvents = useCallback(async () => {
    if (!spaceId) return;
    try {
      setEvents(await fetchCalendar(spaceId, new Date(fromKey), new Date(toKey)));
      setCalError('');
    } catch (e) {
      setCalError(messageOf(e));
    }
  }, [spaceId, fromKey, toKey]);

  useEffect(() => {
    loadEvents();
    const id = setInterval(() => {
      if (!document.hidden) loadEvents();
    }, 30000);
    return () => clearInterval(id);
  }, [loadEvents]);

  const days = view === 'day' ? [cursor] : Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(cursor), i));

  function move(dir) {
    if (view === 'month') setCursor(addMonths(startOfMonth(cursor), dir));
    else setCursor(addDays(cursor, dir * (view === 'week' ? 7 : 1)));
  }

  const title =
    view === 'day' ? fmtLongDate(cursor) : view === 'week' ? `${fmtDate(days[0])} – ${fmtDate(days[6])}` : fmtMonthYear(cursor);

  function pickSlot(start) {
    const list = dayWindows(windows, start, isAdmin);
    const from = minutesOf(start);
    let limit = list.find((w) => from >= w.start && from < w.end)?.end ?? from + 60;
    // Termina antes do próximo evento do dia, respeitando o intervalo de higienização entre reservas.
    for (const ev of events) {
      if (ev.s >= start && isSameDay(ev.s, start)) {
        limit = Math.min(limit, minutesOf(ev.s) - (ev.type === 'BLOCKED' ? 0 : BUFFER_MINUTES));
      }
    }
    setModal({ space_id: space.id, date: toDateKey(start), start: minToHHMM(from), end: minToHHMM(Math.min(from + 60, limit)) });
  }

  // O gestor vê quem reservou;
  // o solicitante vê suas próprias reservas e "Ocupado" para as demais.
  const bookingsById = useMemo(() => new Map(bookings.map((b) => [Number(b.id), b])), [bookings]);
  const labelFor = (ev, long = false) => {
    if (ev.type === 'BLOCKED') return long ? `Bloqueado: ${ev.description || 'sem motivo'}` : 'Bloqueado';
    const mine = bookingsById.get(Number(ev.id));
    const who = isAdmin
      ? mine
        ? look.userName(mine.user_id)
        : `Reserva #${ev.id}`
      : mine
        ? 'Sua reserva'
        : 'Ocupado';
    return long ? `${who} · ${STATUS_LABEL[ev.type] || ev.type} · ${minToHHMM(minutesOf(ev.s))}–${minToHHMM(minutesOf(ev.e))}` : who;
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">AGENDA INTERATIVA</span>
          <h1>Agenda de disponibilidade</h1>
          <p>
            {canBook
              ? 'Veja os horários livres e ocupados e clique em um horário livre para solicitar a reserva.'
              : 'Veja os horários livres, reservados e bloqueados de cada espaço.'}
          </p>
        </div>
        {canBook && (
          <button className="btn primary" disabled={!space} onClick={() => setModal({ space_id: space?.id })}>
            <Plus size={17} /> Nova reserva
          </button>
        )}
      </div>

      {(error || calError) && <div className="alert error">{error || calError}</div>}

      {!loading && spaces.length === 0 ? (
        <div className="panel">
          <Empty text="Nenhum espaço cadastrado ainda." />
        </div>
      ) : (
        <div className="panel">
          <div className="agenda-toolbar">
            <select className="space-select" value={space?.id || ''} onChange={(e) => setParams({ space: e.target.value })} aria-label="Espaço">
              {spaces.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · até {s.capacity} pessoas{isActiveSpace(s) ? '' : ' · inativo'}
                </option>
              ))}
            </select>

            <div className="nav-group">
              <button className="icon-button" onClick={() => move(-1)} aria-label="Anterior">
                <ChevronLeft size={17} />
              </button>
              <button className="btn secondary small" onClick={() => setCursor(startOfDay(new Date()))}>
                Hoje
              </button>
              <button className="icon-button" onClick={() => move(1)} aria-label="Próximo">
                <ChevronRight size={17} />
              </button>
              <strong className="agenda-title">{title}</strong>
            </div>

            <div className="segmented">
              {VIEWS.map(([key, label]) => (
                <button key={key} className={view === key ? 'on' : ''} onClick={() => setView(key)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="legend">
            <span><i className="lg free" /> Livre</span>
            <span><i className="lg pending" /> Pendente</span>
            <span><i className="lg busy" /> Ocupado</span>
            <span><i className="lg blocked" /> Bloqueado</span>
            <span><i className="lg buffer" /> Intervalo de {BUFFER_MINUTES} min (higienização)</span>
            <span><i className="lg closed" /> Fechado</span>
          </div>

          {!isAdmin && (
            <div className="notice">
              <Info size={16} />
              <span>Horários ocupados por outros solicitantes aparecem como “Ocupado”; as suas reservas aparecem identificadas.</span>
            </div>
          )}

          {isAdmin && space && !isActiveSpace(space) && (
            <div className="notice">
              <Info size={16} />
              <span>Este espaço está inativo: não aparece no catálogo dos solicitantes e não recebe novas reservas.</span>
            </div>
          )}

          {space &&
            (view === 'month' ? (
              <MonthGrid
                cursor={cursor}
                windows={windows}
                isAdmin={isAdmin}
                events={events}
                now={now}
                onPickDay={(d) => {
                  setCursor(d);
                  setView('day');
                }}
              />
            ) : (
              <TimeGrid
                days={days}
                windows={windows}
                isAdmin={isAdmin}
                events={events}
                now={now}
                onPick={canBook ? pickSlot : undefined}
                labelFor={labelFor}
              />
            ))}
        </div>
      )}

      {modal && (
        <BookingModal
          spaces={spaces}
          windowsOf={windowsOf}
          initial={modal}
          onClose={() => setModal(null)}
          onCreated={() => {
            setModal(null);
            reload();
            loadEvents();
          }}
        />
      )}
    </>
  );
}
