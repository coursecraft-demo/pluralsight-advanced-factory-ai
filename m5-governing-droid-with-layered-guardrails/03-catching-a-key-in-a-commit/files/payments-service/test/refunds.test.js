import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRefund } from '../src/refunds.js';

const charge = { id: 'ch_1001', amountCents: 5000 };

test('queues a refund up to the charged amount', () => {
  assert.deepEqual(createRefund(charge, 1200), { chargeId: 'ch_1001', amountCents: 1200, status: 'queued' });
});

test('rejects a refund above the charged amount', () => {
  assert.throws(() => createRefund(charge, 5001), /exceeds/);
});
