/** Funções para trocar IDs por nomes nas tabelas. */
export function makeLookups({ spaces = [], users = [] } = {}, currentUser = null) {
  const spaceById = new Map(spaces.map((s) => [Number(s.id), s]));
  const userById = new Map(users.map((u) => [Number(u.id), u]));
  const userOf = (id) => {
    const found = userById.get(Number(id));
    if (found) return found;
    if (currentUser && Number(currentUser.id) === Number(id)) return currentUser;
    return null;
  };
  return {
    space: (id) => spaceById.get(Number(id)),
    spaceName: (id) => spaceById.get(Number(id))?.name || `Espaço #${id}`,
    userName: (id) => userOf(id)?.name || `Usuário #${id}`,
    userEmail: (id) => userOf(id)?.email || '',
  };
}
