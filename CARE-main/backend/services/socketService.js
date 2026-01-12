class SocketService {
  initializeSocketHandlers(io) {
    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      // Join user-specific room for targeted notifications
      socket.on('join', (userId) => {
        socket.join(`user_${userId}`);
        console.log(`User ${userId} joined room`);
      });

      // Join doctor room to receive patient notifications
      socket.on('joinDoctor', (doctorId) => {
        socket.join(`doctor_${doctorId}`);
        console.log(`Doctor ${doctorId} joined room`);
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });

    console.log('Socket.IO handlers initialized');
  }
}

module.exports = { initializeSocketHandlers: (io) => new SocketService().initializeSocketHandlers(io) };