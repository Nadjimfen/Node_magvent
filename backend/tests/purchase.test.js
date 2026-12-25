const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateOrderTotals,
  canCancelOrder,
  canRequestReturn,
  validateAcceptedTerms
} = require('../config/commerceRules');

test('calcule les totaux serveur avec les prix et la livraison', () => {
  const totals = calculateOrderTotals([
    { unitPrice: 2500, quantity: 2 },
    { unitPrice: 3200, quantity: 1 }
  ], 800);

  assert.deepEqual(totals, {
    subtotal: 8200,
    deliveryFee: 800,
    total: 9000
  });
});

test('autorise uniquement l annulation avant expédition', () => {
  assert.equal(canCancelOrder('en_attente'), true);
  assert.equal(canCancelOrder('confirmee'), true);
  assert.equal(canCancelOrder('expediee'), false);
  assert.equal(canCancelOrder('livree'), false);
});

test('autorise une demande de retour dans les 4 jours ouvrables', () => {
  assert.equal(canRequestReturn({
    status: 'livree',
    deliveredAt: new Date('2026-12-21T12:00:00.000Z')
  }, new Date('2026-12-23T12:00:00.000Z'), 4), true);

  assert.equal(canRequestReturn({
    status: 'livree',
    deliveredAt: new Date('2026-12-10T12:00:00.000Z')
  }, new Date('2026-12-25T12:00:00.000Z'), 4), false);
});

test('exige l acceptation de la version actuelle des conditions', () => {
  assert.equal(validateAcceptedTerms({ accepted: true, version: '2026-12-25-v2' }, '2026-12-25-v2'), true);
  assert.equal(validateAcceptedTerms({ accepted: true, version: 'ancienne' }, '2026-12-25-v2'), false);
  assert.equal(validateAcceptedTerms({ accepted: false, version: '2026-12-25-v2' }, '2026-12-25-v2'), false);
});
