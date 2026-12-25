const ACTIVE_CANCEL_STATUSES = ['en_attente', 'confirmee'];

const weekdaysBetween = (from, to) => {
  let count = 0;
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setHours(0, 0, 0, 0);
  while (cursor <= end) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) count += 1;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
};

const calculateOrderTotals = (items, deliveryFee) => {
  const subtotal = items.reduce((sum, item) => {
    return sum + (Number(item.unitPrice) * Number(item.quantity));
  }, 0);
  return {
    subtotal,
    deliveryFee: Number(deliveryFee),
    total: subtotal + Number(deliveryFee)
  };
};

const canCancelOrder = (status) => ACTIVE_CANCEL_STATUSES.includes(status);

const canRequestReturn = (order, now = new Date(), returnWindowWeekdays = 4) => {
  if (order.status !== 'livree' || !order.deliveredAt) return false;
  return weekdaysBetween(order.deliveredAt, now) <= returnWindowWeekdays;
};

const validateAcceptedTerms = (acceptedTerms, currentVersion) => (
  Boolean(acceptedTerms?.accepted) && acceptedTerms.version === currentVersion
);

module.exports = {
  weekdaysBetween,
  calculateOrderTotals,
  canCancelOrder,
  canRequestReturn,
  validateAcceptedTerms
};
