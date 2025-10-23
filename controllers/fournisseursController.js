const fournisseursModel = require('../models/fournisseursModel');

exports.listeFournisseurs = (req, res) => {
  fournisseursModel.getAll((err, fournisseurs) => {
    if (err) {
      console.error(err);
      req.flash('error_msg', 'Erreur lors de la récupération des fournisseurs');
      return res.redirect('/dashboard');
    }

    // Formater les dates pour l'affichage
    const fournisseursFormates = fournisseurs.map(f => ({
      ...f,
      DateCreationFormatee: f.DateCreation ? new Date(f.DateCreation).toLocaleDateString('fr-FR') : '-',
      DateModificationFormatee: f.DateModification ? new Date(f.DateModification).toLocaleDateString('fr-FR') : '-'
    }));

    res.render('fournisseurs/index', { 
      fournisseurs: fournisseursFormates,
      fournisseurAModifier: null,
      success_msg: req.flash('success_msg'),
      error_msg: req.flash('error_msg')
    });
  });
};

exports.afficherFormulaireModification = (req, res) => {
  const id = req.params.id;
  
  fournisseursModel.getById(id, (err, fournisseur) => {
    if (err) {
      console.error(err);
      req.flash('error_msg', 'Erreur lors de la récupération du fournisseur');
      return res.redirect('/fournisseurs');
    }
    
    if (!fournisseur) {
      req.flash('error_msg', 'Fournisseur non trouvé');
      return res.redirect('/fournisseurs');
    }
    
    // Récupérer tous les fournisseurs pour afficher la liste
    fournisseursModel.getAll((err, fournisseurs) => {
      if (err) {
        console.error(err);
        req.flash('error_msg', 'Erreur lors de la récupération des fournisseurs');
        return res.redirect('/fournisseurs');
      }
      
      const fournisseursFormates = fournisseurs.map(f => ({
        ...f,
        DateCreationFormatee: f.DateCreation ? new Date(f.DateCreation).toLocaleDateString('fr-FR') : '-',
        DateModificationFormatee: f.DateModification ? new Date(f.DateModification).toLocaleDateString('fr-FR') : '-'
      }));
      
      res.render('fournisseurs/index', { 
        fournisseurs: fournisseursFormates,
        fournisseurAModifier: fournisseur,
        success_msg: req.flash('success_msg'),
        error_msg: req.flash('error_msg')
      });
    });
  });
};

exports.ajouterFournisseur = (req, res) => {
  const data = req.body;
  
  // Validation simple
  if (!data.NomFourns || data.NomFourns.trim() === '') {
    req.flash('error_msg', 'Le nom du fournisseur est obligatoire');
    return res.redirect('/fournisseurs');
  }
  
  fournisseursModel.insert(data, (err, result) => {
    if (err) {
      console.error(err);
      req.flash('error_msg', 'Erreur lors de l\'ajout du fournisseur');
      return res.redirect('/fournisseurs');
    }
    req.flash('success_msg', 'Fournisseur ajouté avec succès');
    res.redirect('/fournisseurs');
  });
};

exports.supprimerFournisseur = (req, res) => {
  const id = req.params.id;
  fournisseursModel.delete(id, (err, result) => {
    if (err) {
      console.error(err);
      req.flash('error_msg', 'Erreur lors de la suppression du fournisseur');
      return res.redirect('/fournisseurs');
    }
    if (result.affectedRows === 0) {
      req.flash('error_msg', 'Fournisseur non trouvé');
      return res.redirect('/fournisseurs');
    }
    req.flash('success_msg', 'Fournisseur supprimé avec succès');
    res.redirect('/fournisseurs');
  });
};

exports.modifierFournisseur = (req, res) => {
  const id = req.params.id;
  const data = req.body;
  
  console.log('Données reçues pour modification:', { id, data });
  
  // Validation simple
  if (!data.NomFourns || data.NomFourns.trim() === '') {
    req.flash('error_msg', 'Le nom du fournisseur est obligatoire');
    return res.redirect('/fournisseurs/modifier/' + id);
  }
  
  fournisseursModel.update(id, data, (err, result) => {
    if (err) {
      console.error('Erreur lors de la modification:', err);
      req.flash('error_msg', 'Erreur lors de la modification du fournisseur');
      return res.redirect('/fournisseurs/modifier/' + id);
    }
    if (result.affectedRows === 0) {
      req.flash('error_msg', 'Fournisseur non trouvé');
      return res.redirect('/fournisseurs');
    }
    req.flash('success_msg', 'Fournisseur modifié avec succès');
    res.redirect('/fournisseurs');
  });
};