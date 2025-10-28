# How to Run the Community Issue Reporting and Management System

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Git (optional)

## Project Structure
```
Community Issue Reporting and Management System/
├── backend/          # Backend API server
├── *.html            # Frontend HTML pages
├── script.js         # Frontend JavaScript
├── style.css         # Frontend styles
└── images/           # Static assets
```

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Configuration
Create a `.env` file in the `backend` folder:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/community-issues
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### 3. Start MongoDB
Make sure MongoDB is running on your system:
- **Windows**: Start MongoDB service from Services panel
- **macOS/Linux**: Run `mongod` in terminal
- **Or use MongoDB Atlas** (cloud) and update the MONGODB_URI

### 4. Start the Backend Server
```bash
cd backend
npm start
```
The server will start on `http://localhost:5000`

## Frontend Setup

### 1. Open Frontend
Simply open any of the HTML files in your browser:
- `user-login.html` - User login page
- `report_issue.html` - Report submission page
- `user_dashboard.html` - User dashboard
- `officer-login.html` - Officer login
- `officerdashboard.html` - Officer dashboard

### 2. Access the Application
- Open `user-login.html` in your browser
- The frontend will communicate with the backend API at `http://localhost:5000`

## Testing the Application

### 1. Register Users
```bash
# Register a regular user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123","name":"Test User"}'

# Register an officer
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"officer","email":"officer@example.com","password":"password123","name":"Officer User","role":"officer"}'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 3. Submit a Report
```bash
curl -X POST http://localhost:5000/api/reports \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"Pothole Issue","description":"Large pothole on main road","category":"pothole","location":"Main Street","latitude":16.5062,"longitude":80.6480}'
```

## Troubleshooting

### Port Already in Use
If you get "EADDRINUSE" error:
```bash
# Kill process on port 5000
npx kill-port 5000

# Then restart
npm start
```

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check the MONGODB_URI in `.env` file
- For MongoDB Atlas, use the connection string provided

### Frontend Not Connecting to Backend
- Ensure backend is running on port 5000
- Check browser console for CORS errors
- Verify API_BASE URL in script.js matches your backend URL

## Development Mode
For development with auto-restart:
```bash
cd backend
npm run dev
```

## Production Deployment
1. Set `NODE_ENV=production` in environment
2. Use a production MongoDB instance
3. Set a strong JWT_SECRET
4. Consider using a process manager like PM2
5. Set up proper CORS origins
6. Implement HTTPS

## API Documentation
See `backend/README.md` for detailed API endpoint documentation.
