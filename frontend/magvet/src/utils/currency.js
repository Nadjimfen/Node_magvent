export const currencySymbols = {
  DZD: 'DA',
  EUR: '€',
  USD: '$',
};

export const formatPrice = (price, currency = 'EUR') =>
  currency === 'DZD'
    ? `${Math.round(Number(price || 0)).toLocaleString('fr-DZ')} DA TTC`
    : `${Number(price || 0).toFixed(2)} ${currencySymbols[currency] || currency}`;
