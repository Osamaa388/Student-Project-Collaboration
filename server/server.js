const express = require('express');
const http = require('http');
const cors = require('cors');
const socketIo = require('socket.io');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');
const commentRoutes = require('./routes/comments');
const userRoutes = require('./routes/users');
const { errorHandler } = require('./middleware/errorHandler');

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const clientUrls = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  'http://localhost:3001'
];

const corsOptions = {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
};

const io = socketIo(server, { cors: corsOptions });

app.set('io', io);
app.use(cors(corsOptions));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Student Project Collaboration Tool API is live' });
});

app.use(errorHandler);

io.on('connection', (socket) => {
  socket.on('joinProject', (projectId) => {
    socket.join(projectId);
  });

  socket.on('taskUpdated', (payload) => {
    io.to(payload.projectId).emit('taskUpdated', payload);
  });

  socket.on('commentAdded', (payload) => {
    io.to(payload.projectId).emit('commentAdded', payload);
  });

  socket.on('disconnect', () => {});
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
