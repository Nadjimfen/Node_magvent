// routes/cartlog.js
const express = require('express');
const router = express.Router();
const CartLog = require('../models/CartLog');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.post('/', async (req, res) => {
  console.log("🧾 Reçu :", req.body); // ← AJOUTE CETTE LIGNE
  try {
    const { userId, productId, quantity } = req.body;
    const log = new CartLog({ user: userId, product: productId, quantity });
    await log.save();
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ message: 'Erreur création log panier', error: err.message });
  }
});


router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const logs = await CartLog.find()
      .populate('user', 'username email adresse')
      .populate('product', 'name price currency');
      console.log("✅ Logs envoyés :", logs); // ← Ajoute ceci pour voir les données

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Erreur récupération logs', error: err.message });
  }
});

// Supprimer un log
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
 

  try {
    const deletedLog = await CartLog.findByIdAndDelete(req.params.id);
    if (!deletedLog) {
      return res.status(404).json({ message: "Log introuvable" });
    }
    res.status(200).json({ message: "Log supprimé avec succès" });
  } catch (err) {
    console.error("Erreur suppression log:", err);
    res.status(500).json({ error: "Erreur serveur" });
  } 
});



module.exports = router;
