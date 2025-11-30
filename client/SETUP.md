# 🚀 Setup Instructions - React Video Chat Client

## Prerequisites

Before you begin, ensure you have:
- ✅ Node.js 18+ installed
- ✅ npm or yarn package manager
- ✅ A modern web browser (Chrome, Firefox, Edge)
- ✅ Backend server running on port 3000

## Installation Steps

### Step 1: Install Backend Dependencies

```powershell
# From project root
npm install
```

### Step 2: Install React Client Dependencies

```powershell
# Navigate to client directory
cd client

# Install dependencies
npm install
```

### Step 3: Start Backend Server

```powershell
# From project root (new terminal)
npm run dev
```

You should see:
```
HTTP Server running on port 3000
WebSocket Server initialized on path /ws
Environment: development
```

### Step 4: Start React Client

```powershell
# From client directory (new terminal)
cd client
npm run dev
```

You should see:
```
VITE v5.0.8  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 5: Open Browser

Navigate to: **http://localhost:5173**

## Quick Start with Script

Instead of manual steps, use the automated script:

```powershell
# From project root
.\start.ps1
```

This will:
1. ✅ Check Node.js installation
2. ✅ Install dependencies if needed
3. ✅ Start both backend and frontend
4. ✅ Open browser automatically

## Verification Checklist

### Backend Running ✅
- [ ] Terminal shows "HTTP Server running on port 3000"
- [ ] No error messages in console
- [ ] Can access http://localhost:3000/api/health

### Frontend Running ✅
- [ ] Terminal shows "ready in XXX ms"
- [ ] No build errors
- [ ] Can access http://localhost:5173

### WebSocket Connected ✅
- [ ] Browser console shows "WebSocket connected"
- [ ] Header shows green "Connected" status
- [ ] No red error messages

### Camera/Microphone ✅
- [ ] Browser requests permissions
- [ ] Can see yourself in preview
- [ ] Audio/video toggles work

## Testing the Connection

### Single Browser Test
1. Open http://localhost:5173
2. Click "Start Video Chat"
3. Should see yourself in "You" video
4. Status should show "Searching..."

### Two Browser Test
1. Open http://localhost:5173 in **Chrome**
2. Open http://localhost:5173 in **Firefox** (or Incognito)
3. Click "Start Video Chat" in **both**
4. Should connect automatically
5. Should see each other's video
6. Test text chat, audio/video toggles

### Network Test (Different Devices)
1. Find your IP address:
   ```powershell
   ipconfig
   # Look for IPv4 Address (e.g., 192.168.1.100)
   ```
2. On another device, open: `http://YOUR_IP:5173`
3. Both devices click "Start Video Chat"
4. Should connect!

## Troubleshooting

### ❌ Backend Not Starting

**Problem**: Port 3000 already in use

**Solution**:
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID)
taskkill /PID <PID> /F

# Or change port in .env
PORT=3001
```

### ❌ Frontend Not Starting

**Problem**: Port 5173 already in use

**Solution**:
```powershell
# Vite will automatically try 5174, 5175, etc.
# Or kill the process
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### ❌ WebSocket Connection Failed

**Problem**: "WebSocket closed" or "Connection failed"

**Solutions**:
1. Ensure backend is running first
2. Check backend console for errors
3. Verify WebSocket URL in `client/src/services/websocket.js`
4. Disable browser extensions (ad blockers)

### ❌ Camera/Microphone Not Working

**Problem**: "Failed to access camera/microphone"

**Solutions**:
1. Grant browser permissions when prompted
2. Check Windows privacy settings (Camera/Microphone access)
3. Close other apps using camera/mic (Zoom, Teams, etc.)
4. Try a different browser
5. Use HTTPS (required in production)

### ❌ Video Not Connecting

**Problem**: Can't see partner's video

**Solutions**:
1. Check browser console for WebRTC errors
2. Both users must grant permissions
3. Verify STUN servers are accessible
4. Check firewall settings
5. Test with both users on same network first

