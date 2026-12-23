// Charges a card for an order. Amounts are whole cents.
export function chargeCard(order, card) {
  if (!Number.isInteger(order.amountCents) || order.amountCents <= 0) {
    throw new Error('Charge amount must be a positive whole number of cents');
  }
  return {
    id: 'ch_' + order.id,
    orderId: order.id,
    last4: card.number.slice(-4),
    amountCents: order.amountCents,
    status: 'captured',
  };
}
