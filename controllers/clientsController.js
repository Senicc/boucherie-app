const clientsModel = require('../models/clientsModel');

exports.listeClients = (req, res) => {
  clientsModel.getAll((err, clients) => {
    if (err) throw err;
    res.render('clients', { clients });
  });
};

exports.ajouterClient = (req, res) => {
  const data = req.body;
  clientsModel.insert(data, (err) => {
    if (err) throw err;
    res.redirect('/clients');
  });
};
exports.modifierClient = (req, res) => {
  const id = req.params.id;
  const data = req.body;

  clientsModel.update(id, data, (err) => {
    if (err) throw err;
    res.redirect('/clients');
  });
};

exports.supprimerClient = (req, res) => {
  const id = req.params.id;

  clientsModel.delete(id, (err) => {
    if (err) throw err;
    res.redirect('/clients');
  });
};
