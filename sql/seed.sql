-- Sample data for Student Admission & Fee Management System

USE student_admission_system;

-- Insert departments with seat availability
INSERT INTO departments (name, total_seats, remaining_seats) VALUES 
('Computer Science Engineering', 120, 95),
('Electronics and Communication Engineering', 120, 105),
('Electrical and Electronics Engineering', 60, 55),
('Mechanical Engineering', 120, 110),
('Civil Engineering', 60, 58),
('Information Technology', 60, 45),
('Automobile Engineering', 60, 60),
('Biomedical Engineering', 30, 28);

-- Insert sample students
INSERT INTO students (name, gender, community, address, department, year, email, tuition_fee, development_fee, admission_fee, scholarship) VALUES 
('Rajesh Kumar', 'male', 'OC', '123 Main Street, Chennai, Tamil Nadu - 600001', 'Computer Science Engineering', 1, 'rajesh.kumar@email.com', 85000.00, 15000.00, 5000.00, 0.00),
('Priya Sharma', 'female', 'BC', '456 Park Avenue, Coimbatore, Tamil Nadu - 641001', 'Electronics and Communication Engineering', 1, 'priya.sharma@email.com', 85000.00, 15000.00, 5000.00, 10000.00),
('Arun Krishnan', 'male', 'SC', '789 Temple Road, Madurai, Tamil Nadu - 625001', 'Mechanical Engineering', 2, 'arun.krishnan@email.com', 85000.00, 15000.00, 5000.00, 42500.00),
('Lakshmi Devi', 'female', 'MBC', '321 Gandhi Street, Tiruchirappalli, Tamil Nadu - 620001', 'Information Technology', 1, 'lakshmi.devi@email.com', 85000.00, 15000.00, 5000.00, 5000.00),
('Suresh Babu', 'male', 'OC', '654 Market Square, Salem, Tamil Nadu - 636001', 'Civil Engineering', 3, 'suresh.babu@email.com', 85000.00, 15000.00, 5000.00, 0.00),
('Meera Rajendran', 'female', 'BC', '987 Beach Road, Kanyakumari, Tamil Nadu - 629001', 'Biomedical Engineering', 1, 'meera.rajendran@email.com', 85000.00, 15000.00, 5000.00, 8000.00);

-- Update remaining seats based on current admissions
UPDATE departments d 
SET remaining_seats = total_seats - (
    SELECT COUNT(*) 
    FROM students s 
    WHERE s.department = d.name
);

-- Display current status
SELECT 'DEPARTMENTS' as table_name;
SELECT * FROM departments ORDER BY name;

SELECT 'STUDENTS' as table_name;
SELECT id, name, gender, community, department, year, email, total_fee, created_at FROM students ORDER BY created_at DESC;
