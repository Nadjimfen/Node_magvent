// controllers/cartLogController.js
const CartLog = require('../models/CartLog');

exports.getAllLogs = async (req, res) => {
  try {
    const logs = await CartLog.find()
      .populate("userId", "username email adresse")  // Ajoute les champs que tu veux
      .populate("productId", "name price");  // idem ici
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
};
