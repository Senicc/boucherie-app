const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/login', authController.afficherLogin);
router.post('/login', authController.traiterLogin);
router.get('/logout', authController.logout);

module.exports = router;