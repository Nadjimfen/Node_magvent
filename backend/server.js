const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const contactRoute = require('./routes/contact');
require('dotenv').config();

// Initialisation
const app = express();
const PORT = process.env.PORT || 5000;

// 🧩 Middleware global
app.use(cors());
app.use(express.json()); // ✅ IMPORTANT : AVANT les routes
app.use(express.urlencoded({ extended: true }));
app.use('/api/contact', contactRoute);

// 📦 Connexion à la base de données
const connectDB = require('./config/db');
connectDB();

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



// 🚀 Lancer le serveur
app.listen(PORT, () => {
  console.log(`Serveur en écoute sur http://localhost:${PORT}`);
});
