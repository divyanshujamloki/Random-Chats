import { WebSocketManager } from './websocket.js';
import { WebRTCManager } from './webrtc.js';
import { UIManager } from './ui.js';

class VideoChatApp {
    constructor() {
        this.ws = new WebSocketManager();
        this.webrtc = new WebRTCManager();
        this.ui = new UIManager();

        this.state = {
            isSearching: false,
            isInChat: false,
            isInitiator: false,
            partnerId: null,
            roomId: null,
        };

        this.initialize();
    }

    async initialize() {
        try {
            // Connect to WebSocket server
            await this.ws.connect();
            this.ui.setConnectionStatus('connected', 'Connected');
            this.ui.showNotification('Connected to server', 'success');

            // Setup WebSocket handlers
            this.setupWebSocketHandlers();

            // Setup UI handlers
            this.setupUIHandlers();

            // Setup WebRTC callbacks
            this.setupWebRTCCallbacks();

        } catch (error) {
            console.error('Initialization error:', error);
            this.ui.setConnectionStatus('error', 'Connection failed');
            this.ui.showNotification('Failed to connect to server', 'error');
        }
    }

    setupWebSocketHandlers() {
        // Connection state changes
        this.ws.onConnectionChange = state => {
            if (state === 'connected') {
                this.ui.setConnectionStatus('connected', 'Connected');
            } else if (state === 'disconnected') {
                this.ui.setConnectionStatus('disconnected', 'Disconnected');
                this.handleDisconnect();
            } else if (state === 'error') {
                this.ui.setConnectionStatus('error', 'Connection error');
            }
        };

        // Match found
        this.ws.on('match-found', async message => {
            console.log('Match found:', message);
            this.state.partnerId = message.partnerId;
            this.state.roomId = message.roomId;
            this.state.isSearching = false;
            this.state.isInChat = true;

            this.ui.showScreen('chat');
            this.ui.showNotification('Partner found! Connecting...', 'success');

            // Determine who initiates the WebRTC connection
            this.state.isInitiator = this.ws.userId < this.state.partnerId;

            // Start WebRTC connection
            await this.startWebRTC();
        });

        // Searching
        this.ws.on('searching', message => {
            this.ui.setSearchingMessage(message.message || 'Searching for a partner...');
        });

        // Search stopped
        this.ws.on('search-stopped', () => {
            this.state.isSearching = false;
            this.ui.showScreen('welcome');
            this.ui.showNotification('Search stopped', 'info');
        });

        // Partner disconnected
        this.ws.on('partner-disconnected', message => {
            this.ui.showNotification('Partner disconnected', 'info');
            this.handlePartnerDisconnect();
        });

        // Chat ended
        this.ws.on('chat-ended', () => {
            this.handleChatEnd();
        });

        // Chat message
        this.ws.on('chat-message', message => {
            this.ui.addChatMessage(message.message, false);
        });

        // WebRTC signals
        this.ws.on('webrtc-signal', async message => {
            await this.handleWebRTCSignal(message);
        });

        // ICE candidate
        this.ws.on('ice-candidate', async message => {
            if (message.candidate) {
                await this.webrtc.addIceCandidate(message.candidate);
            }
        });
    }

    setupUIHandlers() {
        // Start button
        this.ui.elements.startBtn?.addEventListener('click', async () => {
            await this.startSearch();
        });

        // Stop search button
        this.ui.elements.stopSearchBtn?.addEventListener('click', () => {
            this.stopSearch();
        });

        // Next button
        this.ui.elements.nextBtn?.addEventListener('click', async () => {
            await this.nextPartner();
        });

        // Stop button
        this.ui.elements.stopBtn?.addEventListener('click', () => {
            this.stopChat();
        });

        // Toggle audio button
        this.ui.elements.toggleAudioBtn?.addEventListener('click', () => {
            const enabled = !this.webrtc.isAudioEnabled();
            this.webrtc.toggleAudio(enabled);
            this.ui.updateControlButton('toggleAudioBtn', enabled);
            this.ui.showNotification(enabled ? 'Audio enabled' : 'Audio muted', 'info');
        });

        // Toggle video button
        this.ui.elements.toggleVideoBtn?.addEventListener('click', () => {
            const enabled = !this.webrtc.isVideoEnabled();
            this.webrtc.toggleVideo(enabled);
            this.ui.updateControlButton('toggleVideoBtn', enabled);
            this.ui.showNotification(enabled ? 'Video enabled' : 'Video disabled', 'info');
        });

        // Toggle chat button
        this.ui.elements.toggleChatBtn?.addEventListener('click', () => {
            this.ui.toggleTextChat();
        });

        // Send message
        this.ui.onSendMessage = () => {
            const message = this.ui.getChatInput();
            if (message && this.state.isInChat) {
                this.ws.sendChatMessage(message);
                this.ui.addChatMessage(message, true);
                this.ui.clearChatInput();
            }
        };
    }

