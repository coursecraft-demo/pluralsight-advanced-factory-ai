import test from 'node:test';
import assert from 'node:assert';
import { createTicket, assignTicket, setStatus } from '../src/tickets.js';

test('createTicket adds an open ticket', () => {
  const store = [];
  const t = createTicket(store, 'Printer jam', 'dana');
  assert.strictEqual(store.length, 1);
  assert.strictEqual(t.status, 'open');
});

test('assignTicket and setStatus update the ticket', () => {
  const t = createTicket([], 'VPN down', 'dana');
  assignTicket(t, 'lee');
  setStatus(t, 'closed');
  assert.strictEqual(t.assignee, 'lee');
  assert.strictEqual(t.status, 'closed');
});
