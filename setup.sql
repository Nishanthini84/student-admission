-- Database setup for Kongunadu College Student Admission System

CREATE DATABASE IF NOT EXISTS student_registration;
USE student_registration;

-- Original students table (keeping for backward compatibility)
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  department VARCHAR(50),
  year INT,
  email VARCHAR(100),
  tuition_fee DECIMAL(10,2) DEFAULT 0,
  development_fee DECIMAL(10,2) DEFAULT 0,
  admission_fee DECIMAL(10,2) DEFAULT 0,
  scholarship DECIMAL(10,2) DEFAULT 0,
  total_fee DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Comprehensive admission forms table
CREATE TABLE IF NOT EXISTS admission_forms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admission_no VARCHAR(50),
  date DATE,
  
  -- Personal Information
  name VARCHAR(100) NOT NULL,
  father_name VARCHAR(100),
  father_occupation VARCHAR(100),
  family_income DECIMAL(12,2),
  caste VARCHAR(50),
  gender ENUM('male', 'female'),
  admission_type ENUM('1year', 'lateral'),
  
  -- Address
  district VARCHAR(100),
  state VARCHAR(100),
  pin_code VARCHAR(10),
  contact_f VARCHAR(15),
  contact_m VARCHAR(15),
  contact_st VARCHAR(15),
  
  -- Education Details
  last_school VARCHAR(200),
  reg_no VARCHAR(50),
  qualification VARCHAR(50),
  dob DATE,
  medium VARCHAR(50),
  year_passing YEAR,
  
  -- Academic Marks
  tamil_marks INT,
  english_marks INT,
  physics_marks INT,
  chemistry_marks INT,
  maths_marks INT,
  cs_bio_marks INT,
  sslc_marks INT,
  diploma_marks INT,
  
  -- Course Details
  branch_awarded VARCHAR(100),
  
  -- System fields
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Fee structure table
CREATE TABLE IF NOT EXISTS fee_structure (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admission_id INT,
  tuition_fee DECIMAL(10,2) DEFAULT 0,
  development_fee DECIMAL(10,2) DEFAULT 0,
  admission_fee DECIMAL(10,2) DEFAULT 0,
  caution_deposit DECIMAL(10,2) DEFAULT 0,
  optional_fees DECIMAL(10,2) DEFAULT 0,
  bus_fee DECIMAL(10,2) DEFAULT 0,
  hostel_fee DECIMAL(10,2) DEFAULT 0,
  mess_bill DECIMAL(10,2) DEFAULT 0,
  room_rent DECIMAL(10,2) DEFAULT 0,
  laundry_charges DECIMAL(10,2) DEFAULT 0,
  sc_st_scholarship DECIMAL(10,2) DEFAULT 0,
  fg_scholarship DECIMAL(10,2) DEFAULT 0,
  total_college_fees DECIMAL(10,2) DEFAULT 0,
  total_hostel_fees DECIMAL(10,2) DEFAULT 0,
  overall_fees DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admission_id) REFERENCES admission_forms(id) ON DELETE CASCADE
);

-- Insert sample data for testing
INSERT INTO students (name, department, year, email, total_fee) VALUES 
('John Doe', 'Computer Science', 2, 'john@example.com', 50000),
('Jane Smith', 'Electronics', 1, 'jane@example.com', 45000);

-- Display tables
SHOW TABLES;
DESCRIBE admission_forms;
