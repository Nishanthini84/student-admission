// Student Controller - Handles all student-related operations with signature and email support
const StudentModel = require('../models/studentModel');
const EmailService = require('../services/emailService');
const fs = require('fs-extra');
const path = require('path');

const emailService = new EmailService();

class StudentController {
    // Register a new student with signatures and email notification
    static async registerStudent(req, res) {
        try {
            console.log('📝 Student registration request received');
            
            // Extract form data
            const studentData = {
                admission_number: req.body.admission_number,
                admission_date: req.body.admission_date,
                name: req.body.name,
                father_name: req.body.father_name,
                father_occupation: req.body.father_occupation,
                family_income: req.body.family_income || 0,
                gender: req.body.gender,
                community: req.body.community,
                caste: req.body.caste,
                student_type: req.body.student_type,
                address: req.body.address,
                district: req.body.district,
                state: req.body.state,
                pin_code: req.body.pin_code,
                father_phone: req.body.father_phone,
                mother_phone: req.body.mother_phone,
                student_phone: req.body.student_phone,
                email: req.body.email,
                degree: req.body.degree || 'B.E / B.Tech',
                selected_branches: req.body.selected_branches,
                branch_awarded: req.body.branch_awarded,
                seat_type: req.body.seat_type,
                admission_type: req.body.admission_type,
                govt_eligible: req.body.govt_eligible,
                first_graduate: req.body.first_graduate,
                
                // Academic Details HSC
                tamil_hsc: req.body.tamil_hsc || 0,
                english_hsc: req.body.english_hsc || 0,
                physics_hsc: req.body.physics_hsc || 0,
                chemistry_hsc: req.body.chemistry_hsc || 0,
                maths_hsc: req.body.maths_hsc || 0,
                cs_bio_hsc: req.body.cs_bio_hsc || 0,
                
                // Academic Details SSLC
                tamil_sslc: req.body.tamil_sslc || 0,
                english_sslc: req.body.english_sslc || 0,
                physics_sslc: req.body.physics_sslc || 0,
                chemistry_sslc: req.body.chemistry_sslc || 0,
                maths_sslc: req.body.maths_sslc || 0,
                cs_bio_sslc: req.body.cs_bio_sslc || 0,
                
                // Last Studied Details
                school_name: req.body.school_name,
                reg_no: req.body.reg_no,
                course_type: req.body.course_type,
                date_of_birth: req.body.date_of_birth,
                medium_of_study: req.body.medium_of_study,
                year_of_passing: req.body.year_of_passing,
                
                // Signature file paths (handled by multer middleware)
                student_signature: req.files && req.files['student_signature'] ? req.files['student_signature'][0].path : null,
                parent_signature: req.files && req.files['parent_signature'] ? req.files['parent_signature'][0].path : null
            };

            // Validate required fields
            if (!studentData.name || !studentData.email || !studentData.gender) {
                return res.status(400).json({
                    success: false,
                    message: 'Name, email, and gender are required fields'
                });
            }

            // Check if email already exists
            const existingStudent = await StudentModel.getStudentByEmail(studentData.email);
            if (existingStudent) {
                return res.status(400).json({
                    success: false,
                    message: 'A student with this email already exists'
                });
            }

            // Check seat availability for selected branch
            if (studentData.branch_awarded) {
                const hasAvailableSeats = await StudentModel.checkSeatAvailability(studentData.branch_awarded);
                if (!hasAvailableSeats) {
                    return res.status(400).json({
                        success: false,
                        message: `No available seats for ${studentData.branch_awarded} department`
                    });
                }
            }

            // Register student in database
            const result = await StudentModel.createStudent(studentData);
            
            if (result.success) {
                console.log('✅ Student registered successfully:', result.studentId);
                
                // Send welcome email
                try {
                    const emailResult = await emailService.sendWelcomeEmail({
                        ...studentData,
                        id: result.studentId
                    });
                    console.log('📧 Welcome email sent:', emailResult.success);
                } catch (emailError) {
                    console.warn('⚠️  Welcome email failed:', emailError.message);
                    // Don't fail the registration if email fails
                }

                // Update department seat count
                if (studentData.branch_awarded) {
                    await StudentModel.updateDepartmentSeats(studentData.branch_awarded, -1);
                }

                res.status(201).json({
                    success: true,
                    message: 'Student registered successfully',
                    studentId: result.studentId,
                    admissionNumber: studentData.admission_number
                });
            } else {
                throw new Error(result.message || 'Failed to register student');
            }
            
        } catch (error) {
            console.error('Error in registerStudent:', error);
            
            // Clean up uploaded files on error
            if (req.files) {
                Object.values(req.files).flat().forEach(file => {
                    fs.unlink(file.path).catch(err => console.warn('File cleanup error:', err));
                });
            }
            
            res.status(500).json({
                success: false,
                message: 'Error registering student: ' + error.message
            });
        }
    }

