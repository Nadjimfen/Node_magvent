const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const hashResetToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const createMailTransport = () => {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      } : undefined
    });
  }

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  return null;
};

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

    router.post('/forgot-password', async (req, res) => {
      const email = req.body.email?.trim().toLowerCase();
      if (!email) {
        return res.status(400).json({ message: 'Veuillez saisir votre adresse e-mail' });
      }

      try {
        const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpires');
        if (user) {
          const resetToken = crypto.randomBytes(32).toString('hex');
          user.passwordResetTokenHash = hashResetToken(resetToken);
          user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
          await user.save();

          const transporter = createMailTransport();
          if (transporter) {
            const frontUrl = (process.env.FRONT_URL || 'http://localhost:5173').replace(/\/$/, '');
            const resetUrl = `${frontUrl}/reset-password/${resetToken}`;
            await transporter.sendMail({
              from: process.env.SMTP_FROM || process.env.SMTP_USER,
              to: user.email,
              subject: 'Réinitialisation de votre mot de passe MyChop',
              text: `Vous avez demandé la réinitialisation de votre mot de passe. Utilisez ce lien pendant 30 minutes : ${resetUrl}`,
              html: `
                <div style="font-family:Arial,sans-serif;color:#0f172a">
                  <h2>Réinitialisation du mot de passe</h2>
                  <p>Vous avez demandé la réinitialisation de votre mot de passe MyChop.</p>
                  <p><a href="${resetUrl}" style="display:inline-block;padding:12px 18px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px">Créer un nouveau mot de passe</a></p>
                  <p>Ce lien expire dans 30 minutes.</p>
                  <p>Si vous n’avez pas effectué cette demande, ignorez cet e-mail.</p>
                </div>
              `
            });
          }
        }
      } catch (error) {
        console.error('Erreur demande réinitialisation:', error.message);
      }

      return res.status(200).json({
        message: 'Si un compte utilise cette adresse, un e-mail de réinitialisation a été envoyé'
      });
    });

    router.post('/reset-password', async (req, res) => {
      const { token, password } = req.body;

      if (!token || typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères' });
      }

      try {
        const tokenHash = hashResetToken(token);
        const user = await User.findOne({
          passwordResetTokenHash: tokenHash,
          passwordResetExpires: { $gt: new Date() }
        }).select('+passwordResetTokenHash +passwordResetExpires');

        if (!user) {
          return res.status(400).json({ message: 'Lien invalide ou expiré' });
        }

        user.password = password;
        user.passwordResetTokenHash = null;
        user.passwordResetExpires = null;
        await user.save();

        res.json({ message: 'Mot de passe réinitialisé avec succès' });
      } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la réinitialisation', error: error.message });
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
