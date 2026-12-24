const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Category = require('../models/Category');

let connectionPromise = null;

const seedCategories = async () => {
  const defaults = ['T-shirt', 'Chaussures', 'Veste', 'Pantalon', 'Accessoire'];

  await Promise.all(
    defaults.map((name) =>
      Category.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true })
    )
  );
};

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return;

  const normalizedEmail = email.trim().toLowerCase();
  const existingAdmin = await User.findOne({ email: normalizedEmail });

  if (existingAdmin) {
    const passwordMatches = await bcrypt.compare(password, existingAdmin.password);
    existingAdmin.role = 'admin';
    if (!passwordMatches) {
      existingAdmin.password = await bcrypt.hash(password, 10);
    }
    await existingAdmin.save();
    console.log('✅ Administrateur synchronisé');
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await User.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $setOnInsert: {
          username: 'Admin',
          datenaissance: new Date('2000-01-01'),
          email: normalizedEmail,
          password: hashedPassword,
          role: 'admin',
          adresse: {
            rue: 'Non renseignee',
            numero: '0',
            ville: 'Non renseignee',
            codePostal: '00000',
            pays: 'Non renseignee'
          }
        },
        $set: { role: 'admin' }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
  }

  console.log('✅ Administrateur créé');
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise) return connectionPromise;

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI n\'est pas defini');
  }

  connectionPromise = mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000
  }).then(() => mongoose.connection);

  try {
    await connectionPromise;
    console.log('✅ Connexion MongoDB réussie');
    await seedCategories();
    await seedAdmin();
  } catch (error) {
    connectionPromise = null;
    console.error('❌ Erreur connexion MongoDB :', error.message);
    throw error;
  }

  return mongoose.connection;
};

module.exports = connectDB;
