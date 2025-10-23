const db = require('../config/db');

exports.lister = (req, res) => {
  db.query('SELECT * FROM Employes ORDER BY IDEmp DESC', (err, employes) => {
    if (err) throw err;
    res.render('employes/index', { employes });
  });
};

exports.formAjouter = (req, res) => {
  res.render('employes/ajouter');
};

exports.ajouter = (req, res) => {
  const { NomEmp, Poste, TelEmp, Salaire, DateEmbauche } = req.body;

  db.query('INSERT INTO Employes (NomEmp, Poste, TelEmp, Salaire, DateEmbauche) VALUES (?, ?, ?, ?, ?)',
    [NomEmp, Poste, TelEmp, Salaire, DateEmbauche], (err, result) => {
      if (err) throw err;
      res.redirect('/employes');
    });
};
// ...déjà existants

exports.formModifier = (req, res) => {
  const id = req.params.id;
  db.query('SELECT * FROM Employes WHERE IDEmp = ?', [id], (err, result) => {
    if (err) throw err;
    if (result.length === 0) return res.status(404).send('Employé introuvable');
    res.render('employes/modifier', { employe: result[0] });
  });
};

exports.modifier = (req, res) => {
  const id = req.params.id;
  const { NomEmp, Poste, TelEmp, Salaire, DateEmbauche } = req.body;
  db.query(
    'UPDATE Employes SET NomEmp = ?, Poste = ?, TelEmp = ?, Salaire = ?, DateEmbauche = ? WHERE IDEmp = ?',
    [NomEmp, Poste, TelEmp, Salaire, DateEmbauche, id],
    (err, result) => {
      if (err) throw err;
      res.redirect('/employes');
    }
  );
};

exports.supprimer = (req, res) => {
  const id = req.params.id;
  db.query('DELETE FROM Employes WHERE IDEmp = ?', [id], (err, result) => {
    if (err) throw err;
    res.redirect('/employes');
  });
};
