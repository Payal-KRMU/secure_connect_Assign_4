require('dotenv').config();

const http = require('http');
const path = require('path');
const express = require('express');

const connectDB = require('./config/db');
const registerListeners = require('./events/listeners');
const initSocket = require('./sockets/chat');

const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const adminRoutes = require('./routes/admin');
const chatRoutes = require('./routes/chat');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Create a .env file (see .env.example).');
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // simple chat test page

app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// 404 + error handlers
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

const server = http.createServer(app);
initSocket(server);
registerListeners();

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  server.listen(PORT, () => console.log(`[server] listening on http://localhost:${PORT}`));
});
