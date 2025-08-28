// Database connection configuration
const mysql = require('mysql2');
require('dotenv').config();

// Create connection pool for better performance
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'student_admission_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    acquireTimeout: 60000,
    timeout: 60000
});

// Create promise-based connection
const db = pool.promise();

// Test database connection
const testConnection = async () => {
    try {
        const [rows] = await db.execute('SELECT 1 as test');
        console.log('✅ Database connected successfully');
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        return false;
    }
};

// Initialize database tables
const initializeDatabase = async () => {
    try {
        // Create departments table
        const createDepartmentsTable = `
            CREATE TABLE IF NOT EXISTS departments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL UNIQUE,
                total_seats INT NOT NULL DEFAULT 60,
                remaining_seats INT NOT NULL DEFAULT 60,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;

        // Create students table
        const createStudentsTable = `
            CREATE TABLE IF NOT EXISTS students (
                id INT AUTO_INCREMENT PRIMARY KEY,
                admission_number VARCHAR(50) UNIQUE,
                admission_date DATE,
                name VARCHAR(100) NOT NULL,
                father_name VARCHAR(100),
                father_occupation VARCHAR(100),
                family_income DECIMAL(12,2),
                gender ENUM('Male', 'Female', 'Other') NOT NULL,
                community ENUM('OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'SCC', 'ST'),
                caste VARCHAR(50),
                student_type ENUM('Boys Hostel', 'Girls Hostel', 'Day Scholar', 'Out Bus', 'College Bus', 'Bus Stop'),
                address TEXT NOT NULL,
                district VARCHAR(50),
                state VARCHAR(50),
                pin_code VARCHAR(10),
                father_phone VARCHAR(20),
                mother_phone VARCHAR(20),
                student_phone VARCHAR(20),
                email VARCHAR(100) NOT NULL UNIQUE,
                degree VARCHAR(50) DEFAULT 'B.E / B.Tech',
                selected_branches TEXT,
                branch_awarded VARCHAR(50),
                seat_type ENUM('Management Quota', 'Government Quota'),
                admission_type ENUM('I Year', 'Lateral Entry'),
                govt_eligible ENUM('Yes', 'No'),
                first_graduate ENUM('Yes', 'No'),
                
                -- Academic Details HSC
                tamil_hsc INT,
                english_hsc INT,
                physics_hsc INT,
                chemistry_hsc INT,
                maths_hsc INT,
                cs_bio_hsc INT,
                
                -- Academic Details SSLC
                tamil_sslc INT,
                english_sslc INT,
                physics_sslc INT,
                chemistry_sslc INT,
                maths_sslc INT,
                cs_bio_sslc INT,
                
                -- Last Studied Details
                school_name VARCHAR(200),
                reg_no VARCHAR(50),
                course_type VARCHAR(50),
                date_of_birth DATE,
                medium_of_study VARCHAR(50),
                year_of_passing INT,
                
                -- Fee Details
                tuition_fee DECIMAL(10,2) DEFAULT 0.00,
                development_fee DECIMAL(10,2) DEFAULT 0.00,
                admission_fee DECIMAL(10,2) DEFAULT 0.00,
                scholarship DECIMAL(10,2) DEFAULT 0.00,
                total_fee DECIMAL(10,2) DEFAULT 0.00,
                
                -- Digital Signatures
                student_signature VARCHAR(255),
                parent_signature VARCHAR(255),
                officer_signature VARCHAR(255),
                cashier_signature VARCHAR(255),
                
                -- Status
                admission_status ENUM('Pending', 'Confirmed', 'Rejected') DEFAULT 'Pending',
                
                -- Timestamps
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;

        await db.execute(createDepartmentsTable);
        await db.execute(createStudentsTable);
        
        console.log('✅ Database tables initialized');

        // Check if departments exist, if not, insert default departments
        const [deptRows] = await db.execute('SELECT COUNT(*) as count FROM departments');
        if (deptRows[0].count === 0) {
            const departments = [
                ['Computer Science Engineering', 120, 120],
                ['Electronics and Communication Engineering', 120, 120],
                ['Electrical and Electronics Engineering', 60, 60],
                ['Mechanical Engineering', 120, 120],
                ['Civil Engineering', 60, 60],
                ['Information Technology', 60, 60],
                ['Automobile Engineering', 60, 60],
                ['Biomedical Engineering', 30, 30]
            ];

            for (const dept of departments) {
                await db.execute(
                    'INSERT INTO departments (name, total_seats, remaining_seats) VALUES (?, ?, ?)',
                    dept
                );
            }
            console.log('✅ Default departments inserted');
        }

    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        throw error;
    }
};

module.exports = {
    db,
    pool,
    testConnection,
    initializeDatabase
};
