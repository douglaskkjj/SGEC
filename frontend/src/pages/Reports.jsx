import { useEffect, useState } from 'react';
import { BarChart3, CalendarCheck, Clock3, Info, Percent } from 'lucide-react';
import api, { messageOf } from '../services/api';
import { buildReport, loadReportData, periodRange, rangeLabel, topItems } from '../services/reports';
import Empty from '../components/Empty';

const PERIODS = [
  ['month', 'Mês atual'],
  ['week', 'Semana atual'],
  ['today', 'Hoje'],
  ['all', 'Todo o período'],
  ['custom', 'Personalizado'],
];

const hours = (n) => `${Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} h`;

function Bar({ value, max, tone = 'blue' }) {
  const pct = max ? Math.max(2, (value / max) * 100) : 0;
  return (
    <div className="bar-track">
      <div className={`bar-fill ${tone}`} style={{ width: `${value ? pct : 0}%` }} />
    </div>
  );
}

/** Apresentação dos indicadores (GET /dashboard ou o cálculo equivalente no navegador). */
export function ReportView({ report, items = null }) {
  const b = report.bookings || {};
  const spaces = report.most_used_spaces || [];
  const profiles = report.requester_profiles || [];
  const peaks = [...(report.peak_hours || [])].sort((x, y) => x.hour - y.hour);
  const spaceMax = Math.max(...spaces.map((s) => s.total_bookings), 1);
  const profileMax = Math.max(...profiles.map((p) => p.total_hours), 1);
  const peakMax = Math.max(...peaks.map((p) => p.total_bookings), 1);

  return (
    <>
      <div className="stats-grid stats-4">
        <div className="stat-card">
          <div className="stat-icon blue"><Clock3 size={20} /></div>
          <div className="stat-label">Horas de uso</div>
          <div className="stat-value">{hours(report.total_usage_hours)}</div>
          <div className="stat-hint">Reservas aprovadas no período</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><Percent size={20} /></div>
          <div className="stat-label">Taxa de ocupação</div>
          <div className="stat-value">{Number(report.occupancy_rate || 0).toFixed(0)}%</div>
          <div className="stat-hint">Uso ÷ horas disponíveis</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><CalendarCheck size={20} /></div>
          <div className="stat-label">Solicitações no período</div>
          <div className="stat-value">{b.total ?? 0}</div>
          <div className="stat-hint">
            {b.approved ?? 0} aprovadas · {b.pending ?? 0} pendentes · {b.rejected ?? 0} recusadas · {b.cancelled ?? 0} canceladas
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><BarChart3 size={20} /></div>
          <div className="stat-label">Espaços cadastrados</div>
          <div className="stat-value">{report.spaces?.total ?? 0}</div>
          <div className="stat-hint">Ambientes na plataforma</div>
        </div>
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Espaços mais utilizados</h3>
              <p>Reservas aprovadas por espaço (top 5)</p>
            </div>
          </div>
          {spaces.length === 0 ? (
            <Empty text="Nenhum espaço cadastrado." />
          ) : (
            <div className="bars">
              {spaces.map((s) => (
                <div className="bar-row" key={s.id}>
                  <div className="bar-label"><b>{s.name}</b></div>
                  <Bar value={s.total_bookings} max={spaceMax} tone="green" />
                  <span className="bar-value">{s.total_bookings}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Perfil dos solicitantes</h3>
              <p>Empresas e pessoas físicas com mais uso</p>
            </div>
          </div>
          {profiles.length === 0 ? (
            <Empty text="Sem reservas aprovadas no período." />
          ) : (
            <div className="bars">
              {profiles.map((p) => (
                <div className="bar-row" key={`${p.company_id}-${p.name}`}>
                  <div className="bar-label">
                    <b>{p.name}</b>
                    <small>{p.total_bookings} {p.total_bookings === 1 ? 'reserva' : 'reservas'}</small>
                  </div>
                  <Bar value={p.total_hours} max={profileMax} />
                  <span className="bar-value">{hours(p.total_hours)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 18 }}>
        <div className="panel-head">
          <div>
            <h3>Horários de pico</h3>
            <p>As 5 horas do dia com mais reservas aprovadas</p>
          </div>
        </div>
        {peaks.length === 0 ? (
          <Empty text="Sem dados de pico no período." />
        ) : (
          <div className="peak-chart">
            {peaks.map((p) => (
              <div className="peak-col" key={p.hour} title={`${p.label} · ${p.total_bookings} reservas`}>
                <b className="peak-num">{p.total_bookings}</b>
                <div className="peak-bar" style={{ height: `${Math.max(6, (p.total_bookings / peakMax) * 70)}%` }} />
                <small>{p.label}</small>
              </div>
            ))}
          </div>
        )}
      </section>

      {items && (
        <section className="panel" style={{ marginTop: 18 }}>
          <div className="panel-head">
            <div>
              <h3>Equipamentos e insumos solicitados</h3>
              <p>Itens pedidos nas reservas pendentes e aprovadas do período</p>
            </div>
          </div>
          {items.length === 0 ? (
            <Empty text="Nenhum equipamento ou insumo pedido no período." />
          ) : (
            <div className="bars">
              {items.map((it) => (
                <div className="bar-row" key={it.name}>
                  <div className="bar-label"><b>{it.name}</b></div>
                  <Bar value={it.total} max={items[0].total} tone="green" />
                  <span className="bar-value">{it.total}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}

export default function Reports() {
  const [period, setPeriod] = useState('month');
  const [range, setRange] = useState({ start: '', end: '' });
  const [report, setReport] = useState(null);
  const [items, setItems] = useState(null);
  const [fallback, setFallback] = useState(''); // motivo, quando os números vêm do cálculo no navegador
  const [error, setError] = useState('');

  useEffect(() => {
    if (period === 'custom' && (!range.start || !range.end)) return undefined;
    let alive = true;
    const params = { period };
    if (period === 'custom') {
      params.start_date = range.start;
      params.end_date = range.end;
    }
    Promise.allSettled([api.get('/dashboard', { params }), loadReportData()]).then(([remote, local]) => {
      if (!alive) return;
      let dates = null;
      try {
        dates = periodRange(period, range.start, range.end);
      } catch (e) {
        setError(e.message);
        return;
      }
      setItems(local.status === 'fulfilled' ? topItems(local.value.bookings, dates) : null);
      if (remote.status === 'fulfilled') {
        setReport(remote.value.data);
        setFallback('');
        setError('');
      } else if (local.status === 'fulfilled') {
        setReport(buildReport(local.value, dates));
        setFallback(`${messageOf(remote.reason)} Período: ${rangeLabel(dates)}.`);
        setError('');
      } else {
        setError(messageOf(remote.reason));
      }
    });
    return () => {
      alive = false;
    };
  }, [period, range.start, range.end]);

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">MÉTRICAS E RELATÓRIOS</span>
          <h1>Relatórios e ocupação</h1>
          <p>Horas de uso, taxa de ocupação, horários de pico e perfil dos solicitantes.</p>
        </div>
        <div className="report-filter">
          <select className="space-select" value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Período">
            {PERIODS.map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
          {period === 'custom' && (
            <>
              <input type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} aria-label="Data inicial" />
              <input type="date" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} aria-label="Data final" />
            </>
          )}
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {fallback && (
        <div className="notice">
          <Info size={16} />
          <span>
            A rota de relatórios da API (<code>GET /dashboard</code>) falhou neste banco: {fallback} Os indicadores abaixo foram
            calculados no navegador com as mesmas regras, a partir das reservas, espaços e horários cadastrados.
          </span>
        </div>
      )}
      {report ? (
        <ReportView report={report} items={items} />
      ) : (
        <div className="panel">
          <Empty text={period === 'custom' ? 'Escolha a data inicial e a final.' : 'Carregando indicadores...'} />
        </div>
      )}
    </>
  );
}
