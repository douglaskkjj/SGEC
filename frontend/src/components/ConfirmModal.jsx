import { useState } from 'react';
import Modal from './Modal';
import { messageOf } from '../services/api';

export default function ConfirmModal({ title, message, confirmLabel = 'Confirmar', danger = false, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} size="sm">
      {error && <div className="alert error">{error}</div>}
      <p className="modal-text">{message}</p>
      <div className="modal-actions">
        <button type="button" className="btn secondary" onClick={onClose} disabled={busy}>
          Voltar
        </button>
        <button type="button" className={`btn ${danger ? 'danger' : 'primary'}`} onClick={submit} disabled={busy}>
          {busy ? 'Aguarde...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
