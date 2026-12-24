const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

// 📌 Register
router.post('/register', async (req, res) => {
  const {
    username,
    datenaissance,
    email,
    password,
    adresse
  } = req.body;

  // Vérification basique des champs
  if (!username || !datenaissance || !email || !password || !adresse) {
    return res.status(400).json({ message: 'Veuillez remplir tous les champs requis' });
  }

  try {
    const user = new User({
      username,
      datenaissance,
      email,
      password,
      adresse: {
        rue: adresse.rue,
        numero: adresse.numero,
        ville: adresse.ville,
        codePostal: adresse.codePostal,
        pays: adresse.pays
      }
    });

    await user.save();
    res.status(201).json({ message: 'Utilisateur créé avec succès' });
  } catch (err) {
    console.error('Erreur inscription :', err.message);
    res.status(400).json({ error: err.message });
  }
});

// 📌 Login

// 📌 Login
router.post('/login', async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  try {
    const user = await User.findOne({ email });

    if (!user) return res.status(400).json({ message: 'Utilisateur non trouvé' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Mot de passe incorrect' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'SECRET_KEY',
      { expiresIn: '1d' }
    );

    // ✅ Inclure l’adresse ici !
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        adresse: user.adresse // ← ajoute cette ligne !
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📌 Get all users (admin uniquement)
router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await User.find({}, '-password');
    res.json(users);
  } catch (err) {
    console.error("Erreur lors de la récupération des utilisateurs :", err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});
// GET /api/auth/users/:id
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
});

// 📌 Delete user by IDa
router.delete('/users/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Utilisateur supprimé' });
  } catch (err) {
    res.status(500).json({ message: 'Erreur suppression utilisateur' });
  }
});

module.exports = router;
