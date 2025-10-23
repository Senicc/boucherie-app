const express = require('express');
const router = express.Router();
const produitsController = require('../controllers/produitsController');
const multer = require('multer');
const path = require('path');

// ✅ Configuration de l'upload avec multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage });

// ✅ Routes CRUD Produits
router.get('/', produitsController.liste);
router.get('/ajouter', produitsController.formAjouter);
router.post('/ajouter', upload.single('Image'), produitsController.ajouter);
router.get('/modifier/:id', produitsController.formModifier);
router.post('/modifier/:id', upload.single('Image'), produitsController.modifier);
router.get('/supprimer/:id', produitsController.supprimer);
router.get('/:id', produitsController.details); // Détail d’un produit

module.exports = router;
