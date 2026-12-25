const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const ReturnRequest = require('../models/ReturnRequest');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const commerce = require('../config/commerce');
const {
  calculateOrderTotals,
  canCancelOrder,
  canRequestReturn,
  validateAcceptedTerms
} = require('../config/commerceRules');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const ORDER_STATUSES = ['en_attente', 'confirmee', 'expediee', 'livree', 'annulee', 'retour_demande', 'retour_recu', 'remboursee'];

const nextSequence = () => {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(100000 + Math.random() * 900000);
  return { date, random };
};

router.get('/seller/public', (req, res) => {
  res.json({ seller: commerce.seller, termsVersion: commerce.termsVersion, delivery: commerce.delivery });
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { idempotencyKey, paymentMethod, deliveryAddress, acceptedTerms } = req.body;

    if (!idempotencyKey || typeof idempotencyKey !== 'string') {
      return res.status(400).json({ message: 'La cle d idempotence est requise' });
    }

    if (!validateAcceptedTerms(acceptedTerms, commerce.termsVersion)) {
      return res.status(400).json({ message: 'Veuillez accepter la version actuelle des conditions d achat' });
    }

    const existing = await Order.findOne({ idempotencyKey });
    if (existing) {
      return res.status(200).json(existing);
    }

    if (!['CIB', 'Edahabia', 'livraison'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Mode de paiement invalide' });
    }

    if (paymentMethod !== 'livraison' && process.env.PAYMENT_PROVIDER_ENABLED !== 'true') {
      return res.status(503).json({
        message: 'Le paiement en ligne n est pas encore configure',
        requiredConfiguration: 'Prestataire CIB/Edahabia, cle publique, secret serveur, webhook de confirmation'
      });
    }

    if (!deliveryAddress ||
      !deliveryAddress.rue ||
      !deliveryAddress.numero ||
      !deliveryAddress.ville ||
      !deliveryAddress.codePostal ||
      !deliveryAddress.pays) {
      return res.status(400).json({ message: 'Adresse de livraison incomplète' });
    }

    const cartItems = await CartItem.find({ userId: String(req.user.id) });
    if (!cartItems.length) {
      return res.status(400).json({ message: 'Votre panier est vide' });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const cartItem of cartItems) {
      const productId = cartItem.product?._id;
      if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({ message: 'Produit invalide dans le panier' });
      }

      const product = await Product.findById(productId);
      if (!product || product.inStock === false) {
        return res.status(409).json({ message: `Produit indisponible: ${cartItem.product?.name || ''}` });
      }

      const quantity = Number(cartItem.quantity || 1);
      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: 'Quantité invalide dans le panier' });
      }
      if (product.quantite < quantity) {
        return res.status(409).json({ message: `Stock insuffisant pour ${product.name}` });
      }

      const unitPrice = Number(product.price);
      if (product.currency !== 'DZD') {
        return res.status(400).json({ message: `Le prix de ${product.name} doit être en dinars algériens` });
      }

      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;
      orderItems.push({
        product: product._id,
        name: product.name,
        size: product.size,
        quantity,
        unitPrice,
        lineTotal
      });
    }

    const deliveryFee = commerce.delivery.fee;
    const total = subtotal + deliveryFee;
    const { date, random } = nextSequence();
    const orderNumber = `MYC-${date}-${random}`;
    const invoiceNumber = `FACT-${orderNumber.slice(4)}`;

    const decrementedItems = [];
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, quantite: { $gte: item.quantity }, inStock: true },
        { $inc: { quantite: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        for (const previous of decrementedItems) {
          await Product.findByIdAndUpdate(previous.product, { $inc: { quantite: previous.quantity } });
        }
        return res.status(409).json({ message: `Stock insuffisant pour ${item.name}` });
      }
      decrementedItems.push(item);
    }

    let order;
    try {
      order = await Order.create({
      orderNumber,
      idempotencyKey,
      user: req.user.id,
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      currency: 'DZD',
      deliveryAddress,
      delivery: {
        method: commerce.delivery.method,
        delay: commerce.delivery.delay,
        fee: deliveryFee
      },
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'livraison'
          ? 'en_attente'
          : 'en_attente_paiement_externe'
      },
      status: 'confirmee',
      terms: {
        version: commerce.termsVersion,
        acceptedAt: new Date()
      },
      invoiceNumber
      });
    } catch (createError) {
      for (const item of decrementedItems) {
        await Product.findByIdAndUpdate(item.product, { $inc: { quantite: item.quantity } });
      }
      throw createError;
    }
    await CartItem.deleteMany({ userId: String(req.user.id) });

    res.status(201).json(order);
  } catch (error) {
    if (error?.code === 11000) {
      const existing = await Order.findOne({ idempotencyKey: req.body.idempotencyKey });
      if (existing) return res.status(200).json(existing);
    }
    res.status(500).json({ message: 'Erreur lors de la création de la commande', error: error.message });
  }
});

