const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patients');
const heartrateRoutes = require('./routes/heartrate');
const warningRoutes = require('./routes/warnings');
const googleFitRoutes = require('./routes/googleFit');

const { initializeBackgroundJobs } = require('./services/backgroundJobs');
const { initializeSocketHandlers } = require('./services/socketService');

const allowedOrigins = '*'
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({origin: allowedOrigins, credentials: true}));
app.use(express.json());

// Make io accessible to routes
app.set('socketio', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', patientRoutes);
app.use('/api/heartrate', heartrateRoutes);
app.use('/api/warnings', warningRoutes);
app.use('/auth', googleFitRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  
  // Initialize background jobs after DB connection
  initializeBackgroundJobs(io);
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Socket.IO connection handling
initializeSocketHandlers(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});