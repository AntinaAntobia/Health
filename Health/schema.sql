
-- Database creation script for Binhai Health Management System
CREATE DATABASE IF NOT EXISTS binhai_health_db CHARACTER SET utf8mb4;
USE binhai_health_db;

-- System Users Table
CREATE TABLE sys_users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(100),
    role ENUM('ADMIN', 'SPECIALIST', 'SUPPORT') NOT NULL,
    online BOOLEAN DEFAULT FALSE,
    last_login DATETIME
);

-- Health Residents Table (Aligns with specific requirements: Name, Gender, Age, Phone, BP, BS, Status)
CREATE TABLE health_residents (
    resident_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    gender VARCHAR(10),
    age INT,
    phone VARCHAR(20),
    blood_pressure VARCHAR(20), -- Store as "120/80"
    blood_sugar DOUBLE,        -- Store as decimal like 5.6
    status ENUM('HEALTHY', 'WARNING', 'DANGER') DEFAULT 'HEALTHY',
    last_update DATE,
    medical_notes TEXT
);

-- Audit Logs Table
CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    timestamp VARCHAR(50),
    user_id VARCHAR(50),
    initials VARCHAR(10),
    action_type VARCHAR(100),
    description TEXT,
    ip_address VARCHAR(45),
    status VARCHAR(20)
);

-- Seed Data for Testing
INSERT INTO sys_users (username, password, full_name, email, role) 
VALUES ('admin', '123456', '张劲松', 'zhang.js@binhai.gov', 'ADMIN');

INSERT INTO health_residents (resident_id, name, gender, age, phone, blood_pressure, blood_sugar, status, last_update)
VALUES 
('BH-2023-001', '王大民', '男', 65, '13800138000', '135/85', 6.2, 'WARNING', CURDATE()),
('BH-2023-002', '李晓红', '女', 45, '13911112222', '115/75', 4.8, 'HEALTHY', CURDATE());
