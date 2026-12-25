const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const contactRoute = require('./routes/contact');
require('dotenv').config();

// Initialisation
const app = express();
const PORT = process.env.PORT || 5000;
const connectDB = require('./config/db');

// 🧩 Middleware global
const frontUrl = process.env.FRONT_URL || 'http://localhost:5173';
app.use(cors({
  origin: frontUrl,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json()); // ✅ IMPORTANT : AVANT les routes
app.use(express.urlencoded({ extended: true }));
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({
      message: 'Impossible de se connecter a MongoDB',
      error: error.message
    });
  }
});
app.use('/api/contact', contactRoute);

// 📂 Fichiers statiques
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 🔗 Déclaration des routes
const productRoutes = require('./routes/products');
app.use('/api/products', productRoutes);

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
// server.js
const cartRoutes = require('./routes/cart');
app.use('/api/cart', cartRoutes);

const categoryRoutes = require('./routes/categories');
app.use('/api/categories', categoryRoutes);


// ✅ Route de test
app.get('/', (req, res) => {
  res.send('API MagVet fonctionne ✅');
});
//////
const cartLogRoute = require('./routes/cartlogs');
app.use('/api/cartlogs', cartLogRoute);

const orderRoutes = require('./routes/orders');
app.use('/api/orders', orderRoutes);



// 🚀 Lancer le serveur en local
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Serveur en écoute sur http://localhost:${PORT}`);
  });
}

module.exports = app;
