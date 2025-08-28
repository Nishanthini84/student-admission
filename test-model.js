// Test file to check StudentModel import
try {
    const StudentModel = require('./models/studentModel');
    console.log('Import successful');
    console.log('Type:', typeof StudentModel);
    console.log('Constructor name:', StudentModel.constructor.name);
    console.log('Is function?', typeof StudentModel === 'function');
    console.log('Has getFeeSummary?', typeof StudentModel.getFeeSummary);
    
    if (typeof StudentModel === 'function') {
        console.log('Static methods:', Object.getOwnPropertyNames(StudentModel));
        console.log('Prototype methods:', Object.getOwnPropertyNames(StudentModel.prototype));
    }
} catch (error) {
    console.error('Error importing StudentModel:', error.message);
}
