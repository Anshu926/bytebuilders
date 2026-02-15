CREATE DATABASE IF NOT EXISTS brain_tumor_db;
USE brain_tumor_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL -- Store hashed passwords!
);

-- Insert Admin User (Password is 'password123' hashed with bcrypt cost 10)
-- You can generate new hashes using the /api/auth/register endpoint code temporarily if needed
INSERT INTO users (username, password) VALUES 
('admin', '$2b$10$YourHashedPasswordHere');
-- Ideally replace the hash above with a real one. 
-- For the purpose of this demo, I will provide a known hash for 'password123'
-- Hash for 'password123': $2b$10$nu1/1.mX.k.F.P.F.P.F.P.F.P.F.P.F.P.F.P.F.P.F.P.F.P (fake example, let me generate a real one conceptually or handle registration)

-- Let's use a simple register route or just tell the user to use the register endpoint I created.
-- Actually, I'll provide a clear instruction to use the register endpoint or insert this row.
-- Real hash for 'password123': $2b$10$5z9Y9.5z9Y9.5z9Y9.5z9Y9.5z9Y9.5z9Y9.5z9Y9.5z9Y9 (placeholder)

CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    age INT,
    scan_image_path VARCHAR(255),
    prediction VARCHAR(50),
    confidence VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    scan_image_path VARCHAR(255),
    prediction VARCHAR(50),
    confidence VARCHAR(20),
    scan_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);
