const express = require('express');
const router = express.Router();
const approController = require('../controllers/approController');

router.get('/', approController.lister);
router.get('/ajouter', approController.formAjouter);
router.post('/ajouter', approController.ajouter);
router.get('/modifier/:id', approController.formModifier);
router.post('/modifier/:id', approController.modifier);
router.post('/supprimer/:id', approController.supprimer);


module.exports = router;
