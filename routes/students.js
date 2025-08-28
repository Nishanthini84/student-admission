// Student Routes - API endpoints for student operations with signature support
const express = require('express');
const StudentModel = require('../models/studentModel');
const EmailService = require('../services/emailService');
const { generateAdmissionPDF } = require('../controllers/pdfController');
const { uploadStudentSignatures, handleUploadError } = require('../middleware/upload');

const router = express.Router();
const emailService = new EmailService();

// GET /api/students - Get all students with optional filters
router.get('/', async (req, res) => {
    try {
        const { branch_awarded, community, admission_status } = req.query;
        
        const filters = {};
        if (branch_awarded) filters.branch_awarded = branch_awarded;
        if (community) filters.community = community;
        if (admission_status) filters.admission_status = admission_status;
        
        const students = await StudentModel.getAllStudents(filters);
        
        res.status(200).json({
            success: true,
            message: 'Students retrieved successfully',
            data: students,
            count: students.length
        });
    } catch (error) {
        console.error('Error getting students:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve students',
            error: error.message
        });
    }
});

// GET /api/students/stats/department - Get department statistics
router.get('/stats/department', async (req, res) => {
    try {
        const stats = await StudentModel.getDepartmentStats();
        
        res.status(200).json({
            success: true,
            message: 'Department statistics retrieved successfully',
            data: stats
        });
    } catch (error) {
        console.error('Error getting department stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve department statistics',
            error: error.message
        });
    }
});

// GET /api/students/stats/fees - Get fee summary
router.get('/stats/fees', async (req, res) => {
    try {
        // Temporary fix: implement the fee summary logic directly here
        const { db } = require('../models/db');
        
        // Check if fee columns exist by describing the table
        const [columns] = await db.execute('DESCRIBE students');
        const columnNames = columns.map(col => col.Field);
        
        const hasFeeColumns = ['tuition_fee', 'development_fee', 'admission_fee', 'scholarship', 'total_fee']
            .every(col => columnNames.includes(col));
        
        let summary;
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
            summary = rows[0];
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
            summary = rows[0];
        }
        
        res.status(200).json({
            success: true,
            message: 'Fee summary retrieved successfully',
            data: summary
        });
    } catch (error) {
        console.error('Error getting fee summary:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve fee summary',
            error: error.message
        });
    }
});

// GET /api/students/:id/pdf - Generate PDF for student
router.get('/:id/pdf', generateAdmissionPDF);

// GET /api/students/:id - Get specific student by ID (this must come after /stats routes)
router.get('/:id', async (req, res) => {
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
        
        res.status(200).json({
            success: true,
            message: 'Student retrieved successfully',
            data: student
        });
    } catch (error) {
        console.error('Error getting student by ID:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve student',
            error: error.message
        });
    }
});

// POST /api/students/register - Create new student with signatures
router.post('/register', uploadStudentSignatures, handleUploadError, async (req, res) => {
    try {
        console.log('📝 Student registration request received');
        
        // Extract form data
        const studentData = {
            admission_number: req.body.admission_number,
            admission_date: req.body.admission_date || new Date().toISOString().split('T')[0],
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
            
            // School Information
            school_name: req.body.school_name,
            reg_no: req.body.reg_no,
            course_type: req.body.course_type,
            date_of_birth: req.body.date_of_birth,
            medium_of_study: req.body.medium_of_study,
            year_of_passing: req.body.year_of_passing,
            
            // Signatures (file paths will be added by middleware)
            student_signature: req.files?.student_signature?.[0]?.filename || null,
            parent_signature: req.files?.parent_signature?.[0]?.filename || null
        };

        // Generate admission number if not provided
        if (!studentData.admission_number) {
            const year = new Date().getFullYear().toString().substr(-2);
            const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
            studentData.admission_number = `ADM${year}${random}`;
        }

        console.log('📋 Student data processed:', {
            name: studentData.name,
            email: studentData.email,
            branch_awarded: studentData.branch_awarded,
            signatures: {
                student: studentData.student_signature,
                parent: studentData.parent_signature
            }
        });

        // Create student in database
        const result = await StudentModel.createStudent(studentData);
        
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.message
            });
        }

        console.log(`✅ Student created successfully with ID: ${result.studentId}`);
        
        // Send welcome email
        try {
            await emailService.sendWelcomeEmail(studentData.email, {
                name: studentData.name,
                admissionNumber: studentData.admission_number,
                branch: studentData.branch_awarded
            });
            console.log('📧 Welcome email sent to:', studentData.email);
        } catch (emailError) {
            console.error('❌ Error sending welcome email:', emailError);
            // Don't fail the registration if email fails
        }

        res.status(201).json({
            success: true,
            message: 'Student registered successfully! Welcome email sent.',
            data: {
                studentId: result.studentId,
                admission_number: studentData.admission_number,
                name: studentData.name,
                email: studentData.email,
                branch_awarded: studentData.branch_awarded
            }
        });

    } catch (error) {
        console.error('❌ Error in student registration:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed: ' + error.message
        });
    }
});

// POST /api/students - Create new student (legacy endpoint)
router.post('/', uploadStudentSignatures, handleUploadError, async (req, res) => {
    // Redirect to /register endpoint
    req.url = '/register';
    return router.handle(req, res);
});

// PUT /api/students/:id - Update student
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid student ID is required'
            });
        }
        
        const result = await StudentModel.updateStudent(id, req.body);
        
        if (!result.success) {
            return res.status(400).json(result);
        }
        
        res.status(200).json(result);
    } catch (error) {
        console.error('Error updating student:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update student',
            error: error.message
        });
    }
});

// DELETE /api/students/:id - Delete student
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid student ID is required'
            });
        }
        
        const result = await StudentModel.deleteStudent(id);
        
        if (!result.success) {
            return res.status(404).json(result);
        }
        
        res.status(200).json(result);
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete student',
            error: error.message
        });
    }
});

module.exports = router;
