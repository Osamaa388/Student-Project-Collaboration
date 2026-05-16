# Student Project Collaboration Tool

A modern MERN stack application for student collaboration, project and task management, progress tracking, and team communication.

## Features

- JWT authentication with signup/login
- Project creation, editing, deletion, and team invitations
- Task management with Kanban-style board and status tracking
- Comments on tasks and notification preview
- Responsive dashboard with progress cards and charts
- User profile management and assigned task overview
- Modern glassmorphism-inspired UI with Bootstrap 5

## Folder Structure

- `/server` - Express backend with MongoDB/Mongoose
- `/client` - React frontend with Bootstrap and Chart.js

## Setup

### Backend

```bash
cd server
npm install
cp .env.example .env
# edit .env to add MongoDB URI and JWT secret
npm run dev
```

### Frontend

```bash
cd client
npm install
npm start
```

## Environment Variables

In `/server/.env` set:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000
```

## Notes

- Use MongoDB Atlas or local MongoDB for `MONGO_URI`
- The frontend expects the backend to run on port 5000 by default
- For production, build the React app and serve it through a CDN or hosting provider
