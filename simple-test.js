// Simple test without database
console.log('Testing StudentModel import...');

try {
    console.log('Before require...');
    const StudentModel = require('./models/studentModel');
    console.log('After require - success!');
    console.log('StudentModel type:', typeof StudentModel);
} catch (error) {
    console.log('Error during require:', error.message);
    console.log('Stack:', error.stack);
}