    setupWebRTCCallbacks() {
        // Remote stream received
        this.webrtc.onRemoteStream = stream => {
            console.log('Remote stream received');
            this.ui.setRemoteStream(stream);
            this.ui.showNotification('Video connected!', 'success');
        };

        // ICE candidate
        this.webrtc.onIceCandidate = candidate => {
            this.ws.sendIceCandidate(candidate);
        };

        // Connection state change
        this.webrtc.onConnectionStateChange = state => {
            console.log('WebRTC connection state:', state);

            if (state === 'connected') {
                this.ui.showNotification('Video call established', 'success');
            } else if (state === 'disconnected' || state === 'failed') {
                this.ui.setRemoteStatus('Disconnected');
                if (this.state.isInChat) {
                    this.ui.showNotification('Connection lost', 'error');
                }
            }
        };
    }

    async startSearch() {
        try {
            // Get media settings
            const settings = this.ui.getMediaSettings();

            // Initialize media
            const stream = await this.webrtc.initialize({
                audio: settings.audio,
                video: settings.video,
            });

            this.ui.setLocalStream(stream);

            // Start search
            this.state.isSearching = true;
            this.ws.findPartner();
            this.ui.showScreen('searching');
            this.ui.showNotification('Searching for a partner...', 'info');

        } catch (error) {
            console.error('Error starting search:', error);
            this.ui.showNotification(error.message || 'Failed to access camera/microphone', 'error');
            this.ui.showScreen('welcome');
        }
    }

    stopSearch() {
        this.state.isSearching = false;
        this.ws.stopSearch();
        this.webrtc.cleanup();
        this.ui.clearLocalVideo();
        this.ui.showScreen('welcome');
    }

    async startWebRTC() {
        try {
            // Create peer connection
            this.webrtc.createPeerConnection(this.state.isInitiator);

            // If initiator, create and send offer
            if (this.state.isInitiator) {
                console.log('Creating offer as initiator');
                const offer = await this.webrtc.createOffer();
                this.ws.sendWebRTCSignal('offer', offer);
            }
        } catch (error) {
            console.error('Error starting WebRTC:', error);
            this.ui.showNotification('Failed to establish video connection', 'error');
        }
    }

    async handleWebRTCSignal(message) {
        try {
            const { signalType, data } = message;

            if (signalType === 'offer') {
                console.log('Received offer');
                await this.webrtc.handleOffer(data);
                const answer = await this.webrtc.createAnswer();
                this.ws.sendWebRTCSignal('answer', answer);
            } else if (signalType === 'answer') {
                console.log('Received answer');
                await this.webrtc.handleAnswer(data);
            }
        } catch (error) {
            console.error('Error handling WebRTC signal:', error);
        }
    }

    async nextPartner() {
        this.ui.showNotification('Looking for next partner...', 'info');

        // Disconnect current chat
        this.ws.disconnectChat();

        // Clean up WebRTC
        this.webrtc.close();
        this.ui.clearRemoteVideo();
        this.ui.clearChatMessages();

        // Reset state
        this.state.isInChat = false;
        this.state.partnerId = null;
        this.state.roomId = null;

        // Start new search
        await this.startSearch();
    }

    stopChat() {
        this.ws.disconnectChat();
        this.handleChatEnd();
    }

    handleChatEnd() {
        this.state.isInChat = false;
        this.state.partnerId = null;
        this.state.roomId = null;

        this.webrtc.cleanup();
        this.ui.clearRemoteVideo();
        this.ui.clearLocalVideo();
        this.ui.clearChatMessages();
        this.ui.toggleTextChat(false);
        this.ui.showScreen('welcome');
        this.ui.showNotification('Chat ended', 'info');
    }

    handlePartnerDisconnect() {
        this.ui.setRemoteStatus('Partner disconnected');
        this.webrtc.close();
        this.ui.clearRemoteVideo();

        // Allow user to find next partner
        setTimeout(() => {
            if (this.state.isInChat) {
                this.ui.showNotification('Click "Next" to find another partner', 'info');
            }
        }, 1000);
    }

    handleDisconnect() {
        if (this.state.isInChat || this.state.isSearching) {
            this.webrtc.cleanup();
            this.ui.clearLocalVideo();
            this.ui.clearRemoteVideo();
            this.ui.showScreen('welcome');
            this.ui.showNotification('Disconnected from server', 'error');

            this.state.isInChat = false;
            this.state.isSearching = false;
            this.state.partnerId = null;
            this.state.roomId = null;
        }
    }
}

// Initialize app when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new VideoChatApp();
    });
} else {
    new VideoChatApp();
}
