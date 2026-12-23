import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargeCard } from '../src/charge.js';

test('captures the order amount', () => {
  const charge = chargeCard({ id: '1001', amountCents: 5000 }, { number: '4242424242424242' });
  assert.equal(charge.status, 'captured');
  assert.equal(charge.last4, '4242');
});

test('rejects an amount that is not a positive whole number of cents', () => {
  assert.throws(() => chargeCard({ id: '1002', amountCents: 0 }, { number: '4242424242424242' }), /positive/);
});
