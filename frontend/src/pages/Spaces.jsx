import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, DoorOpen, MapPin, Pencil, Plus, Save, Search, Settings2, Trash2, Users, Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usePolling from '../hooks/usePolling';
import useAvailability from '../hooks/useAvailability';
import api, { messageOf } from '../services/api';
import { ISO_DAYS, ISO_DAY_SHORT } from '../services/availability';
import { isActiveSpace, SPACE_TYPES, SPACE_TYPE_KEYS, spaceTypeLabel, typeKey } from '../utils/bookingRules';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import Empty from '../components/Empty';
import AvailabilityModal from '../components/AvailabilityModal';

const BLANK = { name: '', type: 'COWORKING', capacity: 1, description: '', location: '', equipment: '', terms_of_use: '' };

function weekSummary(windows, isAdmin) {
  const usable = windows.filter((w) => isAdmin || w.external);
  const days = ISO_DAYS.filter((d) => usable.some((w) => w.day === d));
  if (!days.length) return 'Sem horários liberados';
  const first = usable.find((w) => w.day === days[0]);
  return `${days.map((d) => ISO_DAY_SHORT[d]).join(', ')} · ${first.start}–${first.end}`;
}

export default function Spaces() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const { data, error, reload } = usePolling(async () => (await api.get('/spaces')).data, 60000);
  // Espaços inativos (spaces.is_active = false) saem do catálogo; o gestor continua vendo, sinalizados.
  const items = (data || []).filter((s) => isAdmin || isActiveSpace(s));
  const { windowsOf, reload: reloadWindows } = useAvailability();

  const [query, setQuery] = useState('');
  const [type, setType] = useState('ALL');
  const [form, setForm] = useState(null); // null = fechado
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [rules, setRules] = useState(null);

  const filtered = items.filter((s) => {
    const text = `${s.name} ${s.location || ''} ${spaceTypeLabel(s.type)}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (type === 'ALL' || typeKey(s.type) === type);
  });

  function openForm(space) {
    setFormError('');
    setForm(
      space
        ? {
            id: space.id,
            name: space.name,
            type: typeKey(space.type), // tipo antigo LABORATORY é salvo como LAB (tipo do PDF)
            capacity: space.capacity,
            description: space.description || '',
            location: space.location || '',
            equipment: space.equipment || '',
            terms_of_use: space.terms_of_use || '',
          }
        : { ...BLANK },
    );
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      const { id, ...fields } = form;
      const body = { ...fields, capacity: Number(fields.capacity) };
      if (id) await api.put(`/spaces/${id}`, body);
      else await api.post('/spaces', body);
      setForm(null);
      reload();
    } catch (err) {
      setFormError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">{isAdmin ? 'GESTÃO DE ESPAÇOS E REGRAS' : 'CATÁLOGO DE ESPAÇOS'}</span>
          <h1>{isAdmin ? 'Espaços e regras' : 'Catálogo de espaços'}</h1>
          <p>
            {isAdmin
              ? 'Cadastre ambientes e defina quando cada um pode ser reservado.'
              : 'Conheça coworkings, salas e laboratórios e solicite sua reserva.'}
          </p>
        </div>
        {isAdmin && (
          <button className="btn primary" onClick={() => openForm()}>
            <Plus size={17} /> Cadastrar espaço
          </button>
        )}
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Buscar por nome, tipo ou localização..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <span className="result-count">
          {filtered.length} {filtered.length === 1 ? 'espaço' : 'espaços'}
        </span>
      </div>

      <div className="booking-summary">
        {[['ALL', 'Todos'], ...SPACE_TYPE_KEYS.map((t) => [t, SPACE_TYPES[t]])].map(([key, label]) => (
          <button key={key} className={`filter-chip ${type === key ? 'selected' : ''}`} onClick={() => setType(key)}>
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="panel">
          <Empty text="Nenhum espaço encontrado." />
        </div>
      ) : (
        <div className="spaces-grid">
          {filtered.map((s, i) => (
            <article className="space-card" key={s.id}>
              <div className={`space-cover cover-${i % 4}`}>
                <div className="cover-icon">
                  <DoorOpen size={27} />
                </div>
                <span>{spaceTypeLabel(s.type)}</span>
              </div>
              <div className="space-card-body">
                <div className="space-title">
                  <h3>{s.name}</h3>
                  {isAdmin && !isActiveSpace(s) && <span className="status cancelled">Inativo</span>}
                </div>
                <p>{s.description || 'Espaço disponível para reservas.'}</p>
                <div className="space-meta">
                  <span><MapPin size={15} />{s.location || 'Local não informado'}</span>
                  <span><Users size={15} />Até {s.capacity} pessoas</span>
                  <span><CalendarPlus size={15} />{weekSummary(windowsOf(s.id), isAdmin)}</span>
                  {s.equipment && <span><Wrench size={15} />{s.equipment}</span>}
                </div>
                {s.terms_of_use && <p className="terms">Termos de uso: {s.terms_of_use}</p>}
                <div className="card-actions">
                  {isAdmin ? (
                    <>
                      <div className="row-actions">
                        <button className="btn secondary small" onClick={() => openForm(s)}>
                          <Pencil size={14} /> Editar
                        </button>
                        <button className="btn secondary small" onClick={() => setRules(s)}>
                          <Settings2 size={14} /> Disponibilidade
                        </button>
                      </div>
                      <button className="icon-button danger" onClick={() => setRemoving(s)} title="Excluir espaço">
                        <Trash2 size={16} />
                      </button>
                    </>
                  ) : (
                    <button className="btn primary small full" onClick={() => navigate(`/agenda?space=${s.id}`)}>
                      <CalendarPlus size={14} /> Ver agenda e reservar
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {form && (
        <Modal title={form.id ? 'Editar espaço' : 'Novo espaço'} eyebrow="CADASTRO DE AMBIENTE" onClose={() => setForm(null)}>
          <form onSubmit={save}>
            {formError && <div className="alert error">{formError}</div>}
            <label htmlFor="s-name">Nome do espaço *</label>
            <input id="s-name" required value={form.name} onChange={set('name')} placeholder="Ex.: Laboratório de Eletrônica" />

            <div className="form-row">
              <div>
                <label htmlFor="s-type">Tipo *</label>
                <select id="s-type" value={form.type} onChange={set('type')}>
                  {SPACE_TYPE_KEYS.map((t) => (
                    <option key={t} value={t}>{SPACE_TYPES[t]}</option>
                  ))}
                  {!SPACE_TYPE_KEYS.includes(form.type) && <option value={form.type}>{spaceTypeLabel(form.type)} (cadastro antigo)</option>}
                </select>
              </div>
              <div>
                <label htmlFor="s-cap">Capacidade máxima *</label>
                <input id="s-cap" type="number" min="1" required value={form.capacity} onChange={set('capacity')} />
              </div>
            </div>
            <p className="form-hint">
              Bancadas e estações individuais: cadastre cada uma como um espaço (tipo Laboratório ou Coworking) com capacidade 1,
              para que possam ser reservadas separadamente.
            </p>

            <label htmlFor="s-loc">Localização</label>
            <input id="s-loc" value={form.location} onChange={set('location')} placeholder="Ex.: Bloco A" />

            <label htmlFor="s-desc">Descrição</label>
            <textarea id="s-desc" rows="2" value={form.description} onChange={set('description')} />

            <label htmlFor="s-eq">Equipamentos vinculados</label>
            <textarea id="s-eq" rows="2" value={form.equipment} onChange={set('equipment')} placeholder="Ex.: 2 osciloscópios, 10 kits de solda" />

            <label htmlFor="s-terms">Termos de uso</label>
            <textarea id="s-terms" rows="2" value={form.terms_of_use} onChange={set('terms_of_use')} placeholder="Ex.: Proibido alimentos; uso de jaleco obrigatório" />

            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setForm(null)}>Cancelar</button>
              <button className="btn primary" disabled={busy}>
                <Save size={16} /> {busy ? 'Salvando...' : 'Salvar espaço'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {removing && (
        <ConfirmModal
          danger
          title="Excluir espaço"
          message={`Excluir "${removing.name}"? Espaços com reservas vinculadas não podem ser removidos.`}
          confirmLabel="Excluir"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await api.delete(`/spaces/${removing.id}`);
            setRemoving(null);
            reload();
          }}
        />
      )}

      {rules && (
        <AvailabilityModal
          space={rules}
          windows={windowsOf(rules.id)}
          onClose={() => {
            setRules(null);
            reloadWindows();
          }}
          onSaved={() => {
            setRules(null);
            reloadWindows();
          }}
        />
      )}
    </>
  );
}
