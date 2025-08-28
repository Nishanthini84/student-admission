// Admin Routes - API endpoints for admin operations with signature support
const express = require('express');
const AdminController = require('../controllers/adminController');
const StudentModel = require('../models/studentModel');
const { uploadAdminSignatures, handleUploadError } = require('../middleware/upload');
const emailService = require('../services/emailService');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// POST /api/admin/login - Admin login
router.post('/login', AdminController.login);

// GET /api/admin/dashboard - Get dashboard statistics
router.get('/dashboard', AdminController.getDashboardStats);

// GET /api/admin/students - Get all students for admin panel
router.get('/students', async (req, res) => {
    try {
        const students = await StudentModel.getAllStudents();
        res.status(200).json({
            success: true,
            message: 'Students retrieved successfully',
            data: students
        });
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching students',
            error: error.message
        });
    }
});

// GET /api/admin/seats - Get seat availability
router.get('/seats', async (req, res) => {
    try {
        const { db } = require('../models/db');
        const [rows] = await db.execute(`
            SELECT 
                name,
                total_seats,
                remaining_seats,
                (total_seats - remaining_seats) as occupied_seats
            FROM departments 
            ORDER BY name
        `);
        
        res.status(200).json({
            success: true,
            message: 'Seat availability retrieved successfully',
            data: rows
        });
    } catch (error) {
        console.error('Error fetching seat availability:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching seat availability',
            error: error.message
        });
    }
});

// POST /api/admin/signature/:id - Upload admin signatures (officer/cashier)
router.post('/signature/:id', uploadAdminSignatures, handleUploadError, async (req, res) => {
    try {
        const { id } = req.params;
        const { type } = req.body;
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid student ID is required'
            });
        }

        if (!type || !['officer', 'cashier'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Valid signature type is required (officer or cashier)'
            });
        }

        if (!req.files || !req.files.signature || req.files.signature.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Signature file is required'
            });
        }

        const signatureFile = req.files.signature[0];
        const signatureData = {};
        
        if (type === 'officer') {
            signatureData.officer_signature = signatureFile.filename;
        } else if (type === 'cashier') {
            signatureData.cashier_signature = signatureFile.filename;
        }

        // Update student with signature
        const result = await StudentModel.updateStudent(id, signatureData);
        
        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Student not found or update failed'
            });
        }

        res.status(200).json({
            success: true,
            message: `${type} signature uploaded successfully`,
            data: {
                studentId: id,
                signatureType: type,
                filename: signatureFile.filename
            }
        });

    } catch (error) {
        console.error('Error updating admin signatures:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update signatures',
            error: error.message
        });
    }
});

// POST /api/admin/confirm/:id - Confirm admission
router.post('/confirm/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid student ID is required'
            });
        }

        // Get student details
        const student = await StudentModel.getStudentById(id);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        if (student.admission_status === 'Confirmed') {
            return res.status(400).json({
                success: false,
                message: 'Student admission is already confirmed'
            });
        }

        // Check if department has available seats
        const db = require('../models/db');
        const [deptRows] = await db.execute(
            'SELECT remaining_seats FROM departments WHERE name = ?',
            [student.department]
        );

        if (!deptRows[0] || deptRows[0].remaining_seats <= 0) {
            return res.status(400).json({
                success: false,
                message: 'No seats available in this department'
            });
        }

        // Start transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Update student status to confirmed
            await connection.execute(
                'UPDATE students SET admission_status = ? WHERE id = ?',
                ['Confirmed', id]
            );

            // Reduce remaining seats in department
            await connection.execute(
                'UPDATE departments SET remaining_seats = remaining_seats - 1 WHERE name = ?',
                [student.department]
            );

            // Commit transaction
            await connection.commit();
            connection.release();

            // Send confirmation email
            try {
                await emailService.sendAdmissionConfirmation(student.email, {
                    name: student.name,
                    department: student.department,
                    studentId: student.id
                });
            } catch (emailError) {
                console.error('Email sending failed:', emailError);
                // Don't fail the whole operation if email fails
            }

            res.status(200).json({
                success: true,
                message: 'Admission confirmed successfully and email sent',
                data: {
                    studentId: id,
                    studentName: student.name,
                    department: student.department
                }
            });

        } catch (transactionError) {
            await connection.rollback();
            connection.release();
            throw transactionError;
        }

    } catch (error) {
        console.error('Error confirming admission:', error);
        res.status(500).json({
            success: false,
            message: 'Error confirming admission',
            error: error.message
        });
    }
});

module.exports = router;
