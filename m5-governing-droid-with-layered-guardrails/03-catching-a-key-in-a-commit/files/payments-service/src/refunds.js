// Returns the refund record for a charge. A refund cannot exceed what was charged.
export function createRefund(charge, amountCents) {
  if (amountCents > charge.amountCents) {
    throw new Error('Refund exceeds the charge');
  }
  return { chargeId: charge.id, amountCents, status: 'queued' };
}
