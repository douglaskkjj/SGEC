import { useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import ReasonModal from '../components/ReasonModal';
import { approveBooking, cancelBooking, rejectBooking } from '../services/bookings';

/**
 * Aprovação / recusa (gestor) e cancelamento (gestor ou dono da reserva), compartilhado entre
 * o Painel e a tela de Reservas. Devolve as funções `ask*` e os modais prontos para renderizar.
 */
export default function useBookingActions({ reload, isAdmin, spaceName }) {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const finish = async () => {
    close();
    await reload();
  };
  const ask = (type) => (booking) => setDialog({ type, booking });

  let dialogs = null;
  if (dialog) {
    const b = dialog.booking;
    const label = `${spaceName(b.space_id)} (reserva #${b.id})`;

    if (dialog.type === 'approve') {
      dialogs = (
        <ConfirmModal
          title="Aprovar solicitação"
          message={`Confirmar a aprovação de ${label}? O solicitante verá o novo status na hora.`}
          confirmLabel="Aprovar"
          onClose={close}
          onConfirm={async () => {
            await approveBooking(b.id);
            await finish();
          }}
        />
      );
    } else if (dialog.type === 'reject') {
      dialogs = (
        <ReasonModal
          title="Recusar solicitação"
          description={`Recusar ${label}. A justificativa fica visível para o solicitante.`}
          confirmLabel="Recusar solicitação"
          onClose={close}
          onConfirm={async (reason) => {
            await rejectBooking(b.id, reason);
            await finish();
          }}
        />
      );
    } else {
      dialogs = (
        <ConfirmModal
          danger
          title="Cancelar reserva"
          message={
            isAdmin
              ? `Cancelar ${label}? O horário será liberado na agenda.`
              : `Cancelar ${label}? O horário será liberado para outras pessoas.`
          }
          confirmLabel="Cancelar reserva"
          onClose={close}
          onConfirm={async () => {
            await cancelBooking(b.id);
            await finish();
          }}
        />
      );
    }
  }

  return { askApprove: ask('approve'), askReject: ask('reject'), askCancel: ask('cancel'), dialogs };
}
