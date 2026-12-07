import { useState } from 'react';
import Modal from './Modal';
import { messageOf } from '../services/api';

const MIN = 5;

/** Pede uma justificativa obrigatória (recusa / cancelamento pelo gestor). */
export default function ReasonModal({ title, description, confirmLabel, onConfirm, onClose }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (reason.trim().length < MIN) {
      setError(`Informe a justificativa (mínimo de ${MIN} caracteres).`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onConfirm(reason.trim());
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={title} eyebrow="JUSTIFICATIVA OBRIGATÓRIA" onClose={onClose} size="sm">
      <form onSubmit={submit}>
        {error && <div className="alert error">{error}</div>}
        {description && <p className="modal-text">{description}</p>}
        <label htmlFor="reason">Justificativa *</label>
        <textarea
          id="reason"
          rows="4"
          autoFocus
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Explique o motivo para o solicitante..."
        />
        <div className="modal-actions">
          <button type="button" className="btn secondary" onClick={onClose} disabled={busy}>
            Voltar
          </button>
          <button className="btn danger" disabled={busy}>
            {busy ? 'Aguarde...' : confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
