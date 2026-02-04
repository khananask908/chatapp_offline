const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  transports: ['websocket', 'polling']
});

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for messages (since we're offline)
let messages = [];
let users = [];

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Route to serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Handle user joining
  socket.on('join', (username) => {
    users.push({ id: socket.id, username });
    socket.broadcast.emit('userJoined', `${username} joined the chat`);
    io.emit('usersList', users.map(user => user.username));
    console.log(`${username} joined the chat`);
  });

  // Handle sending messages
  socket.on('sendMessage', (data) => {
    const user = users.find(u => u.id === socket.id);
    const message = {
      id: Date.now(),
      username: user ? user.username : 'Anonymous',
      text: data.message,
      timestamp: new Date().toLocaleTimeString()
    };
    messages.push(message);
    
    // Keep only last 100 messages to prevent memory issues
    if (messages.length > 100) {
      messages = messages.slice(-100);
    }
    
    io.emit('receiveMessage', message);
    console.log(`Message from ${message.username}: ${message.text}`);
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    const user = users.find(u => u.id === socket.id);
    socket.broadcast.emit('userTyping', {
      username: user ? user.username : 'Anonymous',
      isTyping: data.isTyping
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const userIndex = users.findIndex(u => u.id === socket.id);
    if (userIndex !== -1) {
      const disconnectedUser = users[userIndex];
      users.splice(userIndex, 1);
      socket.broadcast.emit('userLeft', `${disconnectedUser.username} left the chat`);
      io.emit('usersList', users.map(user => user.username));
    }
    console.log('A user disconnected:', socket.id);
  });
});

// API endpoint to get recent messages
app.get('/api/messages', (req, res) => {
  res.json(messages);
});

// API endpoint to get online users
app.get('/api/users', (req, res) => {
  res.json(users.map(user => user.username));
});

const PORT = process.env.PORT || 5000;

// Add error handling for the server
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please close any other applications using this port.`);
    console.log(`Trying alternative port...`);
    
    // Try alternative ports
    let altPort = PORT + 1;
    while (altPort < PORT + 10) { // Try up to 10 ports
      server.listen(altPort, () => {
        console.log(`Server running on port ${altPort}`);
      }).on('error', (e) => {
        if (e.code === 'EADDRINUSE') {
          altPort++;
          if (altPort >= PORT + 10) {
            console.error('Could not find an available port. Please close other applications.');
            process.exit(1);
          }
        }
      });
      if (altPort < PORT + 10) break;
    }
  } else {
    console.error('Server error:', err);
  }
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});