### ❌ Build Errors in Editor

**Problem**: "Unknown at rule @tailwind"

**Solution**: This is normal in CSS files. The app will build correctly.

## Development Tips

### Hot Module Replacement (HMR)
The React app supports HMR - changes automatically reload:
- ✅ Component changes → instant update
- ✅ Style changes → instant update
- ⚠️ State changes → page refresh

### Backend Auto-reload
Backend uses nodemon - changes automatically restart:
- ✅ Server changes → auto restart
- ⚠️ Kills active connections

### Browser DevTools
Essential keyboard shortcuts:
- `F12` → Open DevTools
- `Ctrl+Shift+I` → Open DevTools
- `Ctrl+Shift+C` → Inspect element
- `Ctrl+Shift+J` → Console

### Console Logging
Look for these messages:

**Backend Console:**
```
✓ HTTP Server running on port 3000
✓ WebSocket Server initialized
✓ Client <id> connected
✓ Match created: <user1> <-> <user2>
```

**Browser Console:**
```
✓ WebSocket connected
✓ User ID: <uuid>
✓ Local stream obtained
✓ PeerConnection created
✓ Received remote track: video
✓ Connection state: connected
```

## Environment Configuration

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

## Production Deployment

### 1. Build React App
```powershell
cd client
npm run build
```

Output: `client/dist/`

### 2. Configure Backend for Production

Option A: Serve React from Node.js
```javascript
// server.js
app.use(express.static(path.join(__dirname, 'client/dist')));
```

Option B: Deploy separately
- Backend → Heroku, AWS, DigitalOcean
- Frontend → Vercel, Netlify, Cloudflare Pages

### 3. Update WebSocket URL
```javascript
// client/src/services/websocket.js
const wsUrl = 'wss://your-backend.com/ws';
```

### 4. Use HTTPS
Required for:
- getUserMedia API
- Secure WebSocket (wss://)
- Production deployment

## Resource Usage

### Expected Resource Usage
- **Backend**: ~50MB RAM, <1% CPU (idle)
- **Frontend Dev**: ~200MB RAM, ~5% CPU
- **Browser Tab**: ~100MB RAM per tab

### Scaling Considerations
- Backend can handle 100+ concurrent connections
- Use Redis for multi-server scaling
- Consider TURN servers for better NAT traversal

## Next Steps

Once setup is complete:

1. ✅ Test with 2 browsers locally
2. ✅ Test on local network
3. ✅ Add custom features
4. ✅ Customize styling
5. ✅ Deploy to production

## Support & Documentation

- 📖 [Main README](../README.md)
- 📖 [Quick Start Guide](../QUICKSTART.md)
- 📖 [Client README](./README.md)
- 📖 [Implementation Details](./IMPLEMENTATION.md)
- 📖 [Project Structure](../PROJECT_STRUCTURE.md)

## Common Commands Reference

```powershell
# Backend
npm install              # Install dependencies
npm run dev             # Start dev server
npm start               # Start production
npm run lint            # Lint code
npm run format          # Format code

# Frontend
cd client
npm install             # Install dependencies
npm run dev            # Start dev server
npm run build          # Build for production
npm run preview        # Preview production build
npm run lint           # Lint code

# Both Services
.\start.ps1            # Start both automatically
.\stop.ps1             # Stop both services

# Check Processes
netstat -ano | findstr :3000    # Check backend port
netstat -ano | findstr :5173    # Check frontend port
```

## Success Indicators

You'll know everything is working when:

✅ Backend shows "HTTP Server running on port 3000"
✅ Frontend shows "ready in XXX ms"
✅ Browser shows green "Connected" status
✅ Can see yourself in video preview
✅ Two browsers can find and connect to each other
✅ Video and audio work both ways
✅ Text chat sends/receives messages
✅ Controls (Next, Stop, Audio, Video) work

---

**Happy coding!** 🎉 If you encounter issues, check the troubleshooting section or the documentation files.
