# Random Video Chat Application

A scalable, real-time WebSocket-based video chat application similar to Omegle, built with modern Node.js best practices. Connect with random strangers worldwide through video, audio, and text chat.

![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![React](https://img.shields.io/badge/React-18+-blue.svg)
![WebSocket](https://img.shields.io/badge/WebSocket-ws-blue.svg)
![WebRTC](https://img.shields.io/badge/WebRTC-Enabled-orange.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🎯 Quick Start

### Easy Start (PowerShell)
```powershell
# Start both backend and frontend automatically
.\start.ps1
```

### Manual Start

**Terminal 1 - Backend:**
```powershell
npm install
npm run dev
```

**Terminal 2 - React Frontend:**
```powershell
cd client
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser!

## ✨ Features

- **Real-time Video Chat**: Peer-to-peer video and audio communication using WebRTC
- **Smart Matching**: Automatic user pairing with queue management
- **Text Chat**: Integrated text messaging alongside video
- **Scalable Architecture**: Built with modern patterns for horizontal scaling
- **Security First**: Helmet, CORS, rate limiting, and input sanitization
- **Connection Management**: IP-based connection limits and automatic cleanup
- **Responsive UI**: Modern, mobile-friendly interface
- **WebSocket Reconnection**: Automatic reconnection with exponential backoff
- **Room Management**: Efficient room creation and cleanup
- **Comprehensive Logging**: Winston-based logging system

## 🏗️ Architecture

```
Web-sockets/
├── server.js                 # Node.js backend entry point
├── package.json              # Backend dependencies
├── .env.example
├── src/                      # Backend source code
│   ├── config/
│   │   └── config.js         # Configuration management
│   ├── websocket/
│   │   └── wsServer.js       # WebSocket server implementation
│   ├── services/
│   │   ├── matchingQueue.js  # User matching logic
│   │   ├── roomManager.js    # Video room management
│   │   └── connectionManager.js # Connection tracking
│   ├── handlers/
│   │   └── signalingHandler.js # WebRTC signaling
│   └── utils/
│       ├── logger.js         # Winston logger
│       └── helpers.js        # Utility functions
├── public/                   # Vanilla JS client (legacy)
│   ├── index.html
│   ├── css/
│   └── js/
└── client/                   # React frontend (NEW! ⚛️)
    ├── src/
    │   ├── components/       # React components
    │   ├── services/         # WebSocket & WebRTC services
    │   ├── store/            # Zustand state management
    │   └── App.jsx           # Main app component
    ├── package.json          # Frontend dependencies
    └── vite.config.js        # Vite configuration
```

## 📦 Two Clients Available

### 1. React Client (Recommended) ⚛️
Modern React application with Vite, Tailwind CSS, and Zustand state management.

**Start:**
```powershell
cd client
npm install
npm run dev
```
Access at: `http://localhost:5173`

📖 [React Client Documentation](./client/README.md)

### 2. Vanilla JS Client (Legacy)
Original vanilla JavaScript client served from the backend.

Access at: `http://localhost:3000` (when backend is running)

## 🚀 Installation & Setup

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** or **yarn**

### Backend Setup

1. **Install backend dependencies**
   ```powershell
   npm install
   ```

2. **Configure environment variables**
   ```powershell
   cp .env.example .env
   ```

   Edit `.env` with your settings:
   ```env
   PORT=3000
   NODE_ENV=development
   ```

3. **Start the backend server**
   ```powershell
   # Development mode with auto-reload
   npm run dev

   # Production mode
   npm start
   ```

### React Frontend Setup

1. **Navigate to client directory**
   ```powershell
   cd client
   ```

2. **Install frontend dependencies**
   ```powershell
   npm install
   ```

3. **Start the React dev server**
   ```powershell
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:5173
   ```

### Quick Start Script

Use the PowerShell script to start both services at once:

```powershell
.\start.ps1
```

To stop all services:
```powershell
.\stop.ps1
```

## 📋 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🔧 Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | HTTP server port |
| `WS_PORT` | 8080 | WebSocket server port |
| `NODE_ENV` | development | Environment mode |
| `MAX_CONNECTIONS_PER_IP` | 5 | Max connections per IP |
| `RATE_LIMIT_WINDOW_MS` | 900000 | Rate limit window (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | 100 | Max requests per window |
| `SESSION_TIMEOUT_MS` | 1800000 | Session timeout (30 min) |
| `LOG_LEVEL` | info | Logging level |

### WebRTC Configuration

The application uses public STUN servers by default. For production, consider using your own TURN servers:

```javascript
// public/js/webrtc.js
const configuration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    {
      urls: 'turn:your-turn-server.com:3478',
      username: 'username',
      credential: 'password'
    }
  ]
};
```

## 🌐 API Endpoints

### HTTP Endpoints

- `GET /` - Serve main application
- `GET /api/health` - Health check endpoint
- `GET /api/stats` - Get server statistics

### WebSocket Messages

#### Client → Server

```javascript
// Find a partner
{ type: 'find-partner', payload: { preferences: {} } }

// Stop searching
{ type: 'stop-search' }

// Disconnect from current chat
{ type: 'disconnect-chat' }

// Send text message
{ type: 'chat-message', payload: { message: 'Hello!' } }

// WebRTC signaling
{ type: 'webrtc-signal', payload: { type: 'offer|answer', data: {...} } }

// ICE candidate
{ type: 'ice-candidate', payload: { candidate: {...} } }
```

#### Server → Client

```javascript
// Connection established
{ type: 'connected', userId: '...', timestamp: ... }

// Match found
{ type: 'match-found', roomId: '...', partnerId: '...', timestamp: ... }

// Searching for partner
{ type: 'searching', message: '...' }

// Partner disconnected
{ type: 'partner-disconnected', message: '...', timestamp: ... }

// Received chat message
{ type: 'chat-message', message: '...', senderId: '...', timestamp: ... }
```

## 🔐 Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Prevent abuse
- **IP Connection Limits**: Prevent resource exhaustion
- **Input Sanitization**: XSS prevention
- **Session Management**: Automatic cleanup
- **Secure WebSocket**: wss:// support

## 📊 Monitoring & Logging

The application uses Winston for structured logging:

```javascript
// Log levels: error, warn, info, debug
logger.info('User connected', { userId, ip });
logger.error('Connection failed', { error });
```

Logs are output to:
- Console (development)
- File: `logs/app.log` (production)
- Exceptions: `logs/exceptions.log`

## 🚀 Deployment

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 3000 8080
CMD ["node", "server.js"]
```

```bash
docker build -t video-chat-app .
docker run -p 3000:3000 -p 8080:8080 video-chat-app
```

### PM2 Deployment

```bash
npm install -g pm2
pm2 start server.js --name "video-chat" -i max
pm2 save
pm2 startup
```

### Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /ws {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

## 🔄 Scaling

For horizontal scaling:

1. **Use Redis for session storage**: Implement Redis adapter for room and queue management
2. **Load balancer**: Use sticky sessions for WebSocket connections
3. **TURN servers**: Deploy TURN servers for NAT traversal
4. **CDN**: Serve static assets from CDN
5. **Database**: Add database for user data and analytics

## 🐛 Troubleshooting

### Camera/Microphone not working
- Ensure HTTPS is used (required for getUserMedia)
- Check browser permissions
- Verify camera/microphone are not used by other applications

### Connection issues
- Check firewall settings for ports 3000 and 8080
- Verify WebSocket connection is not blocked
- Check browser console for errors

### Video not connecting
- Ensure STUN/TURN servers are accessible
- Check network connectivity
- Verify both peers have compatible codecs

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using Node.js, WebSocket, and WebRTC
