-- Insert test students for admin panel demonstration
USE student_admission_system;

INSERT INTO students (
    name, gender, community, address, department, year, email, 
    tuition_fee, development_fee, admission_fee, scholarship, 
    admission_status
) VALUES 
('Rajesh Kumar', 'Male', 'OC', '123 Main Street, Chennai, Tamil Nadu', 'Computer Science Engineering', 1, 'rajesh.kumar@email.com', 75000, 15000, 5000, 0, 'Pending'),
('Priya Sharma', 'Female', 'BC', '456 Park Road, Coimbatore, Tamil Nadu', 'Electronics & Communication', 1, 'priya.sharma@email.com', 75000, 15000, 5000, 5000, 'Pending'),
('Mohammed Ali', 'Male', 'BC', '789 Church Street, Madurai, Tamil Nadu', 'Mechanical Engineering', 1, 'mohammed.ali@email.com', 75000, 15000, 5000, 0, 'Confirmed'),
('Kavitha Devi', 'Female', 'MBC', '321 Temple Road, Trichy, Tamil Nadu', 'Civil Engineering', 1, 'kavitha.devi@email.com', 75000, 15000, 5000, 10000, 'Pending'),
('Arjun Krishnan', 'Male', 'OC', '654 Gandhi Road, Salem, Tamil Nadu', 'Information Technology', 1, 'arjun.krishnan@email.com', 75000, 15000, 5000, 0, 'Pending'),
('Deepika Rajesh', 'Female', 'SC', '987 Market Street, Erode, Tamil Nadu', 'Electrical & Electronics', 1, 'deepika.rajesh@email.com', 75000, 15000, 5000, 15000, 'Confirmed'),
('Suresh Babu', 'Male', 'ST', '147 Lake View, Vellore, Tamil Nadu', 'Computer Science Engineering', 1, 'suresh.babu@email.com', 75000, 15000, 5000, 20000, 'Pending'),
('Anitha Reddy', 'Female', 'OC', '258 Hill Station Road, Ooty, Tamil Nadu', 'Electronics & Communication', 1, 'anitha.reddy@email.com', 75000, 15000, 5000, 0, 'Pending');

-- Update some departments to show seat occupation
UPDATE departments SET remaining_seats = 58 WHERE name = 'Computer Science Engineering';
UPDATE departments SET remaining_seats = 59 WHERE name = 'Electronics & Communication';
UPDATE departments SET remaining_seats = 59 WHERE name = 'Mechanical Engineering';
UPDATE departments SET remaining_seats = 59 WHERE name = 'Civil Engineering';
UPDATE departments SET remaining_seats = 59 WHERE name = 'Information Technology';
UPDATE departments SET remaining_seats = 59 WHERE name = 'Electrical & Electronics';

SELECT 'Test data inserted successfully' as status;
