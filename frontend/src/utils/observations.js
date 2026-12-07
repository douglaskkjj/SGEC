/*
 * Observações operacionais da reserva (campo `observations` da API, texto livre).
 * O frontend grava insumos/equipamentos e integrantes em linhas próprias para poder exibi-los
 * separados (aprovação, detalhes da reserva, relatórios), sem precisar de colunas novas no banco:
 *
 *   Equipamentos/insumos: Microscópio; 2 kits de solda
 *   Integrantes: Ana Souza; Bruno Lima
 *   (texto livre)
 */
const ITEMS_PREFIX = 'Equipamentos/insumos:';
const MEMBERS_PREFIX = 'Integrantes:';

const clean = (list) => [...new Set(list.map((s) => s.trim()).filter(Boolean))];

/** Divide uma lista digitada ("a, b; c" ou uma por linha). */
export const splitList = (text) => clean(String(text || '').split(/[,;\n]/));

/** Equipamentos vinculados ao espaço (cadastro do gestor), um por item. */
export const equipmentOf = (space) => splitList(space?.equipment);

export function composeObservations({ items = [], members = [], notes = '' }) {
  const lines = [];
  const it = clean(items);
  const mb = clean(members);
  if (it.length) lines.push(`${ITEMS_PREFIX} ${it.join('; ')}`);
  if (mb.length) lines.push(`${MEMBERS_PREFIX} ${mb.join('; ')}`);
  if (notes.trim()) lines.push(notes.trim());
  return lines.join('\n');
}

export function parseObservations(text) {
  const result = { items: [], members: [], notes: '' };
  const rest = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const lower = line.trim().toLowerCase();
    if (lower.startsWith(ITEMS_PREFIX.toLowerCase())) {
      result.items = clean(line.trim().slice(ITEMS_PREFIX.length).split(';'));
    } else if (lower.startsWith(MEMBERS_PREFIX.toLowerCase())) {
      result.members = clean(line.trim().slice(MEMBERS_PREFIX.length).split(';'));
    } else {
      rest.push(line);
    }
  }
  result.notes = rest.join('\n').trim();
  return result;
}
