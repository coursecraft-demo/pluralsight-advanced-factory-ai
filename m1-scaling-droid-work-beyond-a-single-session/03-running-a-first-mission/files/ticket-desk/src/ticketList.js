export function listTickets(tickets, filter = {}) {
  return tickets.filter(t => !filter.status || t.status === filter.status);
}
