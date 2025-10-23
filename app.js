const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const bcrypt = require('bcrypt');
const path = require('path');
const db = require('./config/db');

const app = express();

// ============================
// ⚙️ Middleware config
// ============================

// Sessions & flash
app.use(session({
  secret: process.env.SESSION_SECRET || 'mot-de-passe-ultra-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false,
    maxAge: 24 * 60 * 60 * 1000
  }
}));
app.use(flash());

// Variables globales pour EJS
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.user = req.session.user || null;
  next();
});

// Moteur de template
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Pour lire les formulaires
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Fichiers statiques
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ============================
// 📦 Routes
// ============================

// Redirection de la racine
app.get('/', (req, res) => {
  if (req.session.user) {
    res.redirect('/dashboard');
  } else {
    res.redirect('/login');
  }
});

app.use('/', require('./routes/authRoutes'));
app.use('/dashboard', require('./routes/dashboardRoutes'));
app.use('/produits', require('./routes/produitsRoutes'));
app.use('/fournisseurs', require('./routes/fournisseursRoutes'));
app.use('/clients', require('./routes/clientsRoutes'));
app.use('/approvisionnements', require('./routes/approRoutes'));
app.use('/employes', require('./routes/employeRoutes'));
app.use('/ventes', require('./routes/venteRoutes'));

// ============================
// 🔐 Création utilisateur admin (une seule fois)
// ============================

const motDePasseClair = 'admin123';
db.query('SELECT * FROM Utilisateurs WHERE NomUser = ?', ['admin'], async (err, results) => {
  if (err) throw err;
  if (results.length === 0) {
    const hash = await bcrypt.hash(motDePasseClair, 10);
    db.query(
      `INSERT INTO Utilisateurs (NomUser, MotDePasse, Role) VALUES (?, ?, ?)`,
      ['admin', hash, 'Admin'],
      (err) => {
        if (err) throw err;
        console.log('✅ Utilisateur admin créé avec succès.');
      }
    );
  }
});

// ============================
// 🚀 Lancement du serveur
// ============================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});

// Middleware de gestion d'erreurs 404
app.use((req, res, next) => {
  res.status(404).render('404', { 
    title: 'Page non trouvée',
    user: req.session.user 
  });
});

// Middleware de gestion d'erreurs global
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  res.status(500).render('500', { 
    title: 'Erreur serveur',
    user: req.session.user 
  });
});