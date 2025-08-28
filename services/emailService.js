// Email Service - Handles email notifications for admission confirmations
const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        // Configure email transporter
        this.transporter = nodemailer.createTransport({
            // For development: use Gmail SMTP (replace with your SMTP settings)
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER || 'your-email@gmail.com',
                pass: process.env.EMAIL_PASS || 'your-app-password'
            }
        });
        
        // For production, use services like SendGrid, AWS SES, etc.
        // Example SendGrid configuration:
        /*
        this.transporter = nodemailer.createTransporter({
            host: 'smtp.sendgrid.net',
            port: 587,
            secure: false,
            auth: {
                user: 'apikey',
                pass: process.env.SENDGRID_API_KEY
            }
        });
        */
    }

    async sendAdmissionConfirmation(email, studentData) {
        try {
            const mailOptions = {
                from: process.env.EMAIL_FROM || 'admissions@kongunadu.edu.in',
                to: email,
                subject: 'Admission Confirmation - Kongunadu College of Engineering & Technology',
                html: this.generateAdmissionConfirmationHTML(studentData),
                text: this.generateAdmissionConfirmationText(studentData)
            };

            const result = await this.transporter.sendMail(mailOptions);
            console.log('✅ Admission confirmation email sent:', result.messageId);
            return { success: true, messageId: result.messageId };
            
        } catch (error) {
            console.error('❌ Error sending admission confirmation email:', error);
            return { success: false, error: error.message };
        }
    }

    async sendWelcomeEmail(studentData) {
        try {
            const mailOptions = {
                from: process.env.EMAIL_FROM || 'admissions@kongunadu.edu.in',
                to: studentData.email,
                subject: 'Welcome to Kongunadu College of Engineering & Technology',
                html: this.generateWelcomeHTML(studentData),
                text: this.generateWelcomeText(studentData)
            };

            const result = await this.transporter.sendMail(mailOptions);
            console.log('✅ Welcome email sent:', result.messageId);
            return { success: true, messageId: result.messageId };
            
        } catch (error) {
            console.error('❌ Error sending welcome email:', error);
            return { success: false, error: error.message };
        }
    }

    generateAdmissionConfirmationHTML(student) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Admission Confirmation</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #2c5530; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .student-info { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
                .footer { background: #2c5530; color: white; padding: 15px; text-align: center; font-size: 12px; }
                .status-confirmed { color: #28a745; font-weight: bold; }
                .important { background: #fff3cd; border: 1px solid #ffeaa7; padding: 10px; border-radius: 5px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>KONGUNADU COLLEGE OF ENGINEERING & TECHNOLOGY</h1>
                    <p>[Autonomous]</p>
                    <p>Admission Confirmation</p>
                </div>
                
                <div class="content">
                    <h2>🎉 Congratulations ${student.name}!</h2>
                    <p>We are pleased to inform you that your admission application has been <span class="status-confirmed">CONFIRMED</span>.</p>
                    
                    <div class="student-info">
                        <h3>Student Details:</h3>
                        <p><strong>Name:</strong> ${student.name}</p>
                        <p><strong>Admission Number:</strong> ${student.admission_number || student.id}</p>
                        <p><strong>Email:</strong> ${student.email}</p>
                        <p><strong>Department:</strong> ${student.branch_awarded || student.selected_branches || 'To be assigned'}</p>
                        <p><strong>Admission Type:</strong> ${student.admission_type || 'I Year'}</p>
                        <p><strong>Seat Type:</strong> ${student.seat_type || 'To be confirmed'}</p>
                        <p><strong>Confirmation Date:</strong> ${new Date().toLocaleDateString()}</p>
                    </div>
                    
                    <div class="important">
                        <h3>📋 Next Steps:</h3>
                        <ul>
                            <li>Please report to the college on the specified date for document verification</li>
                            <li>Bring all original certificates and documents</li>
                            <li>Complete the fee payment as per the fee structure</li>
                            <li>Attend the orientation program</li>
                        </ul>
                    </div>
                    
                    <div class="important">
                        <h3>📞 Contact Information:</h3>
                        <p><strong>Phone:</strong> +91-XXX-XXX-XXXX</p>
                        <p><strong>Email:</strong> admissions@kongunadu.edu.in</p>
                        <p><strong>Address:</strong> Namakkal - Trichy Main Road, Thottiyam (Po), Thottiam Taluk, Trichy Dt. 621 215</p>
                    </div>
                </div>
                
                <div class="footer">
                    <p>This is an automated email from Kongunadu College of Engineering & Technology</p>
                    <p>Please do not reply to this email. For queries, contact: admissions@kongunadu.edu.in</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    generateAdmissionConfirmationText(student) {
        return `
KONGUNADU COLLEGE OF ENGINEERING & TECHNOLOGY
[Autonomous]
Admission Confirmation

Congratulations ${student.name}!

We are pleased to inform you that your admission application has been CONFIRMED.

Student Details:
- Name: ${student.name}
- Admission Number: ${student.admission_number || student.id}
- Email: ${student.email}
- Department: ${student.branch_awarded || student.selected_branches || 'To be assigned'}
- Admission Type: ${student.admission_type || 'I Year'}
- Seat Type: ${student.seat_type || 'To be confirmed'}
- Confirmation Date: ${new Date().toLocaleDateString()}

Next Steps:
1. Please report to the college on the specified date for document verification
2. Bring all original certificates and documents
3. Complete the fee payment as per the fee structure
4. Attend the orientation program

Contact Information:
Phone: +91-XXX-XXX-XXXX
Email: admissions@kongunadu.edu.in
Address: Namakkal - Trichy Main Road, Thottiyam (Po), Thottiam Taluk, Trichy Dt. 621 215

This is an automated email from Kongunadu College of Engineering & Technology
Please do not reply to this email. For queries, contact: admissions@kongunadu.edu.in
        `;
    }

    generateWelcomeHTML(student) {
        return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Welcome to Kongunadu College</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #2c5530; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; }
                .welcome-message { background: #e8f5e8; padding: 20px; border-radius: 5px; margin: 15px 0; }
                .footer { background: #2c5530; color: white; padding: 15px; text-align: center; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to Kongunadu College</h1>
                    <p>Your Engineering Journey Begins Here</p>
                </div>
                
                <div class="content">
                    <div class="welcome-message">
                        <h2>Welcome ${student.name}!</h2>
                        <p>Thank you for submitting your application to Kongunadu College of Engineering & Technology. We have received your application successfully.</p>
                        <p><strong>Application Number:</strong> ${student.admission_number || student.id}</p>
                        <p><strong>Submission Date:</strong> ${new Date().toLocaleDateString()}</p>
                    </div>
                    
                    <h3>What happens next?</h3>
                    <ul>
                        <li>Our admissions team will review your application</li>
                        <li>You will receive an email notification about the admission decision</li>
                        <li>If selected, you'll receive confirmation and further instructions</li>
                    </ul>
                    
                    <p>We appreciate your interest in Kongunadu College and look forward to potentially welcoming you to our campus.</p>
                </div>
                
                <div class="footer">
                    <p>Kongunadu College of Engineering & Technology</p>
                    <p>admissions@kongunadu.edu.in</p>
                </div>
            </div>
        </body>
        </html>
        `;
    }

    generateWelcomeText(student) {
        return `
Welcome to Kongunadu College of Engineering & Technology

Dear ${student.name},

Thank you for submitting your application to Kongunadu College of Engineering & Technology. We have received your application successfully.

Application Details:
- Application Number: ${student.admission_number || student.id}
- Submission Date: ${new Date().toLocaleDateString()}

What happens next?
1. Our admissions team will review your application
2. You will receive an email notification about the admission decision
3. If selected, you'll receive confirmation and further instructions

We appreciate your interest in Kongunadu College and look forward to potentially welcoming you to our campus.

Best regards,
Admissions Team
Kongunadu College of Engineering & Technology
admissions@kongunadu.edu.in
        `;
    }

    async verifyEmailConfiguration() {
        try {
            await this.transporter.verify();
            console.log('✅ Email configuration verified successfully');
            return true;
        } catch (error) {
            console.error('❌ Email configuration error:', error.message);
            return false;
        }
    }
}

module.exports = EmailService;
