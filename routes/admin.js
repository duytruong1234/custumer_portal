const express = require('express');
const router = express.Router();
const requireAdmin = require('../middleware/requireAdmin');
const AdminController = require('../controllers/adminController');

// All admin routes require admin role
router.use(requireAdmin);

router.get('/dashboard', AdminController.dashboard);

// Customer CRUD
router.post('/customers', AdminController.createCustomer);
router.put('/customers/:id', AdminController.updateCustomer);
router.post('/customers/:id/role', AdminController.updateCustomerRole);
router.delete('/customers/:id', AdminController.deleteCustomer);

// Order CRUD
router.get('/orders', AdminController.getOrders);
router.get('/orders/:id', AdminController.viewOrder);
router.post('/orders', AdminController.createOrder);
router.put('/orders/:id', AdminController.updateOrder);
router.patch('/orders/:id/status', AdminController.updateOrderStatus);
router.delete('/orders/:id', AdminController.deleteOrder);

// Order Items
router.post('/orders/:order_id/items', AdminController.addOrderItem);
router.delete('/orders/:order_id/items/:item_id', AdminController.deleteOrderItem);

module.exports = router;