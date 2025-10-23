const db = require('../config/db');

// Lister tous les approvisionnements
exports.lister = (req, res) => {
  db.query(`
    SELECT a.IDApprov, p.NomProd, f.NomFourns, a.Quantite_kg, a.PrixUnitaire, a.DateApprov
    FROM Approvisionnements a
    JOIN Produits p ON a.IDProd = p.IDProd
    JOIN Fournisseurs f ON a.IDFourns = f.IDFourns
    ORDER BY a.DateApprov DESC, a.IDApprov DESC
  `, (err, approvisionnements) => {
    if (err) {
      console.error('Erreur lors de la récupération des approvisionnements:', err);
      return res.status(500).send('Erreur serveur');
    }
    res.render('approvisionnements/index', { approvisionnements });
  });
};

// Formulaire ajout approvisionnement
exports.formAjouter = (req, res) => {
  db.query('SELECT * FROM Produits ORDER BY NomProd', (err, produits) => {
    if (err) {
      console.error('Erreur lors de la récupération des produits:', err);
      return res.status(500).send('Erreur serveur');
    }
    
    db.query('SELECT * FROM Fournisseurs ORDER BY NomFourns', (err, fournisseurs) => {
      if (err) {
        console.error('Erreur lors de la récupération des fournisseurs:', err);
        return res.status(500).send('Erreur serveur');
      }
      res.render('approvisionnements/ajouter', { produits, fournisseurs });
    });
  });
};

// Ajouter un approvisionnement
exports.ajouter = (req, res) => {
  const { IDProd, IDFourns, QuantiteRecu, PrixUnitaire } = req.body;
  const DateApprov = new Date();

  // Validation des données
  if (!IDProd || !IDFourns || !QuantiteRecu || !PrixUnitaire) {
    return res.status(400).send('Tous les champs sont obligatoires');
  }

  const quantiteNum = parseFloat(QuantiteRecu);
  const prixNum = parseFloat(PrixUnitaire);

  if (quantiteNum <= 0 || prixNum <= 0) {
    return res.status(400).send('La quantité et le prix doivent être positifs');
  }

  // Démarrer une transaction pour assurer la cohérence
  db.beginTransaction((err) => {
    if (err) {
      console.error('Erreur de transaction:', err);
      return res.status(500).send('Erreur serveur');
    }

    // Insérer l'approvisionnement
    db.query(
      'INSERT INTO Approvisionnements (IDProd, IDFourns, Quantite_kg, PrixUnitaire, DateApprov) VALUES (?, ?, ?, ?, ?)',
      [IDProd, IDFourns, quantiteNum, prixNum, DateApprov],
      (err, result) => {
        if (err) {
          console.error('Erreur lors de l\'insertion:', err);
          return db.rollback(() => {
            res.status(500).send('Erreur lors de l\'ajout de l\'approvisionnement');
          });
        }

        // Mettre à jour le stock du produit
        db.query(
          'UPDATE Produits SET Quantite_kg = Quantite_kg + ? WHERE IDProd = ?',
          [quantiteNum, IDProd],
          (err2) => {
            if (err2) {
              console.error('Erreur lors de la mise à jour du stock:', err2);
              return db.rollback(() => {
                res.status(500).send('Erreur lors de la mise à jour du stock');
              });
            }

            // Confirmer la transaction
            db.commit((err3) => {
              if (err3) {
                console.error('Erreur lors du commit:', err3);
                return db.rollback(() => {
                  res.status(500).send('Erreur lors de la finalisation');
                });
              }
              
              console.log(`Approvisionnement ajouté: ${quantiteNum}kg du produit ${IDProd}`);
              res.redirect('/approvisionnements');
            });
          }
        );
      }
    );
  });
};

// Formulaire de modification
exports.formModifier = (req, res) => {
  const id = req.params.id;

  if (!id || isNaN(id)) {
    return res.status(400).send('ID invalide');
  }

  db.query('SELECT * FROM Approvisionnements WHERE IDApprov = ?', [id], (err, result) => {
    if (err) {
      console.error('Erreur lors de la récupération de l\'approvisionnement:', err);
      return res.status(500).send('Erreur serveur');
    }

    if (result.length === 0) {
      return res.status(404).send('Approvisionnement non trouvé');
    }

    const appro = result[0];

    db.query('SELECT * FROM Produits ORDER BY NomProd', (err, produits) => {
      if (err) {
        console.error('Erreur lors de la récupération des produits:', err);
        return res.status(500).send('Erreur serveur');
      }

      db.query('SELECT * FROM Fournisseurs ORDER BY NomFourns', (err, fournisseurs) => {
        if (err) {
          console.error('Erreur lors de la récupération des fournisseurs:', err);
          return res.status(500).send('Erreur serveur');
        }
        res.render('approvisionnements/modifier', { appro, produits, fournisseurs });
      });
    });
  });
};

// Modifier un approvisionnement
exports.modifier = (req, res) => {
  const id = req.params.id;
  const { IDProd, IDFourns, QuantiteRecu, PrixUnitaire } = req.body;

  // Validation
  if (!id || isNaN(id)) {
    return res.status(400).send('ID invalide');
  }

  if (!IDProd || !IDFourns || !QuantiteRecu || !PrixUnitaire) {
    return res.status(400).send('Tous les champs sont obligatoires');
  }

  const nouvelleQuantite = parseFloat(QuantiteRecu);
  const nouveauPrix = parseFloat(PrixUnitaire);

  if (nouvelleQuantite <= 0 || nouveauPrix <= 0) {
    return res.status(400).send('La quantité et le prix doivent être positifs');
  }

  // Récupérer les anciennes valeurs
  db.query(
    'SELECT IDProd, Quantite_kg FROM Approvisionnements WHERE IDApprov = ?', 
    [id], 
    (err, result) => {
      if (err) {
        console.error('Erreur lors de la récupération:', err);
        return res.status(500).send('Erreur serveur');
      }

      if (result.length === 0) {
        return res.status(404).send('Approvisionnement non trouvé');
      }

      const ancienAppro = result[0];
      const ancienneQuantite = parseFloat(ancienAppro.Quantite_kg);
      const ancienIDProd = ancienAppro.IDProd;

      // Démarrer une transaction
      db.beginTransaction((err) => {
        if (err) {
          console.error('Erreur de transaction:', err);
          return res.status(500).send('Erreur serveur');
        }

        // Si le produit a changé, ajuster les stocks des deux produits
        if (ancienIDProd != IDProd) {
          // Retirer la quantité de l'ancien produit
          db.query(
            'UPDATE Produits SET Quantite_kg = Quantite_kg - ? WHERE IDProd = ?',
            [ancienneQuantite, ancienIDProd],
            (err1) => {
              if (err1) {
                console.error('Erreur lors de la mise à jour de l\'ancien stock:', err1);
                return db.rollback(() => {
                  res.status(500).send('Erreur lors de la mise à jour du stock');
                });
              }

              // Ajouter la quantité au nouveau produit
              db.query(
                'UPDATE Produits SET Quantite_kg = Quantite_kg + ? WHERE IDProd = ?',
                [nouvelleQuantite, IDProd],
                (err2) => {
                  if (err2) {
                    console.error('Erreur lors de la mise à jour du nouveau stock:', err2);
                    return db.rollback(() => {
                      res.status(500).send('Erreur lors de la mise à jour du stock');
                    });
                  }

                  // Mettre à jour l'approvisionnement
                  mettreAJourApprovisionnement();
                }
              );
            }
          );
        } else {
          // Même produit, ajuster seulement la différence de quantité
          const differenceQuantite = nouvelleQuantite - ancienneQuantite;
          
          db.query(
            'UPDATE Produits SET Quantite_kg = Quantite_kg + ? WHERE IDProd = ?',
            [differenceQuantite, IDProd],
            (err) => {
              if (err) {
                console.error('Erreur lors de la mise à jour du stock:', err);
                return db.rollback(() => {
                  res.status(500).send('Erreur lors de la mise à jour du stock');
                });
              }

              // Mettre à jour l'approvisionnement
              mettreAJourApprovisionnement();
            }
          );
        }

        // Fonction pour mettre à jour l'approvisionnement
        function mettreAJourApprovisionnement() {
          db.query(
            'UPDATE Approvisionnements SET IDProd = ?, IDFourns = ?, Quantite_kg = ?, PrixUnitaire = ? WHERE IDApprov = ?',
            [IDProd, IDFourns, nouvelleQuantite, nouveauPrix, id],
            (err) => {
              if (err) {
                console.error('Erreur lors de la mise à jour de l\'approvisionnement:', err);
                return db.rollback(() => {
                  res.status(500).send('Erreur lors de la mise à jour');
                });
              }

              // Confirmer la transaction
              db.commit((err) => {
                if (err) {
                  console.error('Erreur lors du commit:', err);
                  return db.rollback(() => {
                    res.status(500).send('Erreur lors de la finalisation');
                  });
                }

                console.log(`Approvisionnement ${id} modifié avec succès`);
                res.redirect('/approvisionnements');
              });
            }
          );
        }
      });
    }
  );
};

