const db = require('../config/db');
const bcrypt = require('bcryptjs');

class CustomerModel {
  static async findByEmail(email) {
    const [rows] = await db.execute('SELECT id, email, password_hash, full_name, phone, role, created_at FROM customers WHERE email = ?', [email]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.execute(
      'SELECT id, email, full_name, phone, address, city, role, created_at FROM customers WHERE id = ?', 
      [id]
    );
    return rows[0];
  }

  static async create(email, password, fullName, phone) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      'INSERT INTO customers (email, password_hash, full_name, phone) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, fullName, phone]
    );
    return result.insertId;
  }

  static async updateProfile(id, fullName) {
    await db.execute('UPDATE customers SET full_name = ? WHERE id = ?', [fullName, id]);
  }

  static async update(id, data) {
    const { full_name, email, phone, address, city } = data;
    await db.execute(
      'UPDATE customers SET full_name = ?, email = ?, phone = ?, address = ?, city = ? WHERE id = ?',
      [full_name, email, phone, address || null, city || null, id]
    );
  }

  static async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.execute('UPDATE customers SET password_hash = ? WHERE id = ?', [hashedPassword, id]);
  }

  static async findAll(search = '') {
    let query = 'SELECT id, email, full_name, phone, address, city, role, created_at FROM customers';
    let params = [];

    if (search) {
      query += ' WHERE email LIKE ? OR full_name LIKE ? OR phone LIKE ?';
      params = [`%${search}%`, `%${search}%`, `%${search}%`];
    }

    query += ' ORDER BY created_at DESC';
    const [rows] = await db.execute(query, params);
    return rows;
  }

  static async updateRole(id, role) {
    await db.execute('UPDATE customers SET role = ? WHERE id = ?', [role, id]);
  }

  static async delete(id) {
    await db.execute('DELETE FROM customers WHERE id = ?', [id]);
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = CustomerModel;