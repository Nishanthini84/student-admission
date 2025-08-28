// File Upload Middleware for Digital Signatures
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'signatures');
fs.ensureDirSync(uploadsDir);

// Storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        // Create unique filename: signatureType_studentId_timestamp.ext
        const studentId = req.params.id || req.body.studentId || 'temp';
        const signatureType = req.body.type || file.fieldname || 'signature';
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `${signatureType}_${studentId}_${uniqueSuffix}${ext}`);
    }
});

// File filter to allow only images
const fileFilter = (req, file, cb) => {
    // Check file type
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only PNG and JPG formats are allowed for signatures'), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024, // 1MB limit
        files: 4 // Maximum 4 files (student, parent, officer, cashier signatures)
    },
    fileFilter: fileFilter
});

// Middleware for student registration (student + parent signatures)
const uploadStudentSignatures = upload.fields([
    { name: 'studentSignature', maxCount: 1 },
    { name: 'parentSignature', maxCount: 1 }
]);

// Middleware for admin signatures (officer + cashier)
const uploadAdminSignatures = upload.fields([
    { name: 'signature', maxCount: 1 }
]);

// Single signature upload
const uploadSingleSignature = upload.single('signature');

// Error handling middleware
const handleUploadError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File size too large. Maximum size allowed is 1MB.',
                error: 'FILE_SIZE_LIMIT'
            });
        } else if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                message: 'Too many files uploaded.',
                error: 'FILE_COUNT_LIMIT'
            });
        } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                message: 'Unexpected file field.',
                error: 'UNEXPECTED_FILE'
            });
        }
    } else if (error.message.includes('Only PNG and JPG formats')) {
        return res.status(400).json({
            success: false,
            message: error.message,
            error: 'INVALID_FILE_TYPE'
        });
    }

    return res.status(500).json({
        success: false,
        message: 'File upload error: ' + error.message,
        error: 'UPLOAD_ERROR'
    });
};

// Utility function to delete file
const deleteFile = async (filePath) => {
    try {
        if (filePath && await fs.pathExists(filePath)) {
            await fs.unlink(filePath);
            console.log(`Deleted file: ${filePath}`);
        }
    } catch (error) {
        console.error(`Error deleting file ${filePath}:`, error);
    }
};

// Utility function to get file URL
const getFileUrl = (req, filename) => {
    if (!filename) return null;
    return `${req.protocol}://${req.get('host')}/uploads/signatures/${filename}`;
};

module.exports = {
    uploadStudentSignatures,
    uploadAdminSignatures,
    uploadSingleSignature,
    handleUploadError,
    deleteFile,
    getFileUrl,
    uploadsDir
};
