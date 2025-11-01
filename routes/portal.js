const express = require('express');
const router = express.Router();
const PortalController = require('../controllers/portalController');

router.get('/dashboard', PortalController.dashboard);
router.get('/orders', PortalController.myOrders);
router.get('/orders/:id', PortalController.viewOrder);

module.exports = router;