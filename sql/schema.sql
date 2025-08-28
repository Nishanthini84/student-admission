-- Student Admission & Fee Management System Database Schema

CREATE DATABASE IF NOT EXISTS student_admission_system;
USE student_admission_system;

-- Departments table
CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    total_seats INT NOT NULL DEFAULT 60,
    remaining_seats INT NOT NULL DEFAULT 60,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Students table with all required fields
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    community VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    department VARCHAR(100) NOT NULL,
    year INT NOT NULL DEFAULT 1,
    email VARCHAR(100) NOT NULL UNIQUE,
    
    -- Fee fields
    tuition_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    development_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    admission_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    scholarship DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_fee DECIMAL(10,2) GENERATED ALWAYS AS (tuition_fee + development_fee + admission_fee - scholarship) STORED,
    
    -- Signature file paths
    student_signature VARCHAR(255),
    parent_signature VARCHAR(255),
    officer_signature VARCHAR(255),
    cashier_signature VARCHAR(255),
    
    -- Admission status
    admission_status ENUM('Pending', 'Confirmed', 'Rejected') DEFAULT 'Pending',
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department) REFERENCES departments(name) ON UPDATE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_students_department ON students(department);
CREATE INDEX idx_students_year ON students(year);
CREATE INDEX idx_students_community ON students(community);
CREATE INDEX idx_students_admission_status ON students(admission_status);

-- Insert default departments
INSERT IGNORE INTO departments (name, total_seats, remaining_seats) VALUES
('Computer Science Engineering', 60, 60),
('Electronics & Communication', 60, 60),
('Mechanical Engineering', 60, 60),
('Civil Engineering', 60, 60),
('Electrical & Electronics', 60, 60),
('Information Technology', 60, 60);

SHOW TABLES;
DESCRIBE students;
DESCRIBE departments;
