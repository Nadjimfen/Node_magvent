// routes/contact.js
const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

// Configurer le transporteur SMTP
const transporter = nodemailer.createTransport({
  service: 'gmail', // ou autre: yahoo, outlook, etc.
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Route POST pour envoyer l’email
router.post('/', async (req, res) => {
  const { nom, email, message } = req.body;

  try {
    await transporter.sendMail({
      from: email,
      to: process.env.SMTP_TO || process.env.SMTP_USER,
      subject: `Nouveau message de ${nom}`,
      text: message,
      html: `<p><strong>Nom:</strong> ${nom}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong><br>${message}</p>`,
    });

    res.status(200).json({ success: true, message: 'Message envoyé !' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Erreur envoi email.' });
  }
});

module.exports = router;
