const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const setupDatabase = async () => {
    let connection;
    try {
        // Connect to MySQL server (without database selected first to create it)
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        console.log('Connected to MySQL server.');

        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'brain_tumor_db'}`);
        console.log(`Database ${process.env.DB_NAME || 'brain_tumor_db'} created or exists.`);

        await connection.changeUser({ database: process.env.DB_NAME || 'brain_tumor_db' });

        // Create Users Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL
            )
        `);
        console.log('Users table ready.');

        // Create Patients Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS patients (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                age INT,
                scan_image_path VARCHAR(255),
                prediction VARCHAR(50),
                confidence VARCHAR(20),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Patients table ready.');

        // Create Admin User
        const adminUsername = 'admin';
        const adminPassword = 'password123';
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        const [rows] = await connection.query('SELECT * FROM users WHERE username = ?', [adminUsername]);
        if (rows.length === 0) {
            await connection.query('INSERT INTO users (username, password) VALUES (?, ?)', [adminUsername, hashedPassword]);
            console.log(`Admin user created. Username: ${adminUsername}, Password: ${adminPassword}`);
        } else {
            console.log('Admin user already exists.');
        }

    } catch (error) {
        console.error('Error setting up database:', error);
    } finally {
        if (connection) await connection.end();
    }
};

setupDatabase();
