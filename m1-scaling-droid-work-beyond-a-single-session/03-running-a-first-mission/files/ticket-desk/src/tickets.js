let nextId = 1;
export function createTicket(store, title, openedBy) {
  const t = { id: nextId++, title, openedBy, status: 'open', tags: [], assignee: null };
  store.push(t);
  return t;
}
export function assignTicket(ticket, assignee) {
  ticket.assignee = assignee;
  return ticket;
}
export function setStatus(ticket, status) {
  ticket.status = status;
  return ticket;
}
