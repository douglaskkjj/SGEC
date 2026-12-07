import { useMemo, useState } from 'react';
import { Check, Send } from 'lucide-react';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';
import { createBooking, fetchCalendar } from '../services/bookings';
import { messageOf } from '../services/api';
import { dayWindows } from '../services/availability';
import { BUFFER_MINUTES, isActiveSpace, scheduleProblem, spaceTypeLabel, validateRequest } from '../utils/bookingRules';
import { composeObservations, equipmentOf, splitList } from '../utils/observations';
import { addDays, combine, minToHHMM, startOfDay, toDateKey, WEEKDAYS } from '../utils/dates';

/** Solicitação de agendamento (portal do solicitante). `initial` pré-preenche a partir da agenda. */
export default function BookingModal({ spaces: allSpaces, windowsOf, initial = {}, onClose, onCreated }) {
  const { isAdmin } = useAuth();
  const spaces = useMemo(() => allSpaces.filter(isActiveSpace), [allSpaces]); // inativos não recebem reservas
  const [form, setForm] = useState({
    space_id: initial.space_id || spaces[0]?.id || '',
    date: initial.date || toDateKey(new Date()),
    start: initial.start || '09:00',
    end: initial.end || '10:00',
    participants: 1,
    purpose: '',
    extraItems: '',
    members: '',
    notes: '',
  });
  const [picked, setPicked] = useState([]); // equipamentos do espaço marcados
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const space = spaces.find((s) => Number(s.id) === Number(form.space_id));
  const windows = windowsOf(space?.id);
  const equipment = useMemo(() => equipmentOf(space), [space]);
  const hint = useMemo(() => {
    if (!space || !form.date) return '';
    const day = combine(form.date, '00:00');
    const list = dayWindows(windows, day, isAdmin);
    return list.length
      ? `${WEEKDAYS[day.getDay()]}: o espaço atende ${list.map((w) => `${minToHHMM(w.start)}–${minToHHMM(w.end)}`).join(', ')}.`
      : `${WEEKDAYS[day.getDay()]}: o espaço não atende neste dia da semana.`;
  }, [space, windows, form.date, isAdmin]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const toggle = (item) => setPicked(picked.includes(item) ? picked.filter((p) => p !== item) : [...picked, item]);

  async function submit(e) {
    e.preventDefault();
    const start = combine(form.date, form.start);
    const end = combine(form.date, form.end);
    const problem = validateRequest({ space, windows, isAdmin, start, end, participants: form.participants });
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError('');
    try {
      // Checagem em tempo real na agenda do espaço: conflitos, bloqueios e intervalo de higienização.
      const day = startOfDay(start);
      const clash = scheduleProblem(await fetchCalendar(space.id, day, addDays(day, 1)), start, end);
      if (clash) {
        setError(clash);
        setBusy(false);
        return;
      }
      await createBooking({
        space_id: space.id,
        start,
        end,
        participants: form.participants,
        purpose: form.purpose,
        observations: composeObservations({
          items: [...picked, ...splitList(form.extraItems)],
          members: splitList(form.members),
          notes: form.notes,
        }),
      });
      onCreated();
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  }

  return (
    <Modal title="Solicitar reserva" eyebrow="AGENDAMENTO" onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="alert error">{error}</div>}

        <label htmlFor="b-space">Espaço *</label>
        <select
          id="b-space"
          required
          value={form.space_id}
          onChange={(e) => {
            setForm({ ...form, space_id: e.target.value });
            setPicked([]);
          }}
        >
          <option value="">Selecione um espaço</option>
          {spaces.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} · {spaceTypeLabel(s.type)} · até {s.capacity} pessoas
            </option>
          ))}
        </select>

        <div className="form-row">
          <div>
            <label htmlFor="b-date">Data *</label>
            <input id="b-date" type="date" required min={toDateKey(new Date())} value={form.date} onChange={set('date')} />
          </div>
          <div>
            <label htmlFor="b-people">Participantes *</label>
            <input id="b-people" type="number" min="1" max={space?.capacity || undefined} required value={form.participants} onChange={set('participants')} />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label htmlFor="b-start">Início *</label>
            <input id="b-start" type="time" step="900" required value={form.start} onChange={set('start')} />
          </div>
          <div>
            <label htmlFor="b-end">Término *</label>
            <input id="b-end" type="time" step="900" required value={form.end} onChange={set('end')} />
          </div>
        </div>
        {hint && (
          <p className="form-hint">
            {hint} Entre uma reserva e outra fica um intervalo de {BUFFER_MINUTES} minutos para higienização.
          </p>
        )}

        <label htmlFor="b-purpose">Finalidade</label>
        <input id="b-purpose" value={form.purpose} onChange={set('purpose')} placeholder="Ex.: Aula prática de eletrônica" />

        <label>Equipamentos e insumos</label>
        {equipment.length > 0 && (
          <div className="chip-select" role="group" aria-label="Equipamentos do espaço">
            {equipment.map((item) => (
              <button
                type="button"
                key={item}
                className={`chip ${picked.includes(item) ? 'on' : ''}`}
                aria-pressed={picked.includes(item)}
                onClick={() => toggle(item)}
              >
                {picked.includes(item) && <Check size={12} />} {item}
              </button>
            ))}
          </div>
        )}
        <input
          id="b-items"
          aria-label="Outros insumos"
          value={form.extraItems}
          onChange={set('extraItems')}
          placeholder={equipment.length ? 'Outros insumos (separe por vírgula). Ex.: luvas, 2 kits de solda' : 'Separe por vírgula. Ex.: microscópio, 2 kits de solda'}
        />

        <label htmlFor="b-members">Lista de integrantes</label>
        <textarea id="b-members" rows="2" value={form.members} onChange={set('members')} placeholder="Um nome por linha (ou separados por vírgula)" />

        <label htmlFor="b-notes">Outras observações operacionais</label>
        <textarea id="b-notes" rows="2" value={form.notes} onChange={set('notes')} placeholder="Ex.: chegaremos 10 minutos antes para montar o equipamento" />
        <p className="form-hint">
          {isAdmin
            ? 'Como gestor, você pode reservar também fora das janelas liberadas para externos.'
            : 'A solicitação nasce como Pendente e aguarda a aprovação do gestor.'}
        </p>

        <div className="modal-actions">
          <button type="button" className="btn secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn primary" disabled={busy || !spaces.length}>
            <Send size={16} /> {busy ? 'Enviando...' : 'Enviar solicitação'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
