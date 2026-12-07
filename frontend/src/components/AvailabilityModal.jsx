import { useEffect, useState } from 'react';
import { Info, Plus, Save, Trash2 } from 'lucide-react';
import Modal from './Modal';
import AvailabilityGrid from './AvailabilityGrid';
import { createBlock, deleteBlock, fetchBlocks, ISO_DAYS, ISO_DAY_LABEL, saveSpaceWindows } from '../services/availability';
import { messageOf } from '../services/api';
import { fmtDateTime, hhmmToMin } from '../utils/dates';

let seq = 0;
const newKey = () => `n${++seq}`;

/** Regras do espaço: janelas semanais (matriz de disponibilidade) e bloqueios de manutenção/eventos. */
export default function AvailabilityModal({ space, windows, onClose, onSaved }) {
  const [tab, setTab] = useState('windows');
  return (
    <Modal title={space.name} eyebrow="REGRAS DE DISPONIBILIDADE" onClose={onClose} size="lg">
      <div className="segmented tabs">
        <button className={tab === 'windows' ? 'on' : ''} onClick={() => setTab('windows')}>Horários da semana</button>
        <button className={tab === 'blocks' ? 'on' : ''} onClick={() => setTab('blocks')}>Bloqueios</button>
      </div>
      {tab === 'windows' ? (
        <WindowsTab space={space} windows={windows} onClose={onClose} onSaved={onSaved} />
      ) : (
        <BlocksTab space={space} onClose={onClose} />
      )}
    </Modal>
  );
}

function WindowsTab({ space, windows, onClose, onSaved }) {
  const [rows, setRows] = useState(() => windows.map((w) => ({ ...w, key: `id${w.id}` })));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (key, patch) => setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const remove = (key) => setRows(rows.filter((r) => r.key !== key));
  const add = (day) => setRows([...rows, { key: newKey(), id: null, day, start: '08:00', end: '18:00', external: true }]);
  const copyMonday = () => {
    const monday = rows.filter((r) => r.day === 1);
    const others = rows.filter((r) => r.day < 2 || r.day > 5);
    const copies = [2, 3, 4, 5].flatMap((day) => monday.map((m) => ({ ...m, key: newKey(), id: null, day })));
    setRows([...others, ...copies]);
  };

  function validate() {
    for (const day of ISO_DAYS) {
      const list = rows.filter((r) => r.day === day).sort((a, b) => hhmmToMin(a.start) - hhmmToMin(b.start));
      for (let i = 0; i < list.length; i++) {
        if (hhmmToMin(list[i].start) >= hhmmToMin(list[i].end)) return `${ISO_DAY_LABEL[day]}: o horário inicial deve ser antes do final.`;
        if (i > 0 && hhmmToMin(list[i].start) < hhmmToMin(list[i - 1].end)) return `${ISO_DAY_LABEL[day]}: há janelas sobrepostas.`;
      }
    }
    return '';
  }

  async function submit(e) {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);
    setBusy(true);
    setError('');
    try {
      await saveSpaceWindows(space.id, windows, rows);
      onSaved();
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {error && <div className="alert error">{error}</div>}
      <p className="form-hint">
        Defina as janelas em que o espaço pode ser reservado. Janelas sem a opção “externos” só aceitam reservas do gestor.
      </p>
      <AvailabilityGrid rows={rows} setRows={setRows} newKey={newKey} />
      <div className="matrix">
        {ISO_DAYS.map((day) => {
          const list = rows.filter((r) => r.day === day);
          return (
            <div key={day} className={`matrix-row ${list.length ? '' : 'off'}`}>
              <span className="matrix-day">{ISO_DAY_LABEL[day]}</span>
              <div className="matrix-windows">
                {list.length === 0 && <span className="matrix-closed">Indisponível</span>}
                {list.map((r) => (
                  <div className="matrix-times" key={r.key}>
                    <input type="time" value={r.start} onChange={(e) => update(r.key, { start: e.target.value })} aria-label={`${ISO_DAY_LABEL[day]} início`} />
                    <span>até</span>
                    <input type="time" value={r.end} onChange={(e) => update(r.key, { end: e.target.value })} aria-label={`${ISO_DAY_LABEL[day]} término`} />
                    <label className="matrix-ext">
                      <input type="checkbox" checked={r.external} onChange={(e) => update(r.key, { external: e.target.checked })} /> externos
                    </label>
                    <button type="button" className="icon-button danger" onClick={() => remove(r.key)} title="Remover janela">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" className="icon-button" onClick={() => add(day)} title="Adicionar janela">
                <Plus size={15} />
              </button>
            </div>
          );
        })}
      </div>
      <button type="button" className="btn secondary small" onClick={copyMonday}>
        Copiar horários de segunda para terça a sexta
      </button>
      <div className="modal-actions">
        <button type="button" className="btn secondary" onClick={onClose}>Cancelar</button>
        <button className="btn primary" disabled={busy}>
          <Save size={16} /> {busy ? 'Salvando...' : 'Salvar horários'}
        </button>
      </div>
    </form>
  );
}

function BlocksTab({ space, onClose }) {
  const [blocks, setBlocks] = useState([]);
  const [form, setForm] = useState({ start: '', end: '', reason: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => fetchBlocks(space.id).then(setBlocks).catch((e) => setError(messageOf(e)));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space.id]);

  async function add(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await createBlock(space.id, { start: `${form.start}:00`, end: `${form.end}:00`, reason: form.reason });
      setForm({ start: '', end: '', reason: '' });
      await load();
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    setError('');
    try {
      await deleteBlock(id);
      await load();
    } catch (err) {
      setError(messageOf(err));
    }
  }

  return (
    <div>
      {error && <div className="alert error">{error}</div>}
      <div className="notice">
        <Info size={16} />
        <span>Bloqueios impedem reservas no período (manutenção, eventos internos).</span>
      </div>
      <div className="block-list">
        {blocks.length === 0 && <p className="form-hint">Nenhum bloqueio cadastrado.</p>}
        {blocks.map((b) => (
          <div className="block-item" key={b.id}>
            <div>
              <b>{b.reason}</b>
              <small>{fmtDateTime(b.start_datetime)} → {fmtDateTime(b.end_datetime)}</small>
            </div>
            <button type="button" className="icon-button danger" onClick={() => remove(b.id)} title="Remover bloqueio">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={add}>
        <div className="form-row">
          <div>
            <label htmlFor="bl-start">Início *</label>
            <input id="bl-start" type="datetime-local" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
          </div>
          <div>
            <label htmlFor="bl-end">Término *</label>
            <input id="bl-end" type="datetime-local" required value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
          </div>
        </div>
        <label htmlFor="bl-reason">Motivo *</label>
        <input id="bl-reason" required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Ex.: Manutenção do ar-condicionado" />
        <div className="modal-actions">
          <button type="button" className="btn secondary" onClick={onClose}>Fechar</button>
          <button className="btn primary" disabled={busy}>
            <Plus size={16} /> {busy ? 'Salvando...' : 'Adicionar bloqueio'}
          </button>
        </div>
      </form>
    </div>
  );
}
