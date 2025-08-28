# Student Admission & Fee Management System

A full-stack web application built with Node.js, Express, and MySQL for managing student admissions and fee collection.

## Features

- **Student Registration**: Complete student admission form with validation
- **Department Management**: Course selection with seat limits
- **Admin Panel**: Administrative interface for managing students and departments
- **Seat Management**: Automatic seat allocation and availability tracking
- **Responsive Design**: Mobile-friendly interface with Kongunadu College theme
- **Data Validation**: Both frontend and backend validation
- **Transaction Safety**: Database operations with rollback support

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL with connection pooling
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Architecture**: MVC (Model-View-Controller)

## Project Structure

```
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── setup.sql              # Database setup (legacy)
├── controllers/           # Business logic
│   ├── adminController.js
│   └── studentController.js
├── models/               # Database models
│   ├── db.js
│   └── studentModel.js
├── routes/               # API endpoints
│   ├── admin.js
│   └── students.js
├── sql/                  # Database scripts
│   ├── schema.sql
│   └── seed.sql
└── public/               # Frontend files
    ├── index.html        # Student registration form
    ├── admin.html        # Admin panel
    ├── dashboard.html    # Legacy dashboard
    ├── style.css         # Styles
    └── script.js         # Client-side JavaScript
```

## Database Schema

### Students Table
- id (Primary Key)
- full_name
- email (Unique)
- phone
- date_of_birth
- gender
- address
- department_id (Foreign Key)
- academic_year
- fee_amount
- fee_status
- admission_date

### Departments Table
- id (Primary Key)
- name (Unique)
- total_seats
- available_seats

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd student-registration
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Database Setup**
   - Create a MySQL database named `student_registration`
   - Run the SQL files in order:
   ```bash
   mysql -u root -p student_registration < sql/schema.sql
   mysql -u root -p student_registration < sql/seed.sql
   ```

4. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   DB_HOST=localhost
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=student_registration
   PORT=3000
   ```

5. **Start the application**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## API Endpoints

### Student Routes
- `GET /api/students` - Get all students
- `POST /api/students` - Create new student
- `GET /api/students/:id` - Get student by ID
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Department Routes
- `GET /api/departments` - Get all departments
- `POST /api/departments` - Create new department
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

### Admin Routes
- `POST /api/admin/login` - Admin login
- `GET /api/admin/students` - Get all students (admin)
- `PUT /api/admin/students/:id/fee-status` - Update fee status

## Usage

### Student Registration
1. Visit `http://localhost:3000`
2. Fill out the admission form
3. Submit to register for admission

### Admin Panel
1. Visit `http://localhost:3000/admin.html`
2. Login with admin credentials
3. Manage students and departments
4. Update fee statuses

## Default Admin Credentials
- Username: `admin`
- Password: `admin123`

## Features in Detail

### Seat Management
- Automatic seat deduction on admission
- Prevents over-enrollment
- Real-time availability updates

### Fee Management
- Track payment status (Paid/Pending/Overdue)
- Admin can update payment status
- Fee amount calculation

### Data Validation
- Email format validation
- Phone number validation
- Required field checks
- Duplicate email prevention

### Error Handling
- Comprehensive error messages
- Transaction rollbacks on failures
- User-friendly error displays

## Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run setup` - Display database setup instructions

### Adding New Features
1. Create model in `/models`
2. Add controller logic in `/controllers`
3. Define routes in `/routes`
4. Update frontend in `/public`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with proper testing
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please create an issue in the repository or contact the development team.
