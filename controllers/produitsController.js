const Produit = require('../models/produitsModel');

exports.liste = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 5;
  const offset = (page - 1) * limit;

  Produit.countProduits((err, total) => {
    if (err) throw err;
    const totalPages = Math.ceil(total / limit);

    Produit.getAllProduits(limit, offset, (err, rows) => {
      if (err) throw err;
      res.render('produits/index', {
        produits: rows,
        page,
        totalPages
      });
    });
  });
};

exports.formAjouter = (req, res) => {
  res.render('produits/ajouter');
};

exports.ajouter = (req, res) => {
  const data = req.body;
  if (req.file) data.Image = req.file.filename;
  Produit.ajouterProduit(data, (err) => {
    if (err) throw err;
    res.redirect('/produits');
  });
};

exports.formModifier = (req, res) => {
  const id = req.params.id;
  Produit.getProduitById(id, (err, rows) => {
    if (err) throw err;
    res.render('produits/modifier', { produit: rows[0] });
  });
};

exports.modifier = (req, res) => {
  const id = req.params.id;
  const data = req.body;
  if (req.file) data.Image = req.file.filename;
  Produit.modifierProduit(id, data, (err) => {
    if (err) throw err;
    res.redirect('/produits');
  });
};

exports.supprimer = (req, res) => {
  const id = req.params.id;
  Produit.supprimerProduit(id, (err) => {
    if (err) throw err;
    res.redirect('/produits');
  });
};

exports.details = (req, res) => {
  const id = req.params.id;
  Produit.getProduitById(id, (err, rows) => {
    if (err) throw err;
    if (!rows || rows.length === 0) {
      return res.status(404).send('Produit introuvable');
    }
    res.render('produits/details', { produit: rows[0] });
  });
};
