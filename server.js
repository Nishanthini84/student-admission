// Student Admission & Fee Management System - Main Server
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import database configuration
const { testConnection, initializeDatabase } = require('./models/db');

// Import routes
const studentRoutes = require('./routes/students');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5003;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Serve uploaded files (signatures)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/students', studentRoutes);
app.use('/api/admin', adminRoutes);

// Root route - serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'API endpoint not found',
        path: req.path
    });
});

// Serve admin.html for admin routes
app.get('/admin*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Global Error Handler:', error);
    
    res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
});

// Handle 404 for non-API routes - serve index.html for client-side routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize database and start server
async function startServer() {
    try {
        console.log('🔍 Testing database connection...');
        const dbConnected = await testConnection();
        
        if (!dbConnected) {
            console.error('❌ Database connection failed. Server cannot start.');
            process.exit(1);
        }

        console.log('🛠️  Initializing database tables...');
        await initializeDatabase();

        // Start the server
        app.listen(PORT, () => {
            console.log('✅ Student Admission & Fee Management System');
            console.log('🚀 Server running on http://localhost:' + PORT);
            console.log('📝 Registration form: http://localhost:' + PORT);
            console.log('👨‍💼 Admin panel: http://localhost:' + PORT + '/admin.html');
            console.log('🔧 Health check: http://localhost:' + PORT + '/health');
            console.log('📊 API endpoints:');
            console.log('   - GET  /api/students (Get all students)');
            console.log('   - POST /api/students (Register new student)');
            console.log('   - PUT  /api/students/:id (Update student)');
            console.log('   - DELETE /api/students/:id (Delete student)');
            console.log('   - GET  /api/students/stats/department (Department stats)');
            console.log('   - GET  /api/students/stats/fees (Fee summary)');
            console.log('   - POST /api/admin/login (Admin login)');
            console.log('   - GET  /api/admin/dashboard (Dashboard stats)');
            console.log('===============================================');
        });

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('🔄 SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🔄 SIGINT received, shutting down gracefully');
    process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('💥 Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

// Start the server
startServer();
