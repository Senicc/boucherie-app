// routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { ensureAuthenticated } = require('../middlewares/authMiddleware');

// "/" affiche le dashboard pour l'utilisateur connecté
router.get('/', ensureAuthenticated, dashboardController.showDashboard);

module.exports = router;
