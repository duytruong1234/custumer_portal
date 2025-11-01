const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixRoles() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME
    });

    console.log('Connected to database...');

    // Drop the old ENUM and recreate with uppercase values
    await connection.query(`
      ALTER TABLE customers 
      MODIFY COLUMN role ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER'
    `);
    console.log('Updated role ENUM to uppercase...');

    // Update existing records to uppercase
    await connection.query(`
      UPDATE customers 
      SET role = UPPER(role)
      WHERE role IN ('customer', 'admin')
    `);
    console.log('Updated existing role values to uppercase...');

    console.log('Role migration completed successfully!');

  } catch (error) {
    console.error(' Error fixing roles:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixRoles();
