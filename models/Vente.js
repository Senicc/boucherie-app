const { DataTypes } = require('sequelize');
const db = require('../config/database');

const Vente = db.define('Vente', {
  IDVente: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  IDClient: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Clients',
      key: 'IDClient'
    }
  },
  DateVente: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  MontantTotal: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
    get() {
      return parseFloat(this.getDataValue('MontantTotal')) || 0;
    }
  }
}, {
  tableName: 'Ventes',
  timestamps: false,
  hooks: {
    afterFind: (result) => {
      if (!result) return;
      
      if (Array.isArray(result)) {
        result.forEach(vente => {
          if (vente.MontantTotal) {
            vente.MontantTotal = parseFloat(vente.MontantTotal);
          }
        });
      } else if (result.MontantTotal) {
        result.MontantTotal = parseFloat(result.MontantTotal);
      }
    }
  }
});

module.exports = Vente;