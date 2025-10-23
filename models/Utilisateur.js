const { DataTypes } = require('sequelize');
const db = require('../config/database');
const bcrypt = require('bcryptjs');

const Utilisateur = db.define('Utilisateur', {
  IDUser: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  NomUser: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  MotDePasse: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  Role: {
    type: DataTypes.STRING(50)
  }
}, {
  tableName: 'Utilisateurs',
  timestamps: false,
  hooks: {
    beforeCreate: async (user) => {
      const salt = await bcrypt.genSalt(10);
      user.MotDePasse = await bcrypt.hash(user.MotDePasse, salt);
    }
  }
});

Utilisateur.prototype.validPassword = async function(password) {
  return await bcrypt.compare(password, this.MotDePasse);
};

module.exports = Utilisateur;