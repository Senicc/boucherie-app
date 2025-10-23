const db = require('../config/db');

exports.getAll = (callback) => {
  db.query('SELECT * FROM Clients', callback);
};

exports.insert = (data, callback) => {
  const { NomClient, TelClient, AdresseClient } = data;
  db.query(
    `INSERT INTO Clients (NomClient, TelClient, AdresseClient) VALUES (?, ?, ?)`,
    [NomClient, TelClient, AdresseClient],
    callback
  );
};
exports.update = (id, data, callback) => {
  const { NomClient, TelClient, AdresseClient } = data;
  db.query(
    `UPDATE Clients SET NomClient = ?, TelClient = ?, AdresseClient = ? WHERE IDClient = ?`,
    [NomClient, TelClient, AdresseClient, id],
    callback
  );
};

exports.delete = (id, callback) => {
  db.query('DELETE FROM Clients WHERE IDClient = ?', [id], callback);
};
