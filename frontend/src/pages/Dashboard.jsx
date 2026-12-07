import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, CalendarCheck, Clock3, DoorOpen, Plus, Users, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usePolling from '../hooks/usePolling';
import useNow from '../hooks/useNow';
import useBookingActions from '../hooks/useBookingActions';
import { loadAll } from '../services/bookings';
import { makeLookups } from '../utils/lookups';
import { fmtDateTime } from '../utils/dates';
import { isActiveSpace, spaceTypeLabel } from '../utils/bookingRules';
import StatusBadge from '../components/StatusBadge';
import Empty from '../components/Empty';
import ItemsLine from '../components/ItemsLine';

function Stat({ icon: Icon, label, value, tone, hint }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={20} />
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-hint">{hint}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const now = useNow();
  const { data, error, reload } = usePolling(() => loadAll(isAdmin));
  const spaces = data?.spaces || [];
  const bookings = data?.bookings || [];
  const users = data?.users || [];
  const look = useMemo(() => makeLookups(data || {}, user), [data, user]);
  const actions = useBookingActions({ reload, isAdmin, spaceName: look.spaceName });

  const pending = bookings
    .filter((b) => b.status === 'PENDING')
    .sort((a, b) => new Date(a.start_datetime) - new Date(b.start_datetime));
  const approved = bookings.filter((b) => b.status === 'APPROVED');
  const upcoming = approved
    .filter((b) => new Date(b.end_datetime) > now)
    .sort((a, b) => new Date(a.start_datetime) - new Date(b.start_datetime));
  // Painel do solicitante: pedidos pendentes ou aprovados que ainda não terminaram.
  const myNext = bookings
    .filter((b) => (b.status === 'PENDING' || b.status === 'APPROVED') && new Date(b.end_datetime) > now)
    .sort((a, b) => new Date(a.start_datetime) - new Date(b.start_datetime));
  const activeSpaces = spaces.filter(isActiveSpace);
  const firstName = user?.name?.split(' ')[0] || 'bem-vindo';

  return (
    <>
      <div className="welcome-row">
        <div>
          <span className="eyebrow">{isAdmin ? 'PAINEL DE APROVAÇÕES' : 'PAINEL DO SOLICITANTE'}</span>
          <h1>
            Olá, {firstName} <span>✦</span>
          </h1>
          <p>{isAdmin ? 'Acompanhe a fila de solicitações e a ocupação dos espaços.' : 'Acompanhe suas reservas e encontre o espaço ideal.'}</p>
        </div>
        <Link to="/agenda" className="btn primary">
          <Plus size={17} /> Nova reserva
        </Link>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className={`stats-grid ${isAdmin ? 'stats-4' : ''}`}>
        <Stat icon={Clock3} tone="orange" label={isAdmin ? 'Aguardando aprovação' : 'Minhas pendentes'} value={pending.length} hint="Solicitações pendentes" />
        <Stat icon={CalendarCheck} tone="green" label={isAdmin ? 'Reservas aprovadas' : 'Minhas aprovadas'} value={approved.length} hint="Agendamentos confirmados" />
        <Stat icon={DoorOpen} tone="blue" label={isAdmin ? 'Espaços cadastrados' : 'Espaços disponíveis'} value={isAdmin ? spaces.length : activeSpaces.length} hint="Ambientes na plataforma" />
        {isAdmin && <Stat icon={UserRound} tone="blue" label="Solicitantes" value={users.filter((u) => u.role !== 'ADMIN').length} hint="Pessoas e empresas cadastradas" />}
      </div>

      <div className="content-grid">
        {isAdmin ? (
          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>Fila de solicitações pendentes</h3>
                <p>Aprove com um clique ou recuse informando a justificativa</p>
              </div>
              <Link to="/reservas" className="text-link">
                Ver todas <ArrowUpRight size={15} />
              </Link>
            </div>
            {pending.length === 0 ? (
              <Empty text="Nenhuma solicitação aguardando aprovação." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ESPAÇO / SOLICITANTE</th>
                      <th>PERÍODO</th>
                      <th>PESSOAS</th>
                      <th>AÇÕES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.slice(0, 8).map((b) => (
                      <tr key={b.id}>
                        <td>
                          <b>{look.spaceName(b.space_id)}</b>
                          <small className="subline">
                            {look.userName(b.user_id)} · #{b.id}
                          </small>
                          {b.purpose && <small className="subline clip">{b.purpose}</small>}
                          <ItemsLine observations={b.observations} />
                        </td>
                        <td>
                          {fmtDateTime(b.start_datetime)}
                          <small className="subline">até {fmtDateTime(b.end_datetime)}</small>
                        </td>
                        <td>
                          <Users size={14} className="inline-icon" />
                          {b.participants}
                        </td>
                        <td>
                          <div className="row-actions">
                            <button className="btn approve small" onClick={() => actions.askApprove(b)}>
                              <Check size={14} /> Aprovar
                            </button>
                            <button className="btn reject small" onClick={() => actions.askReject(b)}>
                              <X size={14} /> Recusar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="panel">
            <div className="panel-head">
              <div>
                <h3>Meus próximos agendamentos</h3>
                <p>Pedidos pendentes e aprovados que ainda vão acontecer</p>
              </div>
              <Link to="/reservas" className="text-link">
                Ver todos <ArrowUpRight size={15} />
              </Link>
            </div>
            {myNext.length === 0 ? (
              <Empty text={bookings.length ? 'Nenhum agendamento futuro. Veja o histórico em Meus agendamentos.' : 'Você ainda não fez nenhuma solicitação.'} />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ESPAÇO</th>
                      <th>DATA E HORÁRIO</th>
                      <th>PESSOAS</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myNext.slice(0, 6).map((b) => (
                        <tr key={b.id}>
                          <td>
                            <b>{look.spaceName(b.space_id)}</b>
                            <small className="subline">Reserva #{b.id}</small>
                          </td>
                          <td>{fmtDateTime(b.start_datetime)}</td>
                          <td>
                            <Users size={14} className="inline-icon" />
                            {b.participants}
                          </td>
                          <td>
                            <StatusBadge status={b.status} />
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        <section className="panel spaces-panel">
          <div className="panel-head">
            <div>
              <h3>{isAdmin ? 'Próximas reservas aprovadas' : 'Espaços disponíveis'}</h3>
              <p>{isAdmin ? 'O que vai acontecer em seguida' : 'Ambientes que você pode reservar'}</p>
            </div>
            <Link to={isAdmin ? '/agenda' : '/espacos'} className="icon-link">
              <ArrowUpRight size={18} />
            </Link>
          </div>

          {isAdmin
            ? upcoming.slice(0, 5).map((b) => (
                <div className="space-mini" key={b.id}>
                  <div className="space-symbol">
                    <CalendarCheck size={19} />
                  </div>
                  <div>
                    <b>{look.spaceName(b.space_id)}</b>
                    <small>
                      {fmtDateTime(b.start_datetime)} · {look.userName(b.user_id)}
                    </small>
                  </div>
                </div>
              ))
            : activeSpaces.slice(0, 4).map((s) => (
                <div className="space-mini" key={s.id}>
                  <div className="space-symbol">
                    <DoorOpen size={19} />
                  </div>
                  <div>
                    <b>{s.name}</b>
                    <small>
                      {spaceTypeLabel(s.type)} · {s.capacity} pessoas
                    </small>
                  </div>
                  <span className="mini-dot" />
                </div>
              ))}
          {((isAdmin && upcoming.length === 0) || (!isAdmin && activeSpaces.length === 0)) && (
            <Empty text={isAdmin ? 'Nenhuma reserva futura aprovada.' : 'Nenhum espaço cadastrado.'} />
          )}
          <Link to={isAdmin ? '/agenda' : '/espacos'} className="btn secondary full">
            {isAdmin ? 'Abrir agenda' : 'Explorar catálogo'}
          </Link>
        </section>
      </div>
      {actions.dialogs}
    </>
  );
}
