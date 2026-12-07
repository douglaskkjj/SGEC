import { useMemo, useState } from 'react';
import { Ban, CalendarDays, Check, Eye, Plus, Search, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usePolling from '../hooks/usePolling';
import useNow from '../hooks/useNow';
import useAvailability from '../hooks/useAvailability';
import useBookingActions from '../hooks/useBookingActions';
import { loadAll } from '../services/bookings';
import { makeLookups } from '../utils/lookups';
import { STATUS_LABEL } from '../utils/bookingRules';
import { fmtDateTime } from '../utils/dates';
import StatusBadge from '../components/StatusBadge';
import Empty from '../components/Empty';
import ItemsLine from '../components/ItemsLine';
import BookingModal from '../components/BookingModal';
import BookingDetails from '../components/BookingDetails';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'];

export default function Bookings() {
  const { user, isAdmin } = useAuth();
  const now = useNow();
  const { data, error, reload } = usePolling(() => loadAll(isAdmin));
  const spaces = data?.spaces || [];
  const bookings = data?.bookings || [];
  const look = useMemo(() => makeLookups(data || {}, user), [data, user]);
  const { windowsOf } = useAvailability();
  const actions = useBookingActions({ reload, isAdmin, spaceName: look.spaceName });

  const [filter, setFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [details, setDetails] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...bookings]
      .sort((a, b) => b.id - a.id)
      .filter((b) => filter === 'ALL' || b.status === filter)
      .filter((b) => {
        if (!q) return true;
        const text = `${b.id} ${look.spaceName(b.space_id)} ${b.purpose || ''} ${b.observations || ''} ${isAdmin ? look.userName(b.user_id) : ''}`;
        return text.toLowerCase().includes(q);
      });
  }, [bookings, filter, query, look, isAdmin]);

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">AGENDA E SOLICITAÇÕES</span>
          <h1>{isAdmin ? 'Solicitações de reserva' : 'Meus agendamentos'}</h1>
          <p>{isAdmin ? 'Aprove, recuse ou cancele as reservas de todos os solicitantes.' : 'Acompanhe o status dos seus pedidos e cancele quando precisar.'}</p>
        </div>
        <button className="btn primary" onClick={() => setCreating(true)} disabled={!spaces.length}>
          <Plus size={17} /> Nova reserva
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="booking-summary">
        {STATUSES.map((s) => (
          <button key={s} className={`filter-chip ${filter === s ? 'selected' : ''}`} onClick={() => setFilter(filter === s ? 'ALL' : s)}>
            <span className={`status-dot ${s.toLowerCase()}`} />
            {STATUS_LABEL[s]} <b>{bookings.filter((b) => b.status === s).length}</b>
          </button>
        ))}
      </div>

      <div className="panel">
        <div className="list-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder={isAdmin ? 'Buscar por espaço, solicitante ou observação...' : 'Buscar por espaço ou observação...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <span className="result-count">{filtered.length} resultados</span>
        </div>

        {filtered.length === 0 ? (
          <Empty text="Nenhuma reserva encontrada." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>RESERVA / ESPAÇO</th>
                  {isAdmin && <th>SOLICITANTE</th>}
                  <th>PERÍODO</th>
                  <th>PESSOAS</th>
                  <th>STATUS</th>
                  <th>AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => {
                  const future = new Date(b.end_datetime) > now;
                  const canCancel = future && (isAdmin ? b.status === 'APPROVED' : b.status === 'PENDING' || b.status === 'APPROVED');
                  return (
                    <tr key={b.id}>
                      <td>
                        <b>{look.spaceName(b.space_id)}</b>
                        <small className="subline">#{b.id}</small>
                        {b.purpose && <small className="subline clip">{b.purpose}</small>}
                        <ItemsLine observations={b.observations} />
                      </td>
                      {isAdmin && <td>{look.userName(b.user_id)}</td>}
                      <td>
                        <span className="date-cell">
                          <CalendarDays size={14} />
                          {fmtDateTime(b.start_datetime)}
                        </span>
                        <small className="subline">até {fmtDateTime(b.end_datetime)}</small>
                      </td>
                      <td>
                        <Users size={14} className="inline-icon" />
                        {b.participants}
                      </td>
                      <td>
                        <StatusBadge status={b.status} />
                        {b.rejection_reason && <small className="subline clip">Motivo: {b.rejection_reason}</small>}
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="icon-button" title="Ver acompanhamento" onClick={() => setDetails(b)}>
                            <Eye size={16} />
                          </button>
                          {isAdmin && b.status === 'PENDING' && (
                            <>
                              <button className="icon-button success" title="Aprovar" onClick={() => actions.askApprove(b)}>
                                <Check size={16} />
                              </button>
                              <button className="icon-button danger" title="Recusar (com justificativa)" onClick={() => actions.askReject(b)}>
                                <X size={16} />
                              </button>
                            </>
                          )}
                          {canCancel && (
                            <button className="icon-button danger" title="Cancelar reserva" onClick={() => actions.askCancel(b)}>
                              <Ban size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {creating && (
        <BookingModal
          spaces={spaces}
          windowsOf={windowsOf}
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            reload();
          }}
        />
      )}
      {details && (
        <BookingDetails
          booking={details}
          spaceName={look.spaceName(details.space_id)}
          requesterName={isAdmin ? look.userName(details.user_id) : ''}
          onClose={() => setDetails(null)}
        />
      )}
      {actions.dialogs}
    </>
  );
}
