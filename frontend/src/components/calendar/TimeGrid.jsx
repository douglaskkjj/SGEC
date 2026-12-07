import { Fragment } from 'react';
import { dayWindows } from '../../services/availability';
import { BUFFER_MINUTES } from '../../utils/bookingRules';
import { isSameDay, minToHHMM, WEEKDAYS_SHORT } from '../../utils/dates';

export const SLOT = 30; // minutos por linha da grade

/** Estado de um bloco de 30 min: closed | past | blocked | busy | pending | buffer | free */
export function slotState({ windows, day, t, events, now, isAdmin }) {
  const open = dayWindows(windows, day, isAdmin).some((w) => t >= w.start && t + SLOT <= w.end);
  if (!open) return { kind: 'closed' };
  const s = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, t);
  const e = new Date(s.getTime() + SLOT * 60000);
  if (e <= now) return { kind: 'past' };
  const hit = events.find((ev) => ev.s < e && ev.e > s);
  if (hit) {
    const kind = hit.type === 'BLOCKED' ? 'blocked' : hit.type === 'PENDING' ? 'pending' : 'busy';
    return { kind, event: hit, start: s, end: e };
  }
  // Intervalo automático antes e depois de cada reserva (higienização)
  const gap = BUFFER_MINUTES * 60000;
  if (events.some((ev) => ev.type !== 'BLOCKED' && ev.s.getTime() - gap < e.getTime() && ev.e.getTime() + gap > s.getTime())) {
    return { kind: 'buffer', start: s, end: e };
  }
  return { kind: 'free', start: s, end: e };
}

const TITLES = {
  closed: 'Fora do horário de atendimento',
  past: 'Horário passado',
  buffer: `Intervalo de ${BUFFER_MINUTES} min entre reservas (higienização)`,
  free: 'Livre — clique para reservar',
};

export default function TimeGrid({ days, windows, isAdmin, events, now, onPick, labelFor }) {
  const all = days.flatMap((d) => dayWindows(windows, d, isAdmin));
  const first = all.length ? Math.min(...all.map((w) => w.start)) : 8 * 60;
  const last = all.length ? Math.max(...all.map((w) => w.end)) : 18 * 60;
  const rowStart = Math.floor(first / 60) * 60;
  const rowEnd = Math.ceil(last / 60) * 60;
  const slots = [];
  for (let t = rowStart; t < rowEnd; t += SLOT) slots.push(t);

  return (
    <div className="grid-scroll">
      <div className="timegrid" style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(${days.length > 1 ? 92 : 220}px, 1fr))` }}>
        <div className="tg-corner" />
        {days.map((d) => (
          <div key={d.getTime()} className={`tg-head ${isSameDay(d, now) ? 'today' : ''}`}>
            <small>{WEEKDAYS_SHORT[d.getDay()]}</small>
            <b>{d.getDate()}</b>
          </div>
        ))}

        {slots.map((t) => (
          <Fragment key={t}>
            <div className="tg-time">{t % 60 === 0 ? minToHHMM(t) : ''}</div>
            {days.map((d) => {
              const st = slotState({ windows, day: d, t, events, now, isAdmin });
              const key = `${d.getTime()}-${t}`;
              if (st.kind === 'free') {
                // Sem onPick (ex.: espaço inativo) a grade é só de consulta.
                if (!onPick) return <div key={key} className="tg-cell free readonly" title={`Livre (${minToHHMM(t)})`} />;
                return <button key={key} type="button" className="tg-cell free" title={`${TITLES.free} (${minToHHMM(t)})`} onClick={() => onPick(st.start)} />;
              }
              const startsHere = st.event && st.event.s >= st.start && st.event.s < st.end;
              const title = st.event ? labelFor(st.event, true) : TITLES[st.kind];
              return (
                <div key={key} className={`tg-cell ${st.kind}`} title={title}>
                  {startsHere && <span>{labelFor(st.event)}</span>}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
