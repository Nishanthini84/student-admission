// Admin Controller - handles admin authentication and admin-specific operations
const StudentModel = require('../models/studentModel');

class AdminController {
    // Admin login (hardcoded for demo)
    static async login(req, res) {
        try {
            const { username, password } = req.body;

            // Validate input
            if (!username || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Username and password are required'
                });
            }

            // Hardcoded credentials for demo (in production, use hashed passwords and database)
            const ADMIN_CREDENTIALS = {
                username: 'admin',
                password: 'admin123'
            };

            if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
                // In production, generate and return JWT token
                res.status(200).json({
                    success: true,
                    message: 'Login successful',
                    data: {
                        username: username,
                        role: 'admin',
                        loginTime: new Date().toISOString()
                    }
                });
            } else {
                res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

        } catch (error) {
            console.error('Error in admin login:', error);
            res.status(500).json({
                success: false,
                message: 'Login failed',
                error: error.message
            });
        }
    }

    // Get dashboard statistics
    static async getDashboardStats(req, res) {
        try {
            // Get comprehensive dashboard data
            const [
                departmentStats,
                feeSummary,
                recentStudents
            ] = await Promise.all([
                StudentModel.getStudentsCountByDepartment(),
                StudentModel.getFeeSummary(),
                StudentModel.getAllStudents({ limit: 10 }) // Get last 10 students
            ]);

            // Calculate additional statistics
            const totalSeats = departmentStats.reduce((sum, dept) => sum + dept.total_seats, 0);
            const occupiedSeats = departmentStats.reduce((sum, dept) => sum + dept.admitted_count, 0);
            const availableSeats = totalSeats - occupiedSeats;
            const occupancyRate = ((occupiedSeats / totalSeats) * 100).toFixed(2);

            // Get top departments by admissions
            const topDepartments = departmentStats
                .sort((a, b) => b.admitted_count - a.admitted_count)
                .slice(0, 5);

            res.status(200).json({
                success: true,
                message: 'Dashboard statistics retrieved successfully',
                data: {
                    overview: {
                        totalStudents: feeSummary.total_students || 0,
                        totalSeats: totalSeats,
                        occupiedSeats: occupiedSeats,
                        availableSeats: availableSeats,
                        occupancyRate: parseFloat(occupancyRate),
                        totalFeeCollected: feeSummary.total_fee_collected || 0,
                        averageFee: feeSummary.average_fee || 0,
                        totalScholarships: feeSummary.total_scholarships || 0
                    },
                    departments: departmentStats,
                    topDepartments: topDepartments,
                    recentStudents: recentStudents.slice(0, 10) // Last 10 students
                }
            });

        } catch (error) {
            console.error('Error in getDashboardStats:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve dashboard statistics',
                error: error.message
            });
        }
    }

    // Get admission reports
    static async getAdmissionReports(req, res) {
        try {
            const { type, department, year } = req.query;

            let reportData = {};

            switch (type) {
                case 'department':
                    reportData = await StudentModel.getStudentsCountByDepartment();
                    break;
                
                case 'community':
                    const [communityStats] = await require('../models/db').db.execute(`
                        SELECT 
                            community,
                            COUNT(*) as student_count,
                            SUM(total_fee) as total_fees,
                            AVG(total_fee) as average_fee,
                            SUM(scholarship) as total_scholarships
                        FROM students 
                        GROUP BY community 
                        ORDER BY student_count DESC
                    `);
                    reportData = communityStats;
                    break;

                case 'year':
                    const [yearStats] = await require('../models/db').db.execute(`
                        SELECT 
                            year,
                            COUNT(*) as student_count,
                            SUM(total_fee) as total_fees,
                            AVG(total_fee) as average_fee
                        FROM students 
                        GROUP BY year 
                        ORDER BY year
                    `);
                    reportData = yearStats;
                    break;

                case 'fee':
                    const [feeStats] = await require('../models/db').db.execute(`
                        SELECT 
                            department,
                            COUNT(*) as student_count,
                            SUM(tuition_fee) as total_tuition,
                            SUM(development_fee) as total_development,
                            SUM(admission_fee) as total_admission,
                            SUM(scholarship) as total_scholarships,
                            SUM(total_fee) as total_collected
                        FROM students 
                        GROUP BY department 
                        ORDER BY total_collected DESC
                    `);
                    reportData = feeStats;
                    break;

                default:
                    // Default overview report
                    reportData = {
                        totalStudents: await StudentModel.getAllStudents(),
                        departmentStats: await StudentModel.getStudentsCountByDepartment(),
                        feeSummary: await StudentModel.getFeeSummary()
                    };
            }

            res.status(200).json({
                success: true,
                message: `${type || 'overview'} report retrieved successfully`,
                data: reportData
            });

        } catch (error) {
            console.error('Error in getAdmissionReports:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to retrieve admission reports',
                error: error.message
            });
        }
    }

    // Bulk operations (for admin use)
    static async bulkUpdateFees(req, res) {
        try {
            const { department, updates } = req.body;

            if (!department || !updates) {
                return res.status(400).json({
                    success: false,
                    message: 'Department and updates are required'
                });
            }

            // Build update query
            const updateFields = [];
            const updateValues = [];

            if (updates.tuition_fee !== undefined) {
                updateFields.push('tuition_fee = ?');
                updateValues.push(parseFloat(updates.tuition_fee) || 0);
            }
            if (updates.development_fee !== undefined) {
                updateFields.push('development_fee = ?');
                updateValues.push(parseFloat(updates.development_fee) || 0);
            }
            if (updates.admission_fee !== undefined) {
                updateFields.push('admission_fee = ?');
                updateValues.push(parseFloat(updates.admission_fee) || 0);
            }
            if (updates.scholarship !== undefined) {
                updateFields.push('scholarship = ?');
                updateValues.push(parseFloat(updates.scholarship) || 0);
            }

            if (updateFields.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No valid updates provided'
                });
            }

            updateValues.push(department);

            const [result] = await require('../models/db').db.execute(
                `UPDATE students SET ${updateFields.join(', ')} WHERE department = ?`,
                updateValues
            );

            res.status(200).json({
                success: true,
                message: `Bulk update completed for ${result.affectedRows} students in ${department}`,
                data: {
                    affectedRows: result.affectedRows,
                    department: department,
                    updates: updates
                }
            });

        } catch (error) {
            console.error('Error in bulkUpdateFees:', error);
            res.status(500).json({
                success: false,
                message: 'Bulk update failed',
                error: error.message
            });
        }
    }
}

module.exports = AdminController;
