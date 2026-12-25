const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  size: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  lineTotal: { type: Number, required: true, min: 0 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  idempotencyKey: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: { type: [orderItemSchema], required: true },
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  currency: { type: String, enum: ['DZD'], default: 'DZD' },
  deliveryAddress: {
    rue: { type: String, required: true },
    numero: { type: String, required: true },
    ville: { type: String, required: true },
    codePostal: { type: String, required: true },
    pays: { type: String, required: true }
  },
  delivery: {
    method: { type: String, enum: ['standard'], default: 'standard' },
    delay: { type: String, required: true },
    fee: { type: Number, required: true, min: 0 }
  },
  payment: {
    method: { type: String, enum: ['CIB', 'Edahabia', 'livraison'], required: true },
    status: { type: String, enum: ['en_attente', 'en_attente_paiement_externe', 'payee', 'remboursee'], default: 'en_attente' }
  },
  status: {
    type: String,
    enum: ['en_attente', 'confirmee', 'expediee', 'livree', 'annulee', 'retour_demande', 'retour_recu', 'remboursee'],
    default: 'en_attente',
    index: true
  },
  terms: {
    version: { type: String, required: true },
    acceptedAt: { type: Date, required: true }
  },
  invoiceNumber: { type: String, required: true, unique: true, index: true },
  shippedAt: Date,
  deliveredAt: Date,
  cancelledAt: Date,
  returnRequestedAt: Date,
  returnReceivedAt: Date,
  refundedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
