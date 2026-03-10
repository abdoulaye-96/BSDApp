const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Toutes les routes admin nécessitent l'authentification et le rôle admin
router.use(authenticate);
router.use(authorize('admin'));

router.get('/stats', adminController.getStats);

module.exports = router;