// Supprimer un approvisionnement
exports.supprimer = (req, res) => {
  const id = req.params.id;

  if (!id || isNaN(id)) {
    return res.status(400).send('ID invalide');
  }

  // Récupérer les informations de l'approvisionnement
  db.query(
    'SELECT IDProd, Quantite_kg FROM Approvisionnements WHERE IDApprov = ?', 
    [id], 
    (err, result) => {
      if (err) {
        console.error('Erreur lors de la récupération:', err);
        return res.status(500).send('Erreur serveur');
      }

      if (result.length === 0) {
        return res.status(404).send('Approvisionnement non trouvé');
      }

      const appro = result[0];
      const quantite = parseFloat(appro.Quantite_kg);

      // Démarrer une transaction
      db.beginTransaction((err) => {
        if (err) {
          console.error('Erreur de transaction:', err);
          return res.status(500).send('Erreur serveur');
        }

        // Vérifier si le stock est suffisant avant de retirer
        db.query(
          'SELECT Quantite_kg FROM Produits WHERE IDProd = ?',
          [appro.IDProd],
          (err, stockResult) => {
            if (err) {
              console.error('Erreur lors de la vérification du stock:', err);
              return db.rollback(() => {
                res.status(500).send('Erreur serveur');
              });
            }

            const stockActuel = parseFloat(stockResult[0].Quantite_kg);
            
            if (stockActuel < quantite) {
              return db.rollback(() => {
                res.status(400).send(`Stock insuffisant. Stock actuel: ${stockActuel}kg, quantité à retirer: ${quantite}kg`);
              });
            }

            // Retirer la quantité du stock
            db.query(
              'UPDATE Produits SET Quantite_kg = Quantite_kg - ? WHERE IDProd = ?',
              [quantite, appro.IDProd],
              (err) => {
                if (err) {
                  console.error('Erreur lors de la mise à jour du stock:', err);
                  return db.rollback(() => {
                    res.status(500).send('Erreur lors de la mise à jour du stock');
                  });
                }

                // Supprimer l'approvisionnement
                db.query(
                  'DELETE FROM Approvisionnements WHERE IDApprov = ?', 
                  [id], 
                  (err) => {
                    if (err) {
                      console.error('Erreur lors de la suppression:', err);
                      return db.rollback(() => {
                        res.status(500).send('Erreur lors de la suppression');
                      });
                    }

                    // Confirmer la transaction
                    db.commit((err) => {
                      if (err) {
                        console.error('Erreur lors du commit:', err);
                        return db.rollback(() => {
                          res.status(500).send('Erreur lors de la finalisation');
                        });
                      }

                      console.log(`Approvisionnement ${id} supprimé, ${quantite}kg retirés du stock`);
                      res.redirect('/approvisionnements');
                    });
                  }
                );
              }
            );
          }
        );
      });
    }
  );
};