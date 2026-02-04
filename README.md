# Offline Chat Application

A simple chat application built with Node.js and Socket.IO that works completely offline without requiring an internet connection.

## Features

- Real-time messaging between users on the same network
- User join/leave notifications
- Typing indicators
- Online user list
- Message history (stored in memory)
- Responsive design

## How to Run

### Prerequisites

- Node.js installed on your computer

### Installation

1. Make sure you have Node.js installed on your computer
2. Open a terminal/command prompt in this directory
3. Install the required packages:
   ```
   npm install
   ```

### Running the Application

1. Start the server:
   ```
   node server.js
   ```

2. Open your web browser and navigate to:
   ```
   http://localhost:5000
   ```

3. Enter your username and start chatting!

### For Multiple Users

To have multiple users chat together:
1. Start the server as described above
2. On different devices/computers connected to the same network, navigate to:
   ```
   http://[SERVER_IP]:5000
   ```
   Replace `[SERVER_IP]` with the IP address of the machine running the server.

## How It Works

- The application uses Socket.IO for real-time communication
- Messages are stored in memory on the server (no external database required)
- All communication happens over your local network
- No internet connection is required after initial setup

## Files Structure

- `server.js` - The Node.js server with Socket.IO
- `index.html` - The frontend with JavaScript for real-time communication
- `package.json` - Dependencies and scripts

## Limitations

- Messages are stored only in memory, so they will be lost when the server restarts
- Requires all users to be on the same local network
- No persistent storage (would require additional setup for offline database)

Enjoy your offline chat application!