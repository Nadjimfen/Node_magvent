module.exports = {
  termsVersion: process.env.PURCHASE_TERMS_VERSION || '2026-12-25-v2',
  currency: 'DZD',
  delivery: {
    method: 'standard',
    fee: Number(process.env.DELIVERY_FEE_DZD || 800),
    delay: process.env.DELIVERY_DELAY || '2 a 5 jours ouvrables'
  },
  returnWindowWeekdays: 4,
  refundWindowDays: 15,
  seller: {
    name: process.env.SELLER_NAME || 'A renseigner',
    address: process.env.SELLER_ADDRESS || 'A renseigner',
    tradeRegister: process.env.SELLER_TRADE_REGISTER || 'A renseigner',
    contact: process.env.SELLER_CONTACT || 'A renseigner'
  }
};
