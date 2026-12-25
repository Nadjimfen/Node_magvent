const mongoose = require('mongoose');

const returnRequestSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  reason: {
    type: String,
    enum: ['retard_livraison', 'produit_non_conforme', 'produit_defectueux', 'autre'],
    required: true
  },
  description: { type: String, maxlength: 1000 },
  requestedSolution: {
    type: String,
    enum: ['nouvelle_livraison', 'reparation', 'echange', 'annulation_remboursement'],
    required: true
  },
  status: {
    type: String,
    enum: ['demande', 'recu', 'solution_appliquee', 'rembourse'],
    default: 'demande'
  },
  receivedAt: Date,
  refundedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('ReturnRequest', returnRequestSchema);
