const pool = require('./config/db');

async function setupDatabase() {
  try {
    // We create a temporary connection without database name to ensure the database exists
    const mysql = require('mysql2/promise');
    const tempPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'yourpassword',
    });
    
    await tempPool.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'ticketbooking'}\`;`);
    await tempPool.end();

    // Now connect with the database to create tables
    const sqlUsers = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      email VARCHAR(100) UNIQUE,
      password VARCHAR(255),
      phone_number VARCHAR(15),
      department VARCHAR(100),
      role ENUM('student','faculty','admin') DEFAULT 'student',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`;

    const sqlEvents = `
    CREATE TABLE IF NOT EXISTS events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150),
      department VARCHAR(100),
      date DATE,
      time TIME,
      venue VARCHAR(150),
      latitude DECIMAL(10, 8),
      longitude DECIMAL(11, 8),
      price DECIMAL(10,2),
      total_tickets INT,
      available_tickets INT,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`;

    const sqlBookings = `
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      event_id INT,
      num_tickets INT,
      total_amount DECIMAL(10,2),
      booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status ENUM('confirmed','cancelled') DEFAULT 'confirmed',
      payment_id VARCHAR(255),
      payment_status ENUM('pending', 'completed') DEFAULT 'pending',
      qr_code TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );`;

    await pool.query(sqlUsers);
    await pool.query(sqlEvents);
    await pool.query(sqlBookings);

    // Apply migrations if tables already exist
    try { await pool.query("ALTER TABLE users ADD COLUMN phone_number VARCHAR(15)"); } catch (e) {}
    try { await pool.query("ALTER TABLE events ADD COLUMN latitude DECIMAL(10, 8), ADD COLUMN longitude DECIMAL(11, 8)"); } catch (e) {}
    try { await pool.query("ALTER TABLE bookings ADD COLUMN payment_id VARCHAR(255), ADD COLUMN payment_status ENUM('pending', 'completed') DEFAULT 'pending', ADD COLUMN qr_code TEXT"); } catch (e) {}

    console.log("Database and tables are ready.");

    // Seed default admin
    const bcrypt = require('bcryptjs');
    const [rows] = await pool.query("SELECT * FROM users WHERE email = 'admin@college.com'");
    if (rows.length === 0) {
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await pool.query(
        "INSERT INTO users (name, email, password, department, role) VALUES (?, ?, ?, ?, ?)",
        ['Admin', 'admin@college.com', hashedPassword, 'Administration', 'admin']
      );
      console.log("Default admin seeded.");
    }
  } catch (error) {
    console.error("Database setup failed: ", error);
  }
}

module.exports = setupDatabase;
