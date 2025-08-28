// PDF Controller - Handles PDF generation for admission forms
const StudentModel = require('../models/studentModel');
const path = require('path');
const fs = require('fs-extra');

// Generate admission form PDF with signatures
const generateAdmissionPDF = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid student ID is required'
            });
        }

        // For now, return a message that PDF generation is temporarily unavailable
        return res.status(501).json({
            success: false,
            message: 'PDF generation is temporarily unavailable due to technical issues. Please use browser print functionality instead.',
            alternative: `Visit the admin dashboard to view student details and print using browser`
        });

    } catch (error) {
        console.error('PDF Generation Error:', error);
        
        return res.status(500).json({
            success: false,
            message: 'Failed to generate PDF',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

module.exports = {
    generateAdmissionPDF
};
