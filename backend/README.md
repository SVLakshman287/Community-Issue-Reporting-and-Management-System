# Community Issue Reporting and Management System - Backend

This is the backend API for the Community Issue Reporting and Management System built with Node.js, Express.js, and MongoDB.

## Features

- User authentication (users and officers)
- Issue reporting with image uploads
- Report management and status tracking
- Worker assignment and management
- JWT-based authentication
- RESTful API endpoints

## Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   - Copy `.env` file and update the values:
     ```
     PORT=5000
     MONGODB_URI=mongodb://localhost:27017/community-issues
     JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
     ```

4. Start MongoDB (if running locally)

5. Start the server:
   ```bash
   npm start
   ```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Reports
- `POST /api/reports` - Create a new report
- `GET /api/reports` - Get all reports (filtered by user role)
- `GET /api/reports/:id` - Get single report
- `PUT /api/reports/:id/status` - Update report status (officers only)
- `PUT /api/reports/:id/assign` - Assign report to worker (officers only)

### Workers
- `GET /api/workers` - Get all workers (officers only)
- `POST /api/workers` - Create a new worker (officers only)
- `GET /api/workers/:id` - Get single worker
- `PUT /api/workers/:id` - Update worker
- `POST /api/workers/:id/assign-report` - Assign report to worker
- `POST /api/workers/:id/complete-report` - Complete report for worker

## Data Models

### User
- username, email, password, role (user/officer), name, phone, address

### Report
- title, description, category, location, coordinates, status, priority, image, assigned worker, notes

### Worker
- name, email, phone, skills, status, assigned/completed reports, rating

## Usage

The frontend should make API calls to these endpoints with proper authentication headers:

```
Authorization: Bearer <jwt-token>
```

## Development

For development with auto-restart:
```bash
npm run dev
```

## Security Notes

- Change the JWT secret in production
- Implement proper input validation and sanitization
- Add rate limiting for API endpoints
- Use HTTPS in production
- Implement proper error handling and logging
