require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app); // create HTTP server using Express app
const startTaskScheduler = require('./taskScheduler');

// Enable CORS for all origins (adjust origin in production)
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Import routes
const authRoutes = require('./routes');
app.use('/api/auth', authRoutes);

// Basic home route
app.get('/', (req, res) => {
  res.send('Server is running...');
});

// Setup Socket.io on the HTTP server
const io = new Server(server, {
  cors: { origin: '*' } // allow all origins, adjust for production
});


startTaskScheduler(io);

io.on('connection', (socket) => {
  // console.log('A user connected:', socket.id);

  //  TASK CREATED
  socket.on('taskCreated', ({ task, receiverId }) => {
    io.to(receiverId).emit('taskCreated', task);
    io.to(task.assignedBy.toString()).emit('taskCreated', task); 
  });
  //  TASK COMPLETED
  socket.on('taskCompleted', ({ task }) => {
    io.to(task.assignedTo.toString()).emit('taskCompleted', task); // receiver
    io.to(task.assignedBy.toString()).emit('taskCompleted', task); // sender
  });

  // DEADLINE MISSED
  socket.on('taskDeadlineMissed', ({ task, receiverId }) => {
    io.to(receiverId).emit('taskDeadlineMissed', task);
  });

  socket.on('join', (userId) => {
    // console.log("User joined room:", userId);
    socket.join(userId); // Join a room with the userId for private messaging
  });

socket.on('sendMessage', ({ chatId, receiverId, text, time, translations,senderId }) => {
  //  console.log("Sending to:", receiverId);
  io.to(receiverId).emit('messageReceived', {
    chatId,
    text,
    senderId,
    time,
    translations
  });
});

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Start server with Socket.io
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
