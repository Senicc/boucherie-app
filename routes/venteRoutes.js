const express = require('express');
const router = express.Router();
const venteController = require('../controllers/venteController');

router.get('/', venteController.lister);
router.get('/ajouter', venteController.formAjouter);
router.post('/ajouter', venteController.ajouter);
router.get('/:id', venteController.details);

module.exports = router;
