const { Server } = require('socket.io');
const Message = require('../models/Message');
const emitter = require('../events/appEvents');
const { verifyToken } = require('../utils/token');
const { parseCookies } = require('../utils/cookies');

function initSocket(httpServer) {
  const io = new Server(httpServer, { cors: { origin: '*' } });

  // Authenticate every socket connection with the same JWT
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization || '').replace('Bearer ', '') ||
        parseCookies(socket.handshake.headers.cookie).token;

      if (!token) return next(new Error('No token provided'));
      socket.user = verifyToken(token);
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const { id: userId, username } = socket.user;
    console.log(`User connected: ${socket.id}`);

    // Join a room (default: general)
    socket.on('joinRoom', (room = 'general') => {
      room = String(room).trim() || 'general';
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
      socket.emit('joined', { room });
      socket.to(room).emit('systemMessage', { room, text: `${username} joined the room` });
    });

    socket.on('leaveRoom', (room) => {
      socket.leave(room);
      socket.to(room).emit('systemMessage', { room, text: `${username} left the room` });
    });

    // Send a message to a room
    socket.on('chatMessage', async ({ room = 'general', text } = {}) => {
      if (!text || !String(text).trim()) return;
      if (!socket.rooms.has(room)) {
        return socket.emit('errorMessage', { message: `Join room "${room}" first` });
      }
      try {
        const msg = await Message.create({
          room,
          sender: userId,
          username,
          text: String(text).trim(),
        });
        console.log(`[${room}] ${username}: ${msg.text}`);
        emitter.emit('chat:message', { room, username, text: msg.text });
        io.to(room).emit('chatMessage', {
          room,
          username,
          text: msg.text,
          createdAt: msg.createdAt,
        });
      } catch (err) {
        socket.emit('errorMessage', { message: 'Could not send message' });
      }
    });

    // Typing indicator (not stored)
    socket.on('typing', ({ room = 'general' } = {}) => {
      socket.to(room).emit('typing', { room, username });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id} (${username})`);
    });
  });

  return io;
}

module.exports = initSocket;
