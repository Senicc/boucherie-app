const express = require('express');
const router = express.Router();
const clientsController = require('../controllers/clientsController');

router.get('/', clientsController.listeClients);
router.post('/ajouter', clientsController.ajouterClient);
router.post('/modifier/:id', clientsController.modifierClient);
router.post('/supprimer/:id', clientsController.supprimerClient);


module.exports = router;
