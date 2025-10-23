// config/db.js
const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // remplace si t'as un mot de passe
  database: 'boucherie_db' // remplace par le nom réel
});

db.connect((err) => {
  if (err) throw err;
  console.log('📡 Connecté à MySQL');
});

module.exports = db;
