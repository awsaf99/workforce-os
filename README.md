# Workforce Pro - Comprehensive HR Management System

## Overview

Workforce Pro is a modern, full-featured Human Resources Management System (HRMS) designed to streamline workforce operations, enhance productivity, and provide comprehensive employee management capabilities. Built with a focus on scalability, security, and user experience, it serves as an all-in-one solution for high-growth tech startups.

### The Lifetime Deal (LTD) Advantage
Workforce Pro is built on a modern SaaS architecture supporting both traditional subscriptions and a **Founder's Lifetime Deal** model, allowing organizations to own their infrastructure with zero recurring monthly costs.

## Technology Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **File Storage**: Cloudinary for media and document management
- **Email Service**: Resend for transactional emails
- **Validation**: Zod schema validation

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form with Zod validation
- **Date Handling**: date-fns

## Core Features

### 1. Authentication & Authorization

**Multi-Tenancy Support**
- Company-based data isolation
- Secure tenant separation
- Cross-tenant data protection

**Role-Based Access Control (RBAC)**
- Dynamic role creation and management
- Granular permission system
- Custom role definitions per company
- Permission categories:
  - Employee management (view, create, update, delete)
  - Attendance tracking (view, manage)
  - Leave management (request, view_all, approve)
  - Performance reviews (self, manage)
  - Project & task management (view, create, update, delete)
  - Company settings (update)
  - Department & role management

**User Management**
- Secure registration and login
- Password encryption with bcrypt
- JWT token-based sessions
- Automatic token refresh

### 2. Employee Management

**Employee Directory**
- Comprehensive employee profiles
- Department and designation tracking
- Contact information management
- Profile pictures (Cloudinary integration)
- Emergency contact details
- Join date tracking

**Employee Operations**
- Create, read, update, delete (CRUD) operations
- Bulk employee selection
- Advanced search and filtering
- Department-based organization

### 3. Attendance Tracking

**Time Management**
- Clock in/out functionality
- Daily attendance records
- Automatic date tracking
- Status monitoring (present, absent, late)

**Reporting**
- Attendance history
- Individual employee attendance records
- Department-wise attendance analytics

### 4. Leave Management

**Leave Request System**
- Multiple leave types (sick, vacation, personal, unpaid)
- Leave request submission
- Status tracking (pending, approved, rejected)
- Date range selection
- Reason documentation

**Leave Balance Tracking**
- Annual leave quotas
- Sick leave allowances
- Personal leave days
- Real-time balance updates
- Automatic deduction on approval

**Approval Workflow**
- Manager/HR approval system
- Status update notifications
- Email notifications for approvals/rejections

### 5. Performance Management

**Performance Reviews**
- Structured review system
- Multiple review types (annual, quarterly, probation)
- Metrics-based evaluation
- Rating system (1-5 scale)
- Detailed feedback and comments
- Review period tracking

**Performance Analytics**
- Individual performance trends
- Department-wise performance comparison
- Historical performance data
- Visual performance charts

### 6. Document Management

**Employee Documents**
- Document upload and storage
- Multiple document types (contract, ID, certificate, other)
- Cloudinary-based secure storage
- Document categorization
- Upload date tracking

**Document Operations**
- Upload new documents
- View document history
- Delete documents
- Download capabilities

### 7. Analytics & Reporting

**Dashboard Metrics**
- Total employee count
- Present/absent statistics
- Pending leave requests
- Department distribution

**Attendance Analytics**
- Attendance trends over time
- Monthly attendance patterns
- Department-wise attendance stats

**Performance Insights**
- Average performance ratings
- Performance distribution
- Department performance comparison

**Department Statistics**
- Employee count per department
- Department-wise metrics
- Resource allocation insights

### 8. Noticeboard & Messaging

**Notice Management**
- Create company-wide announcements
- Targeted messaging capabilities
- Notice categories:
  - Global (all employees)
  - Individual (specific employees)
  - Department (department-wide)

**Communication Features**
- In-app notifications
- Email notifications
- Bulk employee messaging
- Individual employee messaging
- Notice history and archive

### 11. Recruitment (ATS)
- **Job Inventory**: Full CRUD for job openings with salary ranges and descriptions.
- **Applicant Pipeline**: Visual tracking of candidates from screening to hire.
- **Interview Scheduling**: Centralized notes and status management.

### 12. Payroll Engine
- **Salary Configuration**: Support for base pay, custom allowances, and deductions.
- **Payslip Generation**: Bulk automated generation for entire departments.
- **Financial Records**: Historical tracking of net pay and tax calculations.

### 13. Team Communication
- **Real-time Chat**: Individual peer-to-peer messaging.
- **Global Noticeboard**: Targeted announcements for departments or individuals.
- **Live Notifications**: Instant bell alerts for all system activities.

### 14. Remote Tracking & Attendance
- **GPS-Verified Clocking**: Difference between 'Office' and 'Remote' sessions.
- **Work Status**: Live online/offline dashboard visibility.

### 15. Resource Planning
- **Allocation Engine**: Percentage-based assignment of employees to projects.
- **Timeline Projection**: Visualizing team bandwidth and project overlap.

### 13. File Upload & Storage

**Cloudinary Integration**
- Secure file upload
- Image optimization
- Automatic format conversion
- CDN delivery
- File size limits (10MB)
- Support for images and documents

**Upload Endpoints**
- `/api/upload/image` - Optimized image uploads
- `/api/upload/file` - General file uploads

## User Roles & Permissions

### Super Admin
- Full system access
- All CRUD operations
- Company settings management
- Role and department management
- User management
- All analytics and reports

