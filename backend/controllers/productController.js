const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

// @desc    Obtenir tous les produits
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// @desc    Ajouter un produit
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, size, category, gender, quantite, currency } = req.body;
    if (currency && currency !== 'DZD') {
      return res.status(400).json({ message: 'Les prix doivent être indiqués en dinars algériens (DZD)' });
    }
    if (currency && currency !== 'DZD') {
      return res.status(400).json({ message: 'Les prix doivent être indiqués en dinars algériens (DZD)' });
    }
    const uploadedImages = (req.files || []).map((file) => file.filename);

    if (uploadedImages.length === 0) {
      return res.status(400).json({ message: 'Veuillez ajouter au moins une image' });
    }

    const imageUrl = uploadedImages[0];

    const product = new Product({
      name,
      description,
      price,
      size,
      category,     // type de produit : T-shirt, Chaussures...
      gender,       // Homme ou Femme
      currency: 'DZD',
      imageUrl,
      images: uploadedImages,
      quantite
    });

    const saved = await product.save();
    res.status(201).json(saved);
  } catch (error) {
    console.error('Erreur backend :', error.message);
    res.status(400).json({ message: 'Erreur création produit', error: error.message });
  }
};

// @desc    Modifier un produit avec ou sans nouvelle image
exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, size, category, gender, quantite, currency } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Produit non trouvé" });

    let updatedData = {
      name,
      description,
      price,
      size,
      category,
      gender,
      currency: 'DZD',
      quantite,
    };

    const uploadedImages = (req.files || []).map((file) => file.filename);

    if (uploadedImages.length > 0) {
      const oldImages = product.images?.length
        ? product.images
        : (product.imageUrl ? [product.imageUrl] : []);

      oldImages.forEach((imageName) => {
        const oldImagePath = path.join(__dirname, '../uploads', imageName);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      });

      updatedData.imageUrl = uploadedImages[0];
      updatedData.images = uploadedImages;
    }

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updatedData, { new: true });

    res.json(updatedProduct);
  } catch (error) {
    console.error("Erreur mise à jour :", error.message);
    res.status(400).json({ message: 'Erreur mise à jour', error: error.message });
  }
};

// @desc    Supprimer un produit
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Produit non trouvé' });

    const images = product.images?.length
      ? product.images
      : (product.imageUrl ? [product.imageUrl] : []);

    images.forEach((imageName) => {
      const imagePath = path.join(__dirname, '../uploads', imageName);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    });

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Produit supprimé' });
  } catch (error) {
    res.status(400).json({ message: 'Erreur suppression', error: error.message });
  }
};
