const db = require('../config/db');

exports.getAllProduits = (limit, offset, callback) => {
  db.query('SELECT * FROM produits LIMIT ? OFFSET ?', [limit, offset], callback);
};

exports.countProduits = (callback) => {
  db.query('SELECT COUNT(*) AS total FROM produits', (err, result) => {
    if (err) return callback(err);
    callback(null, result[0].total);
  });
};

exports.getProduitById = (id, callback) => {
  db.query('SELECT * FROM produits WHERE IDProd = ?', [id], callback);
};

exports.ajouterProduit = (data, callback) => {
  db.query('INSERT INTO produits SET ?', [data], callback);
};

exports.modifierProduit = (id, data, callback) => {
  db.query('UPDATE produits SET ? WHERE IDProd = ?', [data, id], callback);
};

exports.supprimerProduit = (id, callback) => {
  db.query('DELETE FROM produits WHERE IDProd = ?', [id], callback);
};