### HR Manager
- Employee management
- Leave approval
- Attendance tracking
- Performance review management
- Notice creation
- Project and task management
- Analytics access

### Employee
- View own profile
- Submit leave requests
- Clock in/out
- View own performance reviews
- View assigned tasks
- View notices
- Update personal information

## Security Features

1. **Authentication**
   - JWT token-based authentication
   - Secure password hashing with bcrypt
   - Token expiration and refresh
   - Protected API routes

2. **Authorization**
   - Role-based access control
   - Permission-based route protection
   - Company-based data isolation
   - User-level access restrictions

3. **Data Protection**
   - Multi-tenancy data separation
   - Secure file storage
   - Input validation with Zod
   - SQL injection prevention (MongoDB)
   - XSS protection

## API Architecture

### RESTful Endpoints

**Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Token refresh

**Employees**
- `GET /api/employees` - List all employees
- `GET /api/employees/:id` - Get employee details
- `POST /api/employees` - Create employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

**Attendance**
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance/clock-in` - Clock in
- `POST /api/attendance/clock-out` - Clock out

**Leaves**
- `GET /api/leaves` - Get leave requests
- `POST /api/leaves` - Create leave request
- `PATCH /api/leaves/:id/status` - Update leave status
- `GET /api/leaves/balance/:employeeId` - Get leave balance

**Performance**
- `GET /api/performance` - Get performance reviews
- `POST /api/performance` - Create review
- `GET /api/performance/trends` - Get performance trends

**Projects**
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PATCH /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/members` - Add team member
- `DELETE /api/projects/:id/members` - Remove team member

**Tasks**
- `GET /api/projects/:projectId/tasks` - Get project tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks/:id` - Get task details
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/comments` - Add comment
- `PATCH /api/tasks/:id/status` - Update task status
- `GET /api/tasks/my-tasks` - Get user's assigned tasks

**Notices**
- `GET /api/notices` - Get relevant notices
- `GET /api/notices/all` - Get all notices (admin)
- `POST /api/notices` - Create notice

**Uploads**
- `POST /api/upload/image` - Upload image
- `POST /api/upload/file` - Upload file

## Database Schema

### Collections

1.  **Users**: Authentication accounts and system access.
2.  **Employees**: Comprehensive HR profiles and metadata.
3.  **Companies**: Tenant data for multi-tenancy isolation.
4.  **Roles**: RBAC definitions and permission matrices.
5.  **Departments**: Hierarchical organization structure.
6.  **Attendance**: Time logs with GPS/location metadata.
7.  **LeaveRequests**: Applications for time off.
8.  **LeaveBalances**: Quota tracking (Sick, Casual, Vacation).
9.  **PerformanceReviews**: 360-degree feedback and KPI scores.
10. **Documents**: Secure employee document storage (Contracts, IDs).
11. **Notifications**: Real-time in-app system alerts.
12. **Notices**: Company-wide and targeted announcements.
13. **Projects**: High-level initiative tracking.
14. **Tasks**: Granular Kanban task management.
15. **ResourceAllocations**: Team bandwidth and project assignments.
16. **Jobs**: Recruitment openings and requisition metadata.
17. **Applicants**: Candidate profiles and hiring pipeline status.
18. **SalaryStructures**: Payroll configuration per employee.
19. **Payslips**: Historical generated payroll documents.
20. **Conversations**: Chat session metadata.
21. **Messages**: Peer-to-peer chat content.

## Environment Configuration

### Required Environment Variables

**Server (.env)**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/workforce-pro

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email
RESEND_API_KEY=your-resend-api-key

# Client URL (for email links)
CLIENT_URL=http://localhost:5000
```

## Deployment

### Production Checklist

1. **Environment Setup**
   - Configure production MongoDB instance
   - Set secure JWT secret
   - Configure Cloudinary account
   - Set up Resend email service
   - Update CLIENT_URL to production domain

2. **Build Process**
   ```bash
   # Server
   cd server
   npm install
   npm run build
   
   # Client
   cd client
   npm install
   npm run build
   ```

3. **Database Seeding**
   ```bash
   npm run db:seed
   ```

4. **Security**
   - Enable HTTPS
   - Configure CORS properly
   - Set secure cookie options
   - Implement rate limiting
   - Enable MongoDB authentication

## Future Roadmap

### Phase 1: Advanced Mobile Applications (Q4 2026)
- iOS native app
- Android native app
- Biometric authentication

### Phase 2: AI & Automation (2027)
- Smart scheduling & automated task assignment
- Sentiment analysis in performance reviews
- AI-powered recruitment screening

## Getting Started

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd workforce-pro
   ```

2. **Install dependencies**
   ```bash
   # Server
   cd server
   npm install
   
   # Client
   cd ../client
   npm install
   ```

3. **Configure environment**
   - Copy `.env.example` to `.env` in server directory
   - Update environment variables

4. **Seed database**
   ```bash
   cd server
   npm run db:seed
   ```

5. **Run development servers**
   ```bash
   # Server (from server directory)
   npm run dev
   
   # Client (from client directory)
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5000
   - Backend: http://localhost:3000

### Default Demo Credentials (Startup Persona)

**Founder**
- Username: `founder`
- Password: `password`

**HR Manager**
- Username: `sarah_hr`
- Password: `password`

**CTO**
- Username: `mike_cto`
- Password: `password`

## Support & Documentation

For detailed API documentation, refer to the `/docs` directory.

For issues and feature requests, please use the GitHub issue tracker.

## License

Proprietary - All rights reserved

---

**Version**: 1.0.0  
**Last Updated**: January 2026  
**Maintained by**: Workforce Pro Development Team
