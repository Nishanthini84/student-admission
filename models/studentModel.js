// Student Model - Database operations for student management with comprehensive data support
const { db } = require('./db');

class StudentModel {
    // Get all students with optional filters
    static async getAllStudents(filters = {}) {
        try {
            let query = `
                SELECT s.*, d.total_seats, d.remaining_seats 
                FROM students s 
                LEFT JOIN departments d ON s.branch_awarded = d.name
            `;
            
            const conditions = [];
            const params = [];
            
            if (filters.branch_awarded) {
                conditions.push('s.branch_awarded = ?');
                params.push(filters.branch_awarded);
            }
            
            if (filters.community) {
                conditions.push('s.community = ?');
                params.push(filters.community);
            }
            
            if (filters.admission_status) {
                conditions.push('s.admission_status = ?');
                params.push(filters.admission_status);
            }

            if (conditions.length > 0) {
                query += ' WHERE ' + conditions.join(' AND ');
            }

            query += ' ORDER BY s.id DESC';

            const [rows] = await db.execute(query, params);
            return rows;
        } catch (error) {
            console.error('Error in getAllStudents:', error);
            throw error;
        }
    }

    // Get student by ID
    static async getStudentById(id) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM students WHERE id = ?',
                [id]
            );
            return rows[0];
        } catch (error) {
            console.error('Error in getStudentById:', error);
            throw error;
        }
    }

    // Get student by email
    static async getStudentByEmail(email) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM students WHERE email = ?',
                [email]
            );
            return rows[0];
        } catch (error) {
            console.error('Error in getStudentByEmail:', error);
            throw error;
        }
    }

    // Create a new student with comprehensive data and signatures
    static async createStudent(studentData) {
        try {
            const query = `
                INSERT INTO students (
                    admission_number, admission_date, name, father_name, father_occupation, family_income,
                    gender, community, caste, student_type, address, district, state, pin_code,
                    father_phone, mother_phone, student_phone, email, degree, selected_branches, branch_awarded,
                    seat_type, admission_type, govt_eligible, first_graduate,
                    tamil_hsc, english_hsc, physics_hsc, chemistry_hsc, maths_hsc, cs_bio_hsc,
                    tamil_sslc, english_sslc, physics_sslc, chemistry_sslc, maths_sslc, cs_bio_sslc,
                    school_name, reg_no, course_type, date_of_birth, medium_of_study, year_of_passing,
                    student_signature, parent_signature, admission_status
                ) VALUES (
                    ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?,
                    ?, ?, 'Pending'
                )
            `;

            const values = [
                studentData.admission_number, studentData.admission_date, studentData.name,
                studentData.father_name, studentData.father_occupation, studentData.family_income,
                studentData.gender, studentData.community, studentData.caste, studentData.student_type,
                studentData.address, studentData.district, studentData.state, studentData.pin_code,
                studentData.father_phone, studentData.mother_phone, studentData.student_phone,
                studentData.email, studentData.degree, studentData.selected_branches, studentData.branch_awarded,
                studentData.seat_type, studentData.admission_type, studentData.govt_eligible, studentData.first_graduate,
                studentData.tamil_hsc, studentData.english_hsc, studentData.physics_hsc,
                studentData.chemistry_hsc, studentData.maths_hsc, studentData.cs_bio_hsc,
                studentData.tamil_sslc, studentData.english_sslc, studentData.physics_sslc,
                studentData.chemistry_sslc, studentData.maths_sslc, studentData.cs_bio_sslc,
                studentData.school_name, studentData.reg_no, studentData.course_type,
                studentData.date_of_birth, studentData.medium_of_study, studentData.year_of_passing,
                studentData.student_signature, studentData.parent_signature
            ];

            const [result] = await db.execute(query, values);
            
            return {
                success: true,
                studentId: result.insertId,
                message: 'Student created successfully'
            };
        } catch (error) {
            console.error('Error in createStudent:', error);
            
            // Handle specific MySQL errors
            if (error.code === 'ER_DUP_ENTRY') {
                if (error.message.includes('email')) {
                    return { success: false, message: 'Email address already exists' };
                }
                if (error.message.includes('admission_number')) {
                    return { success: false, message: 'Admission number already exists' };
                }
            }
            
            return {
                success: false,
                message: 'Failed to create student: ' + error.message
            };
        }
    }

    // Update student information
    static async updateStudent(id, updateData) {
        try {
            // Build dynamic update query
            const fields = [];
            const values = [];
            
            Object.keys(updateData).forEach(key => {
                if (updateData[key] !== undefined) {
                    fields.push(`${key} = ?`);
                    values.push(updateData[key]);
                }
            });
            
            if (fields.length === 0) {
                return { success: false, message: 'No fields to update' };
            }
            
            values.push(id);
            
            const query = `UPDATE students SET ${fields.join(', ')} WHERE id = ?`;
            const [result] = await db.execute(query, values);
            
            if (result.affectedRows === 0) {
                return { success: false, message: 'Student not found' };
            }
            
            return { success: true, message: 'Student updated successfully' };
            
        } catch (error) {
            console.error('Error in updateStudent:', error);
            return { success: false, message: 'Failed to update student: ' + error.message };
        }
    }

    // Delete student
    static async deleteStudent(id) {
        try {
            const [result] = await db.execute('DELETE FROM students WHERE id = ?', [id]);
            
            if (result.affectedRows === 0) {
                return { success: false, message: 'Student not found' };
            }
            
            return { success: true, message: 'Student deleted successfully' };
            
        } catch (error) {
            console.error('Error in deleteStudent:', error);
            return { success: false, message: 'Failed to delete student: ' + error.message };
        }
    }

    // Check seat availability for a department/branch
    static async checkSeatAvailability(branchName) {
        try {
            const [rows] = await db.execute(
                'SELECT remaining_seats FROM departments WHERE name = ?',
                [branchName]
            );
            
            if (rows.length === 0) {
                // If department doesn't exist, create it with default seats
                await this.createDepartment(branchName, 60);
                return true;
            }
            
            return rows[0].remaining_seats > 0;
        } catch (error) {
            console.error('Error in checkSeatAvailability:', error);
            return false;
        }
    }

    // Update department seat count
    static async updateDepartmentSeats(branchName, change) {
        try {
            // Check if department exists, create if not
            const [existingDept] = await db.execute(
                'SELECT * FROM departments WHERE name = ?',
                [branchName]
            );
            
            if (existingDept.length === 0) {
                await this.createDepartment(branchName, 60 + change);
            } else {
                await db.execute(
                    'UPDATE departments SET remaining_seats = remaining_seats + ? WHERE name = ?',
                    [change, branchName]
                );
            }
            
            return { success: true };
        } catch (error) {
            console.error('Error in updateDepartmentSeats:', error);
            return { success: false, message: error.message };
        }
    }

    // Create a new department
    static async createDepartment(name, totalSeats = 60) {
        try {
            await db.execute(
                'INSERT INTO departments (name, total_seats, remaining_seats) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE name = name',
                [name, totalSeats, totalSeats]
            );
            return { success: true };
        } catch (error) {
            console.error('Error in createDepartment:', error);
            return { success: false, message: error.message };
        }
    }

    // Get department statistics
    static async getDepartmentStats() {
        try {
            const [rows] = await db.execute(`
                SELECT 
                    d.name as department,
                    d.total_seats,
                    d.remaining_seats,
                    (d.total_seats - d.remaining_seats) as occupied_seats,
                    COUNT(s.id) as registered_students,
                    COUNT(CASE WHEN s.admission_status = 'Confirmed' THEN 1 END) as confirmed_students,
                    COUNT(CASE WHEN s.admission_status = 'Pending' THEN 1 END) as pending_students
                FROM departments d
                LEFT JOIN students s ON d.name = s.branch_awarded
                GROUP BY d.name, d.total_seats, d.remaining_seats
                ORDER BY d.name
            `);
            
            return rows;
        } catch (error) {
            console.error('Error in getDepartmentStats:', error);
            throw error;
        }
    }

    // Get fee summary
    static async getFeeSummary() {
        try {
            // First check if fee columns exist by describing the table
            const [columns] = await db.execute('DESCRIBE students');
            const columnNames = columns.map(col => col.Field);
            
            const hasFeeColumns = ['tuition_fee', 'development_fee', 'admission_fee', 'scholarship', 'total_fee']
                .every(col => columnNames.includes(col));
            
            if (hasFeeColumns) {
                const [rows] = await db.execute(`
                    SELECT 
                        COUNT(*) as total_students,
                        COALESCE(SUM(tuition_fee), 0) as total_tuition_fees,
                        COALESCE(SUM(development_fee), 0) as total_development_fees,
                        COALESCE(SUM(admission_fee), 0) as total_admission_fees,
                        COALESCE(SUM(scholarship), 0) as total_scholarships,
                        COALESCE(SUM(total_fee), 0) as total_fees,
                        COALESCE(AVG(total_fee), 0) as average_fee,
                        COUNT(CASE WHEN admission_status = 'Confirmed' THEN 1 END) as confirmed_count,
                        COALESCE(SUM(CASE WHEN admission_status = 'Confirmed' THEN total_fee ELSE 0 END), 0) as confirmed_fees
                    FROM students
                `);
                
                return rows[0];
            } else {
                // Return basic summary without fee details if columns don't exist
                const [rows] = await db.execute(`
                    SELECT 
                        COUNT(*) as total_students,
                        0 as total_tuition_fees,
                        0 as total_development_fees,
                        0 as total_admission_fees,
                        0 as total_scholarships,
                        0 as total_fees,
                        0 as average_fee,
                        COUNT(CASE WHEN admission_status = 'Confirmed' THEN 1 END) as confirmed_count,
                        0 as confirmed_fees
                    FROM students
                `);
                
                return rows[0];
            }
        } catch (error) {
            console.error('Error in getFeeSummary:', error);
            
            // Return a basic summary if there's any error
            return {
                total_students: 0,
                total_tuition_fees: 0,
                total_development_fees: 0,
                total_admission_fees: 0,
                total_scholarships: 0,
                total_fees: 0,
                average_fee: 0,
                confirmed_count: 0,
                confirmed_fees: 0
            };
        }
    }

    // Search students by various criteria
    static async searchStudents(searchTerm) {
        try {
            const [rows] = await db.execute(`
                SELECT * FROM students 
                WHERE name LIKE ? 
                   OR email LIKE ? 
                   OR admission_number LIKE ?
                   OR father_name LIKE ?
                ORDER BY created_at DESC
                LIMIT 50
            `, [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]);
            
            return rows;
        } catch (error) {
            console.error('Error in searchStudents:', error);
            throw error;
        }
    }

    // Get students by admission status
    static async getStudentsByStatus(status) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM students WHERE admission_status = ? ORDER BY created_at DESC',
                [status]
            );
            return rows;
        } catch (error) {
            console.error('Error in getStudentsByStatus:', error);
            throw error;
        }
    }

    // Update admin signatures
    static async updateAdminSignatures(studentId, signatureData) {
        try {
            const fields = [];
            const values = [];
            
            if (signatureData.officer_signature) {
                fields.push('officer_signature = ?');
                values.push(signatureData.officer_signature);
            }
            
            if (signatureData.cashier_signature) {
                fields.push('cashier_signature = ?');
                values.push(signatureData.cashier_signature);
            }
            
            if (fields.length === 0) {
                return { success: false, message: 'No signature data provided' };
            }
            
            values.push(studentId);
            
            const query = `UPDATE students SET ${fields.join(', ')} WHERE id = ?`;
            const [result] = await db.execute(query, values);
            
            if (result.affectedRows === 0) {
                return { success: false, message: 'Student not found' };
            }
            
            return { success: true, message: 'Admin signatures updated successfully' };
            
        } catch (error) {
            console.error('Error in updateAdminSignatures:', error);
            return { success: false, message: 'Failed to update signatures: ' + error.message };
        }
    }
}

module.exports = StudentModel;
