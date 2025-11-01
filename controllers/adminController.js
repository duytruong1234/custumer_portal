const CustomerModel = require('../models/customerModel');
const OrderModel = require('../models/orderModel');

class AdminController {
  static async dashboard(req, res) {
    try {
      const search = req.query.search || '';
      const customers = await CustomerModel.findAll(search);
      const orders = await OrderModel.findAll(20);
      
      // Get statistics
      const orderStats = await OrderModel.getStatistics();
      const [customerCount] = await require('../config/db').execute('SELECT COUNT(*) as total FROM customers');
      const totalCustomers = customerCount[0].total;

      res.render('admin/dashboard', { 
        customers, 
        orders, 
        req, 
        search,
        stats: {
          totalCustomers,
          ...orderStats
        }
      });
    } catch (error) {
      console.error('Admin dashboard error:', error);
      res.status(500).send('An error occurred');
    }
  }

  // Thêm khách hàng mới
  static async createCustomer(req, res) {
    try {
      const { email, password, full_name, phone, address, city, role } = req.body;

      // Validate
      if (!email || !password || !full_name) {
        return res.json({ success: false, message: 'Email, password, and full name are required' });
      }

      // Check if email exists
      const existing = await CustomerModel.findByEmail(email.trim().toLowerCase());
      if (existing) {
        return res.json({ success: false, message: 'Email already exists' });
      }

      // Create customer
      await CustomerModel.create(
        email.trim().toLowerCase(),
        password,
        full_name.trim(),
        phone || null
      );

      res.json({ success: true, message: 'Customer created successfully' });
    } catch (error) {
      console.error('Create customer error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  // Cập nhật thông tin khách hàng
  static async updateCustomer(req, res) {
    try {
      const { id } = req.params;
      const { full_name, email, phone, address, city } = req.body;

      if (!full_name || !email) {
        return res.json({ success: false, message: 'Full name and email are required' });
      }

      // Check if email is taken by another user
      const existing = await CustomerModel.findByEmail(email.trim().toLowerCase());
      if (existing && existing.id !== parseInt(id)) {
        return res.json({ success: false, message: 'Email already in use by another customer' });
      }

      await CustomerModel.update(id, {
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone || null,
        address: address || null,
        city: city || null
      });

      res.json({ success: true, message: 'Customer updated successfully' });
    } catch (error) {
      console.error('Update customer error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  static async updateCustomerRole(req, res) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!['customer', 'admin'].includes(role)) {
        return res.json({ success: false, message: 'Invalid role' });
      }

      // Convert to uppercase to match database ENUM
      const dbRole = role.toUpperCase();
      await CustomerModel.updateRole(id, dbRole);

      res.json({ success: true, message: 'Role updated successfully' });
    } catch (error) {
      console.error('Update role error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  static async deleteCustomer(req, res) {
    try {
      const { id } = req.params;

      // Prevent deleting self
      if (parseInt(id) === req.session.userId) {
        return res.json({ success: false, message: 'Cannot delete your own account' });
      }

      await CustomerModel.delete(id);

      res.json({ success: true, message: 'Customer deleted successfully' });
    } catch (error) {
      console.error('Delete customer error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  // ============ ORDER MANAGEMENT ============

  // Lấy danh sách đơn hàng với filter
  static async getOrders(req, res) {
    try {
      const { customer_id, status, date_from, date_to } = req.query;
      const filters = {};
      
      if (customer_id) filters.customer_id = customer_id;
      if (status) filters.status = status;
      if (date_from) filters.date_from = date_from;
      if (date_to) filters.date_to = date_to;

      const orders = await OrderModel.findAll(100, filters);
      const customers = await CustomerModel.findAll();

      res.render('admin/orders', { orders, customers, filters, req });
    } catch (error) {
      console.error('Get orders error:', error);
      res.status(500).send('An error occurred');
    }
  }

  // Tạo đơn hàng mới
  static async createOrder(req, res) {
    try {
      const { customer_id, total, status } = req.body;

      if (!customer_id || !total) {
        return res.json({ success: false, message: 'Customer and total are required' });
      }

      const orderId = await OrderModel.create(customer_id, parseFloat(total), status || 'PENDING');

      res.json({ success: true, message: 'Order created successfully', orderId });
    } catch (error) {
      console.error('Create order error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  // Cập nhật đơn hàng
  static async updateOrder(req, res) {
    try {
      const { id } = req.params;
      const { customer_id, total, status } = req.body;

      if (!customer_id || !total || !status) {
        return res.json({ success: false, message: 'All fields are required' });
      }

      await OrderModel.update(id, {
        customer_id: parseInt(customer_id),
        total: parseFloat(total),
        status
      });

      res.json({ success: true, message: 'Order updated successfully' });
    } catch (error) {
      console.error('Update order error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  // Cập nhật trạng thái đơn hàng
  static async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
      if (!validStatuses.includes(status)) {
        return res.json({ success: false, message: 'Invalid status' });
      }

      await OrderModel.updateStatus(id, status);

      res.json({ success: true, message: 'Order status updated successfully' });
    } catch (error) {
      console.error('Update order status error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  // Xóa đơn hàng
  static async deleteOrder(req, res) {
    try {
      const { id } = req.params;
      await OrderModel.delete(id);
      res.json({ success: true, message: 'Order deleted successfully' });
    } catch (error) {
      console.error('Delete order error:', error);
      res.json({ success: false, message: 'An error occurred' });
    }
  }

  // Xem chi tiết đơn hàng
  static async viewOrder(req, res) {
    try {
      const { id } = req.params;
      const order = await OrderModel.findById(id);
      
      if (!order) {
        return res.status(404).send('Order not found');
      }

      const orderItems = await OrderModel.getOrderItems(id);
      
      res.render('admin/order_detail', { order, orderItems, req });
    } catch (error) {
      console.error('View order error:', error);
      res.status(500).send('An error occurred');
    }
  }

  // Thêm sản phẩm vào đơn hàng
  static async addOrderItem(req, res) {
    try {
      const { order_id } = req.params;
      const { product_name, quantity, unit_price } = req.body;

      // Validate input
      if (!product_name || !quantity || !unit_price) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
      }

      const qty = parseInt(quantity);
      const price = parseFloat(unit_price);

      if (isNaN(qty) || qty <= 0) {
        return res.status(400).json({ success: false, message: 'Quantity must be a positive number' });
      }

      if (isNaN(price) || price <= 0) {
        return res.status(400).json({ success: false, message: 'Unit price must be a positive number' });
      }

      // Add item to order
      await OrderModel.addOrderItem(order_id, product_name, qty, price);

      // Recalculate order total
      const items = await OrderModel.getOrderItems(order_id);
      const total = items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
      await OrderModel.update(order_id, { total });

      return res.json({ success: true, message: 'Item added successfully' });
    } catch (error) {
      console.error('Add order item error:', error);
      return res.status(500).json({ success: false, message: 'An error occurred while adding item' });
    }
  }

  // Xóa sản phẩm khỏi đơn hàng
  static async deleteOrderItem(req, res) {
    try {
      const { order_id, item_id } = req.params;

      // Delete the item
      await OrderModel.deleteOrderItem(item_id);

      // Recalculate order total
      const items = await OrderModel.getOrderItems(order_id);
      const total = items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
      await OrderModel.update(order_id, { total: total || 0 });

      return res.json({ success: true, message: 'Item deleted successfully' });
    } catch (error) {
      console.error('Delete order item error:', error);
      return res.status(500).json({ success: false, message: 'An error occurred while deleting item' });
    }
  }
}

module.exports = AdminController;