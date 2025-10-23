const db = require('../config/db');

exports.lister = (req, res) => {
  db.query(`
    SELECT Ventes.IDVente, Clients.NomClient, Ventes.DateVente, Ventes.MontantTotal
    FROM Ventes
    JOIN Clients ON Ventes.IDClient = Clients.IDClient
    ORDER BY Ventes.IDVente DESC
  `, (err, ventes) => {
    if (err) {
      console.error("Erreur lors de la récupération des ventes:", err);
      return res.status(500).render('erreur', { message: "Erreur serveur" });
    }
    res.render('ventes/index', { ventes });
  });
};

exports.formAjouter = (req, res) => {
  db.query('SELECT * FROM Clients', (err, clients) => {
    if (err) {
      console.error("Erreur clients:", err);
      return res.status(500).render('erreur', { message: "Erreur serveur" });
    }
    
    // Suppression de la colonne Image
    db.query('SELECT IDProd, NomProd, Prix_kg, Quantite_kg, Categorie FROM Produits', (err, produits) => {
      if (err) {
        console.error("Erreur produits:", err);
        return res.status(500).render('erreur', { message: "Erreur serveur" });
      }
      res.render('ventes/ajouter', { clients, produits });
    });
  });
};

exports.ajouter = async (req, res) => {
  const session = req.session;
  
  try {
    const { IDClient, produits, quantites } = req.body;
    const DateVente = new Date();

    if (!produits || !Array.isArray(produits) || produits.length === 0) {
      session.error = "Veuillez sélectionner au moins un produit";
      return res.redirect('/ventes/ajouter');
    }

    let MontantTotal = 0;
    const details = [];

    for (let i = 0; i < produits.length; i++) {
      const IDProd = produits[i];
      const quantite = parseFloat(quantites[i]);

      const [produit] = await new Promise((resolve, reject) => {
        db.query('SELECT Prix_kg, Quantite_kg FROM Produits WHERE IDProd = ?', [IDProd], (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });

      if (!produit) {
        session.error = `Produit ID ${IDProd} introuvable`;
        return res.redirect('/ventes/ajouter');
      }

      if (quantite > produit.Quantite_kg) {
        session.error = `Stock insuffisant pour le produit ID ${IDProd}`;
        return res.redirect('/ventes/ajouter');
      }

      let sousTotal = quantite * produit.Prix_kg;
      if (quantite > 5) sousTotal *= 0.8; // réduction 20%
      MontantTotal += sousTotal;

      details.push({ 
        IDProd, 
        QuantiteVendue: quantite, 
        PrixUnitaire: produit.Prix_kg,
        Reduction: quantite > 5 ? 20 : 0
      });
    }

    db.beginTransaction(async (err) => {
      if (err) throw err;

      try {
        const [result] = await new Promise((resolve, reject) => {
          db.query(
            'INSERT INTO Ventes (IDClient, DateVente, MontantTotal) VALUES (?, ?, ?)', 
            [IDClient, DateVente, MontantTotal], 
            (err, result) => err ? reject(err) : resolve([result])
          );
        });

        const IDVente = result.insertId;

        for (const detail of details) {
          await new Promise((resolve, reject) => {
            db.query(
              'INSERT INTO Details_Ventes (IDVente, IDProd, QuantiteVendue, PrixUnitaire, Reduction) VALUES (?, ?, ?, ?, ?)',
              [IDVente, detail.IDProd, detail.QuantiteVendue, detail.PrixUnitaire, detail.Reduction],
              (err) => err ? reject(err) : resolve()
            );
          });

          await new Promise((resolve, reject) => {
            db.query(
              'UPDATE Produits SET Quantite_kg = Quantite_kg - ? WHERE IDProd = ?',
              [detail.QuantiteVendue, detail.IDProd],
              (err) => err ? reject(err) : resolve()
            );
          });
        }

        db.commit((err) => {
          if (err) return db.rollback(() => { throw err; });
          session.success = "Vente enregistrée avec succès!";
          res.redirect('/ventes');
        });
      } catch (error) {
        db.rollback(() => {
          console.error("Erreur transaction:", error);
          session.error = "Erreur lors de l'enregistrement de la vente";
          res.redirect('/ventes/ajouter');
        });
      }
    });

  } catch (error) {
    console.error("Erreur globale:", error);
    session.error = "Une erreur est survenue";
    res.redirect('/ventes/ajouter');
  }
};

exports.details = (req, res) => {
  const IDVente = req.params.id;

  db.query(`
    SELECT v.*, c.NomClient
    FROM Ventes v
    JOIN Clients c ON v.IDClient = c.IDClient
    WHERE v.IDVente = ?
  `, [IDVente], (err, ventes) => {
    if (err) {
      console.error("Erreur vente:", err);
      return res.status(500).render('erreur', { message: "Erreur serveur" });
    }

    if (ventes.length === 0) {
      return res.status(404).render('erreur', { message: "Vente non trouvée" });
    }

    const vente = ventes[0];

    db.query(`
      SELECT dv.*, p.NomProd, p.Prix_kg, p.Categorie
      FROM Details_Ventes dv
      JOIN Produits p ON dv.IDProd = p.IDProd
      WHERE dv.IDVente = ?
    `, [IDVente], (err, details) => {
      if (err) {
        console.error("Erreur détails:", err);
        return res.status(500).render('erreur', { message: "Erreur serveur" });
      }

      details.forEach(d => {
        d.PrixUnitaire = parseFloat(d.PrixUnitaire);
        d.QuantiteVendue = parseFloat(d.QuantiteVendue);
        d.Total = d.QuantiteVendue * d.PrixUnitaire;
        if (d.Reduction > 0) d.Total *= (1 - d.Reduction/100);
      });

      res.render('ventes/details', { 
        vente, 
        details,
        helpers: {
          formatDate: (date) => new Date(date).toLocaleDateString('fr-FR'),
          formatMoney: (amount) => parseFloat(amount).toFixed(2)
        }
      });
    });
  });
};
