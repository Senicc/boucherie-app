const db = require('../config/db');

exports.showDashboard = async (req, res) => {
  const queries = {
    produits: 'SELECT COUNT(*) AS totalProduits FROM Produits',
    fournisseurs: 'SELECT COUNT(*) AS totalFournisseurs FROM Fournisseurs',
    clients: 'SELECT COUNT(*) AS totalClients FROM Clients',
    ventes: 'SELECT SUM(MontantTotal) AS totalVentes FROM Ventes',
    employes: 'SELECT COUNT(*) AS totalEmployes FROM Employes',
    approvisionnements: 'SELECT COUNT(*) AS totalApprovisionnements FROM Approvisionnements',
    dernieresVentes: `
      SELECT V.IDVente, C.NomClient, V.DateVente, V.MontantTotal
      FROM Ventes V
      JOIN Clients C ON V.IDClient = C.IDClient
      ORDER BY V.DateVente DESC
      LIMIT 5
    `,
    produitsCritiques: `
      SELECT NomProd, Quantite_kg
      FROM Produits
      WHERE Quantite_kg < 5
      ORDER BY Quantite_kg ASC
    `,
    ventesParMois: `
      SELECT 
        MONTHNAME(DateVente) AS mois,
        MONTH(DateVente) AS moisNum,
        SUM(MontantTotal) AS total,
        COUNT(*) AS nombreVentes
      FROM Ventes 
      WHERE YEAR(DateVente) = YEAR(CURDATE())
      GROUP BY MONTH(DateVente), MONTHNAME(DateVente)
      ORDER BY MONTH(DateVente)
    `,
    categoriesProduits: `
      SELECT 
        Categorie,
        COUNT(*) AS nombre,
        SUM(Quantite_kg) AS stockTotal,
        AVG(Prix_kg) AS prixMoyen
      FROM Produits
      GROUP BY Categorie
      ORDER BY nombre DESC
    `,
    topClients: `
      SELECT 
        C.NomClient,
        COUNT(V.IDVente) AS nombreAchats,
        SUM(V.MontantTotal) AS totalDepense
      FROM Clients C
      JOIN Ventes V ON C.IDClient = V.IDClient
      GROUP BY C.IDClient, C.NomClient
      ORDER BY totalDepense DESC
      LIMIT 5
    `,
    fournisseursActifs: `
      SELECT 
        F.NomFourns,
        F.TypeFourn,
        COUNT(A.IDApprov) AS nombreApprovisionnements,
        SUM(A.Quantite_kg) AS quantiteTotale
      FROM Fournisseurs F
      LEFT JOIN Approvisionnements A ON F.IDFourns = A.IDFourns
      GROUP BY F.IDFourns, F.NomFourns, F.TypeFourn
      ORDER BY nombreApprovisionnements DESC
    `,
    evolutionStock: `
      SELECT 
        P.NomProd,
        P.Quantite_kg AS stockActuel,
        COALESCE(SUM(A.Quantite_kg), 0) AS totalApprovisionne,
        COALESCE(SUM(DV.QuantiteVendue), 0) AS totalVendu
      FROM Produits P
      LEFT JOIN Approvisionnements A ON P.IDProd = A.IDProd
      LEFT JOIN Details_Ventes DV ON P.IDProd = DV.IDProd
      GROUP BY P.IDProd, P.NomProd, P.Quantite_kg
      ORDER BY P.Quantite_kg ASC
      LIMIT 10
    `,
    ventesParJour: `
      SELECT 
        DATE(DateVente) AS jour,
        SUM(MontantTotal) AS chiffreAffaires,
        COUNT(*) AS nombreVentes
      FROM Ventes
      WHERE DateVente >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE(DateVente)
      ORDER BY DATE(DateVente)
    `,
    produitsPlusVendus: `
      SELECT 
        P.NomProd,
        P.Categorie,
        SUM(DV.QuantiteVendue) AS quantiteVendue,
        SUM(DV.QuantiteVendue * DV.PrixUnitaire) AS chiffreAffaires
      FROM Produits P
      JOIN Details_Ventes DV ON P.IDProd = DV.IDProd
      GROUP BY P.IDProd, P.NomProd, P.Categorie
      ORDER BY quantiteVendue DESC
      LIMIT 8
    `
  };

  const data = {};

  try {
    const produits = await queryAsync(queries.produits);
    data.totalProduits = produits[0].totalProduits || 0;

    const fournisseurs = await queryAsync(queries.fournisseurs);
    data.totalFournisseurs = fournisseurs[0].totalFournisseurs || 0;

    const clients = await queryAsync(queries.clients);
    data.totalClients = clients[0].totalClients || 0;

    const ventes = await queryAsync(queries.ventes);
    data.totalVentes = ventes[0].totalVentes || 0;

    const employes = await queryAsync(queries.employes);
    data.totalEmployes = employes[0].totalEmployes || 0;

    const approvisionnements = await queryAsync(queries.approvisionnements);
    data.totalApprovisionnements = approvisionnements[0].totalApprovisionnements || 0;

    data.dernieresVentes = await queryAsync(queries.dernieresVentes) || [];
    data.produitsCritiques = await queryAsync(queries.produitsCritiques) || [];
    data.ventesParMois = await queryAsync(queries.ventesParMois) || [];
    data.categoriesProduits = await queryAsync(queries.categoriesProduits) || [];
    data.topClients = await queryAsync(queries.topClients) || [];
    data.fournisseursActifs = await queryAsync(queries.fournisseursActifs) || [];
    data.evolutionStock = await queryAsync(queries.evolutionStock) || [];
    data.ventesParJour = await queryAsync(queries.ventesParJour) || [];
    data.produitsPlusVendus = await queryAsync(queries.produitsPlusVendus) || [];

    res.render('dashboard', { user: req.session.user, data });

  } catch (error) {
    console.error('Erreur dashboard:', error);
    req.flash('error_msg', 'Erreur lors du chargement du dashboard');
    res.redirect('/dashboard');
  }
};

function queryAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) {
        console.error('Erreur SQL:', err);
        reject(err);
      } else {
        resolve(results);
      }
    });
  });
}