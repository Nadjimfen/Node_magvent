const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const multer = require('multer');
const path = require('path');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

// Configuration Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix);
  }
});

const upload = multer({ storage: storage });

// Route POST avec upload image
router.post('/', authenticate, requireAdmin, upload.array('images', 10), productController.createProduct);

// Autres routes
router.get('/', productController.getAllProducts);
router.put('/:id', authenticate, requireAdmin, upload.array('images', 10), productController.updateProduct);

router.delete('/:id', authenticate, requireAdmin, productController.deleteProduct);

module.exports = router;
