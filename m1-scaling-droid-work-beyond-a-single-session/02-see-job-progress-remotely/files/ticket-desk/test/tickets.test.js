import test from 'node:test';
import assert from 'node:assert/strict';
import { tickets } from '../src/tickets.js';
test('Ticket Desk supplies distinct tickets for reports', () => {
  assert.equal(new Set(tickets.map(ticket => ticket.id)).size, tickets.length);
  assert.ok(tickets.some(ticket => ticket.assignee === null));
  assert.ok(tickets.some(ticket => ticket.status === 'open'));
  assert.ok(tickets.every(ticket => Array.isArray(ticket.tags) && Number.isFinite(Date.parse(ticket.createdAt))));
});
