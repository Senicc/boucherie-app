const db = require('../config/db');

exports.getAll = (callback) => {
  db.query('SELECT * FROM Fournisseurs ORDER BY NomFourns ASC', callback);
};

exports.getById = (id, callback) => {
  db.query('SELECT * FROM Fournisseurs WHERE IDFourns = ?', [id], (err, results) => {
    if (err) return callback(err);
    callback(null, results[0]);
  });
};

exports.insert = (data, callback) => {
  const { NomFourns, TelFourns, AdrsFourns, EmailFourns, TypeFourn } = data;
  db.query(
    `INSERT INTO Fournisseurs 
     (NomFourns, TelFourns, AdrsFourns, EmailFourns, TypeFourn, DateCreation) 
     VALUES (?, ?, ?, ?, ?, NOW())`,
    [NomFourns, TelFourns || null, AdrsFourns || null, EmailFourns || null, TypeFourn || null],
    callback
  );
};

exports.delete = (id, callback) => {
  db.query('DELETE FROM Fournisseurs WHERE IDFourns = ?', [id], callback);
};

exports.update = (id, data, callback) => {
  const { NomFourns, TelFourns, AdrsFourns, EmailFourns, TypeFourn } = data;
  db.query(
    `UPDATE Fournisseurs SET 
      NomFourns = ?, TelFourns = ?, AdrsFourns = ?, EmailFourns = ?, TypeFourn = ?,
      DateModification = NOW()
     WHERE IDFourns = ?`,
    [NomFourns, TelFourns || null, AdrsFourns || null, EmailFourns || null, TypeFourn || null, id],
    callback
  );
};