import { Fragment, useEffect, useState } from 'react';
import { ISO_DAYS, ISO_DAY_LABEL, ISO_DAY_SHORT } from '../services/availability';
import { hhmmToMin, minToHHMM } from '../utils/dates';

const STEP = 30; // minutos por célula
const DAY = 24 * 60;
const BRUSHES = [
  ['ext', 'Liberado para externos'],
  ['int', 'Só gestor'],
  ['off', 'Fechado'],
];
const LABEL = Object.fromEntries(BRUSHES);

// Estado de cada minuto do dia a partir das janelas (precisão de minuto).
function minutesOfDay(rows, day) {
  const minutes = new Array(DAY).fill('off');
  for (const r of rows.filter((x) => x.day === day)) {
    const end = Math.min(DAY, hhmmToMin(r.end));
    for (let m = Math.max(0, hhmmToMin(r.start)); m < end; m++) minutes[m] = r.external ? 'ext' : 'int';
  }
  return minutes;
}

/** Pinta [from, to) de um dia e recria as janelas desse dia, reaproveitando os ids existentes. */
function paintDay(rows, day, from, to, state, newKey) {
  const minutes = minutesOfDay(rows, day);
  for (let m = from; m < to; m++) minutes[m] = state;
  const windows = [];
  for (let i = 0; i < DAY; ) {
    if (minutes[i] === 'off') {
      i++;
      continue;
    }
    let j = i;
    while (j < DAY && minutes[j] === minutes[i]) j++;
    windows.push({ start: i, end: j, external: minutes[i] === 'ext' });
    i = j;
  }
  const old = rows.filter((r) => r.day === day).sort((a, b) => hhmmToMin(a.start) - hhmmToMin(b.start));
  const rebuilt = windows.map((w, i) => ({
    key: old[i]?.key || newKey(),
    id: old[i]?.id ?? null,
    day,
    start: minToHHMM(w.start),
    end: w.end >= DAY ? '23:59' : minToHHMM(w.end),
    external: w.external,
  }));
  return [...rows.filter((r) => r.day !== day), ...rebuilt];
}

/**
 * Matriz gráfica de disponibilidade: dias da semana × horários. Clique e arraste para pintar
 * as células como liberadas para externos, só gestor ou fechadas.
 */
export default function AvailabilityGrid({ rows, setRows, newKey }) {
  const [brush, setBrush] = useState('ext');
  const [painting, setPainting] = useState(false);

  useEffect(() => {
    if (!painting) return undefined;
    const stop = () => setPainting(false);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, [painting]);

  const starts = rows.map((r) => hhmmToMin(r.start));
  const ends = rows.map((r) => hhmmToMin(r.end));
  const from = Math.max(0, Math.floor(Math.min(6 * 60, ...starts) / 60) * 60);
  const to = Math.min(DAY, Math.ceil(Math.max(22 * 60, ...ends) / 60) * 60);
  const cells = [];
  for (let t = from; t < to; t += STEP) cells.push(t);
  const hours = cells.filter((t) => t % 60 === 0);
  const byDay = Object.fromEntries(ISO_DAYS.map((d) => [d, minutesOfDay(rows, d)]));

  const paint = (day, t) => setRows((current) => paintDay(current, day, t, t + STEP, brush, newKey));

  return (
    <div className="avail-grid-box">
      <div className="avail-toolbar">
        <span>Pincel</span>
        <div className="segmented">
          {BRUSHES.map(([key, label]) => (
            <button type="button" key={key} className={brush === key ? 'on' : ''} onClick={() => setBrush(key)}>
              <i className={`lg ag-${key}`} /> {label}
            </button>
          ))}
        </div>
      </div>
      <div className="avail-scroll">
        <div className="avail-grid" style={{ gridTemplateColumns: `44px repeat(${cells.length}, minmax(11px, 1fr))` }} role="grid" aria-label="Matriz de disponibilidade">
          <div className="ag-corner" />
          {hours.map((t) => (
            <div key={t} className="ag-hour" style={{ gridColumn: 'span 2' }}>
              {t / 60}h
            </div>
          ))}
          {ISO_DAYS.map((day) => (
            <Fragment key={day}>
              <div className="ag-day">{ISO_DAY_SHORT[day]}</div>
              {cells.map((t) => {
                const state = byDay[day][t + STEP / 2];
                return (
                  <div
                    key={t}
                    role="gridcell"
                    className={`ag-cell ag-${state} ${t % 60 === 0 ? 'hour' : ''}`}
                    title={`${ISO_DAY_LABEL[day]} ${minToHHMM(t)}–${minToHHMM(t + STEP)}: ${LABEL[state]}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.releasePointerCapture?.(e.pointerId); // permite arrastar no toque
                      setPainting(true);
                      paint(day, t);
                    }}
                    onPointerEnter={() => painting && paint(day, t)}
                  />
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
      <p className="form-hint">
        Clique e arraste sobre a grade para pintar os horários. Verde: liberado para o público externo; azul: só o gestor
        pode reservar; cinza: fechado. Os campos abaixo mostram as mesmas janelas e permitem ajustar os minutos.
      </p>
    </div>
  );
}
