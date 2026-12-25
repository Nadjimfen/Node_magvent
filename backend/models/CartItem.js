// models/CartItem.js
const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  userId: {
    type: String, // ou mongoose.Schema.Types.ObjectId si tes users sont enregistrés
    required: true,
  },
  product: {
    type: Object,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 1,
    min: 1,
  },
});

module.exports = mongoose.model('CartItem', cartItemSchema);
