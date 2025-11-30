# Video Chat React Client

Modern React frontend for the WebSocket-based random video chat application. Built with Vite, React 18, Tailwind CSS, and Zustand for state management.

## 🚀 Features

- ⚛️ **React 18** with hooks and modern patterns
- ⚡ **Vite** for lightning-fast development
- 🎨 **Tailwind CSS** for beautiful, responsive UI
- 🔄 **Zustand** for simple, efficient state management
- 🔌 **WebSocket** integration for real-time communication
- 📹 **WebRTC** for peer-to-peer video/audio
- 🎯 **Hot Toast** for elegant notifications
- 📱 **Fully Responsive** design

## 📁 Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── Header.jsx           # App header with connection status
│   │   ├── VideoPlayer.jsx      # Reusable video component
│   │   ├── WelcomeScreen.jsx    # Initial landing screen
│   │   ├── SearchingScreen.jsx  # Partner search UI
│   │   ├── ChatControls.jsx     # Video call controls
│   │   └── TextChat.jsx         # Text messaging interface
│   ├── services/
│   │   ├── websocket.js         # WebSocket service
│   │   └── webrtc.js            # WebRTC manager
│   ├── store/
│   │   └── appStore.js          # Zustand state management
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # App entry point
│   └── index.css                # Global styles
├── index.html
├── vite.config.js               # Vite configuration
├── tailwind.config.cjs          # Tailwind configuration
├── postcss.config.cjs           # PostCSS configuration
└── package.json
```

## 🛠️ Installation

1. **Navigate to client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open browser:**
   ```
   http://localhost:5173
   ```

## 📋 Available Scripts

- `npm run dev` - Start Vite development server with HMR
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔧 Configuration

### Vite Proxy Configuration

The Vite config includes proxy settings to connect to the Node.js backend:

```javascript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
    },
    '/ws': {
      target: 'ws://localhost:3000',
      ws: true,
      changeOrigin: true,
    },
  },
}
```

### WebSocket Connection

The app automatically connects to `ws://localhost:3000/ws`. For production, update the WebSocket URL in `src/services/websocket.js`:

```javascript
const wsUrl = `${protocol}//${window.location.hostname}:3000/ws`;
```

## 🎨 Component Overview

### State Management (Zustand)

The app uses Zustand for centralized state management:

```javascript
const {
  connectionStatus,    // 'connected' | 'disconnected' | 'error'
  isSearching,        // Boolean - searching for partner
  isInChat,           // Boolean - in active chat
  localStream,        // MediaStream - local video/audio
  remoteStream,       // MediaStream - partner's video/audio
  audioEnabled,       // Boolean - mic state
  videoEnabled,       // Boolean - camera state
  messages,           // Array - chat messages
} = useAppStore();
```

### Actions

```javascript
// Initialize connection
await initializeWebSocket();

// Start searching
await startSearch();

// Stop searching
stopSearch();

// Send message
sendMessage('Hello!');

// Toggle media
toggleAudio();
toggleVideo();

// Navigate
nextPartner();
stopChat();
```

## 🔌 WebSocket Events

### Receiving Messages

The app handles these server messages:

- `connected` - Connection established
- `match-found` - Partner found
- `searching` - Waiting for partner
- `partner-disconnected` - Partner left
- `chat-message` - Text message received
- `webrtc-signal` - WebRTC signaling (offer/answer)
- `ice-candidate` - ICE candidate exchange

### Sending Messages

The app sends these messages:

- `find-partner` - Start searching
- `stop-search` - Cancel search
- `disconnect-chat` - Leave chat
- `chat-message` - Send text message
- `webrtc-signal` - WebRTC signaling
- `ice-candidate` - ICE candidate

## 🎥 WebRTC Flow

1. **Initialize Media**
   ```javascript
   const stream = await webrtcManager.initialize({ audio: true, video: true });
   ```

2. **Create Peer Connection**
   ```javascript
   webrtcManager.createPeerConnection(isInitiator);
   ```

3. **Exchange Signaling**
   - Initiator creates offer → sends to partner
   - Partner receives offer → creates answer → sends back
   - Both exchange ICE candidates

4. **Stream Connected**
   - Remote stream becomes available
   - Video/audio flows between peers

## 🎨 Styling

The app uses Tailwind CSS with custom configuration:

### Custom Colors

```javascript
colors: {
  primary: '#6366f1',
  secondary: '#8b5cf6',
  danger: '#ef4444',
  success: '#10b981',
  surface: '#1e293b',
  bg: '#0f172a',
}
```

### Responsive Design

All components are fully responsive with mobile-first approach:
- Desktop: Side-by-side video layout
- Mobile: Stacked video layout
- Text chat: Fixed position overlay

## 🚀 Production Build

1. **Build the app:**
   ```bash
   npm run build
   ```

2. **Output directory:**
   ```
   client/dist/
   ```

3. **Serve static files:**
   ```bash
   npm run preview
   ```

### Deployment Options

#### Option 1: Serve with Node.js Backend

Update your backend `server.js`:

```javascript
app.use(express.static(path.join(__dirname, 'client/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});
```

#### Option 2: Deploy to Vercel/Netlify

Update WebSocket URL to use environment variables:

```javascript
const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3000/ws';
```

Create `.env`:
```
VITE_WS_URL=wss://your-backend.com/ws
```

## 🔐 Security Considerations

- WebSocket URL uses `wss://` in production (secure WebSocket)
- HTTPS required for `getUserMedia` API
- Input sanitization for text messages
- Rate limiting handled by backend

## 🐛 Troubleshooting

### Camera/Microphone Issues
- Ensure HTTPS (required for `getUserMedia`)
- Check browser permissions
- Verify no other app is using camera/mic

### WebSocket Connection Issues
- Verify backend is running on port 3000
- Check browser console for errors
- Ensure firewall allows WebSocket connections

### Video Not Connecting
- Check STUN server accessibility
- Verify both peers have compatible codecs
- Review browser console for WebRTC errors

## 📦 Dependencies

### Core
- `react` ^18.2.0
- `react-dom` ^18.2.0
- `zustand` ^4.4.7

### UI
- `react-icons` ^4.12.0
- `react-hot-toast` ^2.4.1
- `tailwindcss` ^3.3.6

### Build Tools
- `vite` ^5.0.8
- `@vitejs/plugin-react` ^4.2.1

## 🤝 Contributing

The React frontend is designed to be modular and extensible:

1. Add new components in `src/components/`
2. Extend state in `src/store/appStore.js`
3. Add new services in `src/services/`
4. Update styles in Tailwind config

## 📝 License

MIT

---

Built with ❤️ using React + Vite + Tailwind CSS