    // Get all students with optional filters
    static async getAllStudents(req, res) {
        try {
            const filters = {};
            
            // Extract query parameters for filtering
            if (req.query.branch_awarded) filters.branch_awarded = req.query.branch_awarded;
            if (req.query.year) filters.year = parseInt(req.query.year);
            if (req.query.community) filters.community = req.query.community;
            if (req.query.admission_status) filters.admission_status = req.query.admission_status;

            const students = await StudentModel.getAllStudents(filters);
            
            // Add signature URLs to response
            const studentsWithUrls = students.map(student => ({
                ...student,
                student_signature_url: student.student_signature ? `/uploads/signatures/${path.basename(student.student_signature)}` : null,
                parent_signature_url: student.parent_signature ? `/uploads/signatures/${path.basename(student.parent_signature)}` : null,
                officer_signature_url: student.officer_signature ? `/uploads/signatures/${path.basename(student.officer_signature)}` : null,
                cashier_signature_url: student.cashier_signature ? `/uploads/signatures/${path.basename(student.cashier_signature)}` : null
            }));
            
            res.status(200).json({
                success: true,
                message: 'Students retrieved successfully',
                data: studentsWithUrls,
                count: studentsWithUrls.length
            });
        } catch (error) {
            console.error('Error in getAllStudents controller:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve students',
                error: error.message
            });
        }
    }

    // Get student by ID
    static async getStudentById(req, res) {
        try {
            const { id } = req.params;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid student ID is required'
                });
            }

            const student = await StudentModel.getStudentById(id);
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            // Add signature URLs
            const studentWithUrls = {
                ...student,
                student_signature_url: student.student_signature ? `/uploads/signatures/${path.basename(student.student_signature)}` : null,
                parent_signature_url: student.parent_signature ? `/uploads/signatures/${path.basename(student.parent_signature)}` : null,
                officer_signature_url: student.officer_signature ? `/uploads/signatures/${path.basename(student.officer_signature)}` : null,
                cashier_signature_url: student.cashier_signature ? `/uploads/signatures/${path.basename(student.cashier_signature)}` : null
            };

            res.status(200).json({
                success: true,
                message: 'Student retrieved successfully',
                data: studentWithUrls
            });
        } catch (error) {
            console.error('Error in getStudentById:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve student',
                error: error.message
            });
        }
    }

    // Update student information
    static async updateStudent(req, res) {
        try {
            const { id } = req.params;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid student ID is required'
                });
            }

            // Check if student exists
            const existingStudent = await StudentModel.getStudentById(id);
            if (!existingStudent) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            const updateData = { ...req.body };
            delete updateData.id; // Don't allow ID updates

            const result = await StudentModel.updateStudent(id, updateData);
            
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: 'Student updated successfully'
                });
            } else {
                throw new Error(result.message || 'Failed to update student');
            }
            
        } catch (error) {
            console.error('Error in updateStudent:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to update student',
                error: error.message
            });
        }
    }

    // Delete student
    static async deleteStudent(req, res) {
        try {
            const { id } = req.params;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid student ID is required'
                });
            }

            // Get student data to clean up files
            const student = await StudentModel.getStudentById(id);
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            const result = await StudentModel.deleteStudent(id);
            
            if (result.success) {
                // Clean up signature files
                const signatureFiles = [
                    student.student_signature,
                    student.parent_signature,
                    student.officer_signature,
                    student.cashier_signature
                ].filter(Boolean);

                signatureFiles.forEach(filePath => {
                    fs.unlink(filePath).catch(err => 
                        console.warn('File cleanup warning:', err.message)
                    );
                });

                res.status(200).json({
                    success: true,
                    message: 'Student deleted successfully'
                });
            } else {
                throw new Error(result.message || 'Failed to delete student');
            }
            
        } catch (error) {
            console.error('Error in deleteStudent:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to delete student',
                error: error.message
            });
        }
    }

    // Confirm admission and send email
    static async confirmAdmission(req, res) {
        try {
            const { id } = req.params;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid student ID is required'
                });
            }

            // Get student data
            const student = await StudentModel.getStudentById(id);
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            // Update admission status to confirmed
            const updateResult = await StudentModel.updateStudent(id, {
                admission_status: 'Confirmed'
            });
            
            if (!updateResult.success) {
                throw new Error('Failed to update admission status');
            }

            // Send confirmation email
            try {
                const emailResult = await emailService.sendAdmissionConfirmation(student);
                console.log('📧 Admission confirmation email sent:', emailResult.success);
                
                res.status(200).json({
                    success: true,
                    message: 'Admission confirmed successfully and email sent to student',
                    emailSent: emailResult.success
                });
            } catch (emailError) {
                console.warn('⚠️  Confirmation email failed:', emailError.message);
                
                res.status(200).json({
                    success: true,
                    message: 'Admission confirmed successfully, but email notification failed',
                    emailSent: false,
                    emailError: emailError.message
                });
            }
            
        } catch (error) {
            console.error('Error in confirmAdmission:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to confirm admission',
                error: error.message
            });
        }
    }

    // Upload admin signatures (officer/cashier)
    static async uploadAdminSignatures(req, res) {
        try {
            const { id } = req.params;
            
            if (!id || isNaN(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid student ID is required'
                });
            }

            // Check if student exists
            const student = await StudentModel.getStudentById(id);
            if (!student) {
                return res.status(404).json({
                    success: false,
                    message: 'Student not found'
                });
            }

            const updateData = {};
            
            // Add signature file paths if uploaded
            if (req.files) {
                if (req.files['officer_signature']) {
                    updateData.officer_signature = req.files['officer_signature'][0].path;
                }
                if (req.files['cashier_signature']) {
                    updateData.cashier_signature = req.files['cashier_signature'][0].path;
                }
            }

            if (Object.keys(updateData).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No signature files uploaded'
                });
            }

            const result = await StudentModel.updateStudent(id, updateData);
            
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: 'Admin signatures uploaded successfully',
                    uploadedSignatures: Object.keys(updateData)
                });
            } else {
                throw new Error(result.message || 'Failed to upload signatures');
            }
            
        } catch (error) {
            console.error('Error in uploadAdminSignatures:', error);
            
            // Clean up uploaded files on error
            if (req.files) {
                Object.values(req.files).flat().forEach(file => {
                    fs.unlink(file.path).catch(err => console.warn('File cleanup error:', err));
                });
            }
            
            res.status(500).json({
                success: false,
                message: 'Failed to upload admin signatures',
                error: error.message
            });
        }
    }

    // Get department statistics
    static async getDepartmentStats(req, res) {
        try {
            const stats = await StudentModel.getDepartmentStats();
            
            res.status(200).json({
                success: true,
                message: 'Department statistics retrieved successfully',
                data: stats
            });
        } catch (error) {
            console.error('Error in getDepartmentStats:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve department statistics',
                error: error.message
            });
        }
    }

    // Get fee summary
    static async getFeeSummary(req, res) {
        try {
            const summary = await StudentModel.getFeeSummary();
            
            res.status(200).json({
                success: true,
                message: 'Fee summary retrieved successfully',
                data: summary
            });
        } catch (error) {
            console.error('Error in getFeeSummary:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve fee summary',
                error: error.message
            });
        }
    }
}

module.exports = StudentController;
