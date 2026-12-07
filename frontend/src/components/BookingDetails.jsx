import { useEffect, useState } from 'react';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { fetchHistory } from '../services/bookings';
import { STATUS_LABEL } from '../utils/bookingRules';
import { parseObservations } from '../utils/observations';
import { fmtDateTime } from '../utils/dates';

// Converte o histórico real (booking_status_history) em passos da linha do tempo.
function stepsFrom(history, booking) {
  if (history?.length) {
    return history.map((h) => ({
      key: h.id,
      title: h.previous_status ? `${STATUS_LABEL[h.previous_status] || h.previous_status} → ${STATUS_LABEL[h.new_status] || h.new_status}` : 'Solicitação enviada',
      status: h.new_status,
      when: h.changed_at,
      by: h.changed_by,
      note: h.new_status === 'REJECTED' ? `Justificativa: ${h.notes || booking.rejection_reason || '—'}` : h.previous_status ? h.notes : '',
    }));
  }
  // Sem histórico disponível: reconstrói a partir da própria reserva.
  const steps = [{ key: 'created', title: 'Solicitação enviada', status: 'PENDING', when: booking.created_at }];
  if (booking.status !== 'PENDING') {
    steps.push({
      key: 'current',
      title: `Status alterado para ${STATUS_LABEL[booking.status] || booking.status}`,
      status: booking.status,
      when: booking.updated_at,
      note: booking.rejection_reason ? `Justificativa: ${booking.rejection_reason}` : '',
    });
  }
  return steps;
}

export default function BookingDetails({ booking, spaceName, requesterName, onClose }) {
  const [history, setHistory] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchHistory(booking.id)
      .then((rows) => alive && setHistory(rows))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [booking.id]);

  const steps = stepsFrom(history, booking);
  const pending = booking.status === 'PENDING';
  const obs = parseObservations(booking.observations);

  return (
    <Modal title={`Reserva #${booking.id}`} eyebrow="ACOMPANHAMENTO" onClose={onClose}>
      <dl className="detail-list">
        <div><dt>Espaço</dt><dd>{spaceName}</dd></div>
        {requesterName && <div><dt>Solicitante</dt><dd>{requesterName}</dd></div>}
        <div>
          <dt>Período</dt>
          <dd>{fmtDateTime(booking.start_datetime)} até {fmtDateTime(booking.end_datetime)}</dd>
        </div>
        <div><dt>Participantes</dt><dd>{booking.participants}</dd></div>
        <div><dt>Status atual</dt><dd><StatusBadge status={booking.status} /></dd></div>
        {booking.purpose && <div><dt>Finalidade</dt><dd className="pre">{booking.purpose}</dd></div>}
        {obs.items.length > 0 && (
          <div>
            <dt>Equipamentos/insumos</dt>
            <dd className="chips">{obs.items.map((item) => <span className="chip" key={item}>{item}</span>)}</dd>
          </div>
        )}
        {obs.members.length > 0 && <div><dt>Integrantes</dt><dd className="pre">{obs.members.join('\n')}</dd></div>}
        {obs.notes && <div><dt>Observações</dt><dd className="pre">{obs.notes}</dd></div>}
        {booking.rejection_reason && <div><dt>Justificativa da recusa</dt><dd className="pre">{booking.rejection_reason}</dd></div>}
      </dl>

      <h4 className="detail-title">Linha do tempo</h4>
      <ol className="timeline">
        {steps.map((st) => (
          <li key={st.key} className={`done ${String(st.status).toLowerCase()}`}>
            <b>{st.title}</b>
            <small>
              {fmtDateTime(st.when)}
              {st.by ? ` · ${st.by}` : ''}
            </small>
            {st.note && <p className="reason">{st.note}</p>}
          </li>
        ))}
        {pending && (
          <li className="waiting">
            <b>Aguardando análise do gestor</b>
          </li>
        )}
      </ol>

      <div className="modal-actions">
        <button type="button" className="btn secondary" onClick={onClose}>
          Fechar
        </button>
      </div>
    </Modal>
  );
}
