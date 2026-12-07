import { Package } from 'lucide-react';
import { parseObservations } from '../utils/observations';

/** Linha curta com os equipamentos/insumos pedidos na reserva (tabelas de reservas). */
export default function ItemsLine({ observations }) {
  const { items, members } = parseObservations(observations);
  if (!items.length && !members.length) return null;
  const text = [items.length ? items.join(', ') : '', members.length ? `${members.length} integrante(s) listado(s)` : '']
    .filter(Boolean)
    .join(' · ');
  return (
    <small className="subline clip items-line" title={text}>
      <Package size={11} /> {text}
    </small>
  );
}
