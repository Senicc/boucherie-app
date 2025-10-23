const express = require('express');
const router = express.Router();
const fournisseursController = require('../controllers/fournisseursController');

// Middleware pour vérifier l'authentification
const isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    req.flash('error_msg', 'Veuillez vous connecter pour accéder à cette page');
    res.redirect('/login');
  }
};

router.get('/', isAuthenticated, fournisseursController.listeFournisseurs);
router.get('/modifier/:id', isAuthenticated, fournisseursController.afficherFormulaireModification);
router.post('/ajouter', isAuthenticated, fournisseursController.ajouterFournisseur);
router.post('/supprimer/:id', isAuthenticated, fournisseursController.supprimerFournisseur);
router.post('/modifier/:id', isAuthenticated, fournisseursController.modifierFournisseur);

module.exports = router;