const CustomerModel = require('../models/customerModel');
const OrderModel = require('../models/orderModel');

class PortalController {
  static async dashboard(req, res) {
    try {
      const customer = await CustomerModel.findById(req.session.userId);
      const orders = await OrderModel.findByCustomerId(req.session.userId);

      res.render('dashboard', { customer, orders });
    } catch (error) {
      console.error('Dashboard error:', error);
      res.status(500).send('An error occurred');
    }
  }

  // Xem chi tiết đơn hàng
  static async viewOrder(req, res) {
    try {
      const { id } = req.params;
      const order = await OrderModel.findById(id);
      
      // Check if order belongs to current customer
      if (!order || order.customer_id !== req.session.userId) {
        return res.status(403).send('Access denied');
      }

      const orderItems = await OrderModel.getOrderItems(id);
      const customer = await CustomerModel.findById(req.session.userId);
      
      res.render('order_detail', { order, orderItems, customer });
    } catch (error) {
      console.error('View order error:', error);
      res.status(500).send('An error occurred');
    }
  }

  // Xem tất cả đơn hàng
  static async myOrders(req, res) {
    try {
      const customer = await CustomerModel.findById(req.session.userId);
      const orders = await OrderModel.findByCustomerId(req.session.userId, 100);

      res.render('my_orders', { customer, orders });
    } catch (error) {
      console.error('My orders error:', error);
      res.status(500).send('An error occurred');
    }
  }

  // Cập nhật thông tin profile
  static async updateProfile(req, res) {
    try {
      const { full_name } = req.body;
      const customerId = req.session.userId;

      if (!full_name || !full_name.trim()) {
        return res.status(400).json({ success: false, message: 'Tên không được để trống.' });
      }

      await CustomerModel.updateProfile(customerId, full_name.trim());
      res.json({ success: true, message: 'Cập nhật thành công!', full_name: full_name.trim() });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ success: false, message: 'Lỗi server khi cập nhật.' });
    }
  }
}

module.exports = PortalController;