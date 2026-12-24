const express = require('express');
const router = express.Router();
const CartItem = require('../models/CartItem');
const Product = require('../models/Product'); // ✅ importer Product
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

// GET /api/cart/admin/all - Tous les paniers regroupés par utilisateur
router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  try {
    const items = await CartItem.find();
    const userIds = [...new Set(items.map((item) => item.userId).filter(Boolean))];
    const users = await User.find({ _id: { $in: userIds } }, '-password');
    const usersById = new Map(users.map((user) => [String(user._id), user]));

    const cartsByUser = new Map();

    items.forEach((item) => {
      if (!cartsByUser.has(item.userId)) {
        cartsByUser.set(item.userId, {
          user: usersById.get(item.userId) || null,
          items: [],
        });
      }
      cartsByUser.get(item.userId).items.push(item);
    });

    res.json([...cartsByUser.values()]);
  } catch (error) {
    res.status(500).json({ message: 'Erreur chargement des paniers', error: error.message });
  }
});

// POST /api/cart - Ajouter un produit au panier + diminuer la quantité
router.post('/', async (req, res) => {
  try {
    const { userId, product } = req.body;

    // ✅ Vérifier que le produit existe
    const existingProduct = await Product.findById(product._id);
    if (!existingProduct) {
      return res.status(404).json({ success: false, message: 'Produit introuvable' });
    }

    // ✅ Vérifier s’il reste du stock
    if (existingProduct.quantite <= 0) {
      return res.status(400).json({ success: false, message: 'Produit en rupture de stock' });
    }

    // ✅ Décrémenter la quantité
    existingProduct.quantite -= 1;
    await existingProduct.save();

    // ✅ Ajouter au panier
    const newCartItem = new CartItem({ userId, product });
    await newCartItem.save();

    // ✅ Retourner le panier mis à jour
    const items = await CartItem.find({ userId });
    res.status(201).json({ success: true, message: 'Produit ajouté au panier', products: items });

  } catch (error) {
    console.error('Erreur ajout panier:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/cart/:userId - Récupérer les produits du panier d’un utilisateur
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const items = await CartItem.find({ userId });
    res.json({ products: items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
router.delete('/:userId/:productId', async (req, res) => {
  const { userId, productId } = req.params;

  try {
    const deletedItem = await CartItem.findOneAndDelete({
      userId,
      'product._id': productId,
    });

    if (!deletedItem) {
      return res.status(404).json({ message: 'Produit non trouvé dans le panier' });
    }

    // 🔁 Réincrémente la quantité du produit
    await Product.findByIdAndUpdate(productId, {
      $inc: { quantite: 1 },
    });

    // 🔄 Récupère les éléments mis à jour du panier
    const updatedCart = await CartItem.find({ userId });

    res.json({ products: updatedCart });
  } catch (error) {
    console.error('Erreur suppression panier:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
