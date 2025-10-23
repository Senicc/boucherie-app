const db = require('../config/db');
const bcrypt = require('bcrypt');

exports.afficherLogin = (req, res) => {
  res.render('login', {
    error_msg: req.flash('error_msg'),
    success_msg: req.flash('success_msg')
  });
};

exports.traiterLogin = (req, res) => {
  const { NomUser, MotDePasse } = req.body;
  
  // Validation des données
  if (!NomUser || !MotDePasse) {
    req.flash('error_msg', 'Veuillez remplir tous les champs');
    return res.redirect('/login');
  }

  db.query('SELECT * FROM Utilisateurs WHERE NomUser = ?', [NomUser], async (err, results) => {
    if (err) {
      console.error('Erreur base de données:', err);
      req.flash('error_msg', 'Erreur de connexion à la base de données');
      return res.redirect('/login');
    }
    
    if (results.length === 0) {
      req.flash('error_msg', 'Utilisateur non trouvé');
      return res.redirect('/login');
    }

    const user = results[0];
    
    try {
      // Vérifier le mot de passe avec bcrypt
      const isValidPassword = await bcrypt.compare(MotDePasse, user.MotDePasse);
      
      if (isValidPassword) {
        // Sauvegarder les infos utilisateur en session
        req.session.user = {
          IDUser: user.IDUser,
          NomUser: user.NomUser,
          Role: user.Role
        };
        
        req.flash('success_msg', `Bienvenue ${user.NomUser}!`);
        res.redirect('/dashboard');
      } else {
        req.flash('error_msg', 'Mot de passe incorrect');
        res.redirect('/login');
      }
    } catch (error) {
      console.error('Erreur lors de la vérification du mot de passe:', error);
      req.flash('error_msg', 'Erreur de connexion');
      res.redirect('/login');
    }
  });
};

exports.logout = (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Erreur lors de la déconnexion:', err);
      req.flash('error_msg', 'Erreur lors de la déconnexion');
      return res.redirect('../dashboard');
    }
    res.redirect('/login');
  });
};