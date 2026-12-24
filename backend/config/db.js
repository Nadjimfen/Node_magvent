const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Category = require('../models/Category');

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

  const existingAdmin = await User.findOne({ email });

  if (existingAdmin) {
    const passwordMatches = await bcrypt.compare(password, existingAdmin.password);
    existingAdmin.role = 'admin';
    if (!passwordMatches) existingAdmin.password = password;
    await existingAdmin.save();
    console.log('✅ Administrateur synchronisé');
    return;
  }

  await User.create({
    username: 'Admin',
    datenaissance: new Date('2000-01-01'),
    email,
    password,
    role: 'admin',
    adresse: {
      rue: 'Non renseignee',
      numero: '0',
      ville: 'Non renseignee',
      codePostal: '00000',
      pays: 'Non renseignee'
    }
  });

  console.log('✅ Administrateur créé');
};

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('✅ Connexion MongoDB réussie');
    await seedCategories();
    await seedAdmin();
  } catch (error) {
    console.error('❌ Erreur connexion MongoDB :', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
