import { dayWindows } from '../../services/availability';
import { addDays, isSameDay, startOfDay, startOfMonth, startOfWeek, WEEKDAYS_SHORT } from '../../utils/dates';

export default function MonthGrid({ cursor, windows, isAdmin, events, now, onPickDay }) {
  const first = startOfWeek(startOfMonth(cursor));
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
  const today = startOfDay(now);

  return (
    <div className="grid-scroll">
      <div className="monthgrid">
        {WEEKDAYS_SHORT.map((w) => (
          <div key={w} className="mg-head">{w}</div>
        ))}
        {days.map((d) => {
          const open = dayWindows(windows, d, isAdmin).length > 0;
          const next = addDays(d, 1);
          const dayEvents = events.filter((ev) => ev.s < next && ev.e > d);
          const booked = dayEvents.filter((ev) => ev.type !== 'BLOCKED').length;
          const blocked = dayEvents.some((ev) => ev.type === 'BLOCKED');
          const classes = ['mg-cell', d.getMonth() !== cursor.getMonth() && 'other', isSameDay(d, today) && 'today', !open && 'closed', d < today && 'past']
            .filter(Boolean)
            .join(' ');
          return (
            <button key={d.getTime()} type="button" className={classes} onClick={() => onPickDay(d)}>
              <b>{d.getDate()}</b>
              {!open ? (
                <small>Fechado</small>
              ) : booked > 0 ? (
                <small className="busy-tag">{booked} {booked === 1 ? 'reserva' : 'reservas'}</small>
              ) : blocked ? (
                <small className="block-tag">Bloqueio</small>
              ) : (
                <small className="free-tag">Livre</small>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
