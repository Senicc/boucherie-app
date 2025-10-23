const express = require('express');
const router = express.Router();
const employeController = require('../controllers/employeController');

router.get('/', employeController.lister);
router.get('/ajouter', employeController.formAjouter);
router.post('/ajouter', employeController.ajouter);
router.get('/', employeController.lister);
router.get('/ajouter', employeController.formAjouter);
router.post('/ajouter', employeController.ajouter);

// ✨ Nouveau pour Modifier & Supprimer
router.get('/modifier/:id', employeController.formModifier);
router.post('/modifier/:id', employeController.modifier);
router.get('/supprimer/:id', employeController.supprimer);


module.exports = router;
