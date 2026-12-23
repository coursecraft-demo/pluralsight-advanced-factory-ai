import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listTickets } from '../src/ticketList.js';

const tickets = [
  { id: 1, title: 'Login page times out', tags: ['bug'], assignee: 'priya' },
  { id: 2, title: 'Export to CSV', tags: ['feature'], assignee: 'marco' },
  { id: 3, title: 'Typo on pricing page', tags: ['bug'] },
];

test('lists every ticket when no option is given', () => {
  assert.equal(listTickets(tickets).length, 3);
});

test('filters by tag', () => {
  assert.deepEqual(listTickets(tickets, { tag: 'bug' }).map((t) => t.id), [1, 3]);
});

test('filters by assignee', () => {
  assert.deepEqual(listTickets(tickets, { assignee: 'marco' }).map((t) => t.id), [2]);
});
