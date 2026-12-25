const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: String,

    price: {
      type: Number,
      required: true,
    },

    // Sexe (public cible)
    gender: {
      type: String,
      enum: ['Homme', 'Femme'],
      required: true,
    },

    // Type de produit
    category: {
      type: String,
      required: true,
    },

    size: {
      type: String,
      required: true,
    },

    currency: {
      type: String,
      enum: ['DZD', 'EUR', 'USD'],
      default: 'DZD',
    },

    imageUrl: {
      type: String,
      required: true,
    },

    images: {
      type: [String],
      default: [],
    },

    quantite: {
      type: Number,
      required: true,
      default: 0,
    },

    inStock: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
