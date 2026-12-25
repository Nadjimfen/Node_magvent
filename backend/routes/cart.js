const express = require('express');
const router = express.Router();
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  try {
    const items = await CartItem.find();
    const userIds = [...new Set(items.map((item) => item.userId).filter(Boolean))];
    const users = await User.find({ _id: { $in: userIds } }, '-password');
    const usersById = new Map(users.map((user) => [String(user._id), user]));
    const cartsByUser = new Map();

    items.forEach((item) => {
      if (!cartsByUser.has(item.userId)) {
        cartsByUser.set(item.userId, { user: usersById.get(item.userId) || null, items: [] });
      }
      cartsByUser.get(item.userId).items.push(item);
    });

    res.json([...cartsByUser.values()]);
  } catch (error) {
    res.status(500).json({ message: 'Erreur chargement des paniers', error: error.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { product, quantity = 1 } = req.body;
    const userId = req.user.id;
    const existingProduct = await Product.findById(product?._id);
    if (!existingProduct) {
      return res.status(404).json({ success: false, message: 'Produit introuvable' });
    }
    if (existingProduct.quantite <= 0 || existingProduct.inStock === false) {
      return res.status(400).json({ success: false, message: 'Produit en rupture de stock' });
    }

    const requestedQuantity = Number(quantity);
    if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantité invalide' });
    }

    const currentItem = await CartItem.findOne({ userId, 'product._id': String(existingProduct._id) });
    const nextQuantity = (currentItem?.quantity || 0) + requestedQuantity;
    if (existingProduct.quantite < nextQuantity) {
      return res.status(409).json({ success: false, message: 'Stock insuffisant' });
    }

    if (currentItem) {
      currentItem.quantity = nextQuantity;
      currentItem.product = existingProduct.toObject();
      await currentItem.save();
    } else {
      await CartItem.create({
        userId,
        product: existingProduct.toObject(),
        quantity: requestedQuantity
      });
    }

    const items = await CartItem.find({ userId });
    res.status(201).json({ success: true, message: 'Produit ajouté au panier', products: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
  }
});

router.post('/merge', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const guestItems = Array.isArray(req.body.items) ? req.body.items : [];

    for (const guestItem of guestItems) {
      const productId = guestItem.product?._id || guestItem.productId;
      const quantity = Number(guestItem.quantity || 1);
      if (!productId || !Number.isInteger(quantity) || quantity < 1) continue;

      const product = await Product.findById(productId);
      if (!product || product.quantite <= 0 || product.inStock === false) continue;

      const current = await CartItem.findOne({ userId, 'product._id': String(productId) });
      const mergedQuantity = (current?.quantity || 0) + quantity;
      if (mergedQuantity > product.quantite) continue;

      if (current) {
        current.quantity = mergedQuantity;
        current.product = product.toObject();
        await current.save();
      } else {
        await CartItem.create({ userId, product: product.toObject(), quantity });
      }
    }

    const items = await CartItem.find({ userId });
    res.json({ products: items });
  } catch (error) {
    res.status(500).json({ message: 'Erreur fusion du panier', error: error.message });
  }
});

router.get('/:userId', authenticate, async (req, res) => {
  const { userId } = req.params;
  if (req.user.role !== 'admin' && String(req.user.id) !== String(userId)) {
    return res.status(403).json({ message: 'Accès réservé au titulaire du panier' });
  }
  try {
    const items = await CartItem.find({ userId });
    res.json({ products: items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:userId/:productId', authenticate, async (req, res) => {
  const { userId, productId } = req.params;
  if (req.user.role !== 'admin' && String(req.user.id) !== String(userId)) {
    return res.status(403).json({ message: 'Accès réservé au titulaire du panier' });
  }
  try {
    const deletedItem = await CartItem.findOneAndDelete({
      userId,
      'product._id': productId
    });
    if (!deletedItem) {
      return res.status(404).json({ message: 'Produit non trouvé dans le panier' });
    }

    const updatedCart = await CartItem.find({ userId });
    res.json({ products: updatedCart });
  } catch (error) {
    res.status(500).json({ message: 'Erreur suppression panier', error: error.message });
  }
});

module.exports = router;
