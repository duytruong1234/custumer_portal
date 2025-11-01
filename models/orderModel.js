const db = require('../config/db');

class OrderModel {
  static async findByCustomerId(customerId, limit = 5) {
    const [rows] = await db.execute(
      'SELECT id, order_date, total, status FROM orders WHERE customer_id = ? ORDER BY order_date DESC LIMIT ?',
      [customerId, limit]
    );
    // Convert total to number
    return rows.map(row => ({
      ...row,
      total: parseFloat(row.total)
    }));
  }

  static async findAll(limit = 50, filters = {}) {
    let query = `
      SELECT o.id, o.customer_id, o.order_date, o.total, o.status, 
             c.full_name as customer_name, c.email as customer_email
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE 1=1
    `;
    const params = [];

    // Filter by customer
    if (filters.customer_id) {
      query += ' AND o.customer_id = ?';
      params.push(filters.customer_id);
    }

    // Filter by status
    if (filters.status) {
      query += ' AND o.status = ?';
      params.push(filters.status);
    }

    // Filter by date range
    if (filters.date_from) {
      query += ' AND DATE(o.order_date) >= ?';
      params.push(filters.date_from);
    }
    if (filters.date_to) {
      query += ' AND DATE(o.order_date) <= ?';
      params.push(filters.date_to);
    }

    query += ' ORDER BY o.order_date DESC LIMIT ?';
    params.push(limit);

    const [rows] = await db.execute(query, params);
    return rows.map(row => ({
      ...row,
      total: parseFloat(row.total)
    }));
  }

  static async findById(id) {
    const [rows] = await db.execute(`
      SELECT o.id, o.customer_id, o.order_date, o.total, o.status,
             c.full_name as customer_name, c.email as customer_email, c.phone as customer_phone
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE o.id = ?
    `, [id]);
    
    if (rows.length === 0) return null;
    
    return {
      ...rows[0],
      total: parseFloat(rows[0].total)
    };
  }

  static async create(customerId, total, status = 'PENDING') {
    const [result] = await db.execute(
      'INSERT INTO orders (customer_id, total, status) VALUES (?, ?, ?)',
      [customerId, total, status]
    );
    return result.insertId;
  }

  static async update(id, data) {
    const updates = [];
    const values = [];
    
    if (data.customer_id !== undefined) {
      updates.push('customer_id = ?');
      values.push(data.customer_id);
    }
    if (data.total !== undefined) {
      updates.push('total = ?');
      values.push(data.total);
    }
    if (data.status !== undefined) {
      updates.push('status = ?');
      values.push(data.status);
    }
    
    if (updates.length === 0) {
      return; // Nothing to update
    }
    
    values.push(id);
    const query = `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`;
    await db.execute(query, values);
  }

  static async updateStatus(id, status) {
    await db.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  }

  static async delete(id) {
    await db.execute('DELETE FROM orders WHERE id = ?', [id]);
  }

  // Order Items
  static async getOrderItems(orderId) {
    const [rows] = await db.execute(
      'SELECT id, product_name, quantity, unit_price, subtotal FROM order_items WHERE order_id = ? ORDER BY id',
      [orderId]
    );
    return rows.map(row => ({
      ...row,
      unit_price: parseFloat(row.unit_price),
      subtotal: parseFloat(row.subtotal)
    }));
  }

  static async addOrderItem(orderId, productName, quantity, unitPrice) {
    const subtotal = quantity * unitPrice;
    const [result] = await db.execute(
      'INSERT INTO order_items (order_id, product_name, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
      [orderId, productName, quantity, unitPrice, subtotal]
    );
    return result.insertId;
  }

  static async deleteOrderItem(itemId) {
    await db.execute('DELETE FROM order_items WHERE id = ?', [itemId]);
  }

  static async getStatistics() {
    const [stats] = await db.execute(`
      SELECT 
        COUNT(*) as total_orders,
        SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_orders,
        SUM(CASE WHEN status = 'PROCESSING' THEN 1 ELSE 0 END) as processing_orders,
        SUM(CASE WHEN status = 'SHIPPED' THEN 1 ELSE 0 END) as shipped_orders,
        SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) as delivered_orders,
        SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled_orders,
        COALESCE(SUM(CASE WHEN status != 'CANCELLED' THEN total ELSE 0 END), 0) as total_revenue
      FROM orders
    `);
    return {
      ...stats[0],
      total_revenue: parseFloat(stats[0].total_revenue || 0)
    };
  }
}

module.exports = OrderModel;