export const currencySymbols = {
  DZD: 'DA',
  EUR: '€',
  USD: '$',
};

export const formatPrice = (price, currency = 'EUR') =>
  `${Number(price || 0).toFixed(2)} ${currencySymbols[currency] || currency}`;
