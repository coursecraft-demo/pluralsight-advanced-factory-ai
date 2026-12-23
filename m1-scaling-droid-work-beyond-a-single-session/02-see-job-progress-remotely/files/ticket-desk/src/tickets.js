let nextId = 1;
export function createTicket(store, title) {
  const t = { id: nextId++, title, tags: [], assignee: null };
  store.push(t);
  return t;
}
// Real input fixtures for the reports task; no reports implementation is staged.
export const tickets = [
  { id: 1, title: 'Login page fails', assignee: 'maya', tags: ['bug', 'login'], status: 'open', createdAt: '2026-11-01T09:00:00Z' },
  { id: 2, title: 'Export customer list', assignee: 'marco', tags: ['feature'], status: 'closed', createdAt: '2026-11-02T10:00:00Z' },
  { id: 3, title: 'Search returns duplicates', assignee: null, tags: ['bug', 'search'], status: 'open', createdAt: '2026-11-03T11:00:00Z' },
  { id: 4, title: 'Assign billing ticket', assignee: 'maya', tags: ['billing'], status: 'pending', createdAt: '2026-11-04T12:00:00Z' },
  { id: 5, title: 'Password reset email delayed', assignee: null, tags: ['login', 'email'], status: 'open', createdAt: '2026-11-05T13:00:00Z' }
];
