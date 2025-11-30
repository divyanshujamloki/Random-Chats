# Quick Start Guide - Full Stack Video Chat

This guide will help you run both the Node.js backend and React frontend together.

## 🚀 Quick Start (Both Services)

### Terminal 1 - Backend Server

```powershell
# Navigate to project root
cd C:\Users\Vega6\Desktop\Projects\Web-sockets

# Install dependencies (if not done)
npm install

# Start the Node.js server
npm run dev
```

The backend will run on:
- HTTP: `http://localhost:3000`
- WebSocket: `ws://localhost:3000/ws`

### Terminal 2 - React Client

```powershell
# Navigate to client directory
cd C:\Users\Vega6\Desktop\Projects\Web-sockets\client

# Install dependencies
npm install

# Start the React dev server
npm run dev
```

The frontend will run on:
- `http://localhost:5173`

### Testing

1. Open `http://localhost:5173` in your browser
2. Click "Start Video Chat"
3. Open another browser tab/window with the same URL
4. Both users should be matched automatically!

## 📁 Project Structure

```
Web-sockets/
├── server.js                    # Node.js backend entry
├── src/                         # Backend source
│   ├── config/
│   ├── websocket/
│   ├── services/
│   ├── handlers/
│   └── utils/
├── public/                      # Original vanilla JS client
├── client/                      # React client (NEW)
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── store/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
└── package.json                 # Backend dependencies
```

## 🔧 Configuration

### Backend (.env)
```env
PORT=3000
NODE_ENV=development
```

### Frontend (Vite Proxy)
The React app uses Vite proxy to connect to the backend:
- API requests: proxied to `http://localhost:3000`
- WebSocket: proxied to `ws://localhost:3000/ws`

## 🎯 Available Endpoints

### Backend API
- `GET /` - Serves vanilla JS client (public/index.html)
- `GET /api/health` - Health check
- `GET /api/stats` - Server statistics
- `WS /ws` - WebSocket connection

### React Client
- `http://localhost:5173` - React application

## 🛠️ Development Commands

### Backend
```powershell
npm start          # Production mode
npm run dev        # Development with nodemon
npm run lint       # ESLint
npm run format     # Prettier
```

### Frontend
```powershell
cd client
npm run dev        # Development with HMR
npm run build      # Production build
npm run preview    # Preview production build
npm run lint       # ESLint
```

## 📦 Installing Dependencies

### First Time Setup

```powershell
# Backend
npm install

# Frontend
cd client
npm install
cd ..
```

## 🚀 Production Deployment

### Option 1: Separate Deployment

**Backend:**
```powershell
npm start
```

**Frontend:**
```powershell
cd client
npm run build
# Deploy dist/ folder to CDN or static hosting
```

**Update WebSocket URL in production:**
```javascript
// client/src/services/websocket.js
const wsUrl = 'wss://your-backend-domain.com/ws';
```

### Option 2: Integrated Deployment

Build React app and serve from Node.js:

```powershell
# Build React app
cd client
npm run build
cd ..

# Copy build to backend public folder (or update server.js)
# Start backend
npm start
```

Update `server.js` to serve React build:
```javascript
app.use(express.static(path.join(__dirname, 'client/dist')));
```

## 🔍 Testing Multiple Users

### Local Testing
1. Open `http://localhost:5173` in Chrome
2. Open `http://localhost:5173` in Firefox (or Incognito)
3. Click "Start Video Chat" in both
4. They should connect!

### Network Testing
1. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Access from another device: `http://YOUR_IP:5173`
3. Make sure firewall allows connections

## 🐛 Common Issues

### Port Already in Use
```powershell
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### WebSocket Connection Failed
- Ensure backend is running on port 3000
- Check browser console for errors
- Verify WebSocket URL in `client/src/services/websocket.js`

### Camera/Microphone Access
- Use HTTPS in production (required for getUserMedia)
- Grant browser permissions
- Check if camera/mic is used by another app

## 📊 Monitoring

### Check Server Health
```powershell
curl http://localhost:3000/api/health
```

### Check Server Stats
```powershell
curl http://localhost:3000/api/stats
```

## 🎨 Features

### Backend
- ✅ WebSocket server with reconnection
- ✅ User matching queue
- ✅ Room management
- ✅ WebRTC signaling relay
- ✅ Connection tracking
- ✅ Rate limiting
- ✅ Comprehensive logging

### Frontend
- ✅ React 18 with hooks
- ✅ Vite for fast development
- ✅ Tailwind CSS styling
- ✅ Zustand state management
- ✅ WebRTC peer connections
- ✅ Text chat interface
- ✅ Media controls (audio/video toggle)
- ✅ Responsive design

## 🔐 Security

- Helmet.js for HTTP headers
- CORS configuration
- Rate limiting
- Input sanitization
- IP-based connection limits
- Secure WebSocket (wss://) in production

## 📝 Environment Variables

### Backend (.env)
```env
PORT=3000
NODE_ENV=development
MAX_CONNECTIONS_PER_IP=5
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env)
```env
VITE_WS_URL=ws://localhost:3000/ws
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make your changes
4. Test thoroughly
5. Submit pull request

## 📄 License

MIT

---

Happy coding! 🎉