router.get('/mine', authenticate, async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate('user', 'username email adresse')
    .sort({ createdAt: -1 });
  res.json(orders);
});

router.get('/admin/all', authenticate, requireAdmin, async (req, res) => {
  const orders = await Order.find().populate('user', 'username email adresse').sort({ createdAt: -1 });
  res.json(orders);
});

router.get('/:id', authenticate, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Commande introuvable' });
  if (String(order.user) !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès réservé au titulaire de la commande' });
  }
  res.json(order);
});

router.post('/:id/cancel', authenticate, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Commande introuvable' });
  if (String(order.user) !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès réservé au titulaire de la commande' });
  }
  if (!canCancelOrder(order.status)) {
    return res.status(409).json({ message: 'La commande ne peut plus être annulée après expédition' });
  }

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { quantite: item.quantity } });
  }
  order.status = 'annulee';
  order.cancelledAt = new Date();
  await order.save();
  res.json(order);
});

router.post('/:id/return-request', authenticate, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Commande introuvable' });
  if (String(order.user) !== req.user.id) {
    return res.status(403).json({ message: 'Accès réservé au titulaire de la commande' });
  }
  if (!canRequestReturn(order, new Date(), commerce.returnWindowWeekdays)) {
    return res.status(409).json({ message: 'Une demande de retour nécessite une commande livrée depuis moins de 4 jours ouvrables' });
  }

  const { reason, description, requestedSolution } = req.body;
  if (!['retard_livraison', 'produit_non_conforme', 'produit_defectueux', 'autre'].includes(reason)) {
    return res.status(400).json({ message: 'Motif de retour invalide' });
  }
  if (!['nouvelle_livraison', 'reparation', 'echange', 'annulation_remboursement'].includes(requestedSolution)) {
    return res.status(400).json({ message: 'Solution demandée invalide' });
  }

  const existing = await ReturnRequest.findOne({ order: order._id });
  if (existing) return res.status(409).json({ message: 'Une demande de retour existe déjà' });

  const returnRequest = await ReturnRequest.create({
    order: order._id,
    user: req.user.id,
    reason,
    description,
    requestedSolution
  });
  order.status = 'retour_demande';
  order.returnRequestedAt = new Date();
  await order.save();
  res.status(201).json({ order, returnRequest });
});

router.patch('/:id/status', authenticate, requireAdmin, async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Statut invalide' });
  }
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Commande introuvable' });

  if (status === 'annulee' && order.status !== 'annulee') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { quantite: item.quantity } });
    }
  }
  order.status = status;
  if (status === 'expediee') order.shippedAt = new Date();
  if (status === 'livree') order.deliveredAt = new Date();
  if (status === 'annulee') order.cancelledAt = new Date();
  if (status === 'retour_recu') {
    order.returnReceivedAt = new Date();
    await ReturnRequest.findOneAndUpdate(
      { order: order._id },
      { status: 'recu', receivedAt: order.returnReceivedAt }
    );
  }
  if (status === 'remboursee') {
    order.refundedAt = new Date();
    order.payment.status = 'remboursee';
    await ReturnRequest.findOneAndUpdate(
      { order: order._id },
      { status: 'rembourse', refundedAt: order.refundedAt }
    );
  }

  await order.save();
  res.json(order);
});

module.exports = router;
