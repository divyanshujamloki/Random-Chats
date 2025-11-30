import { create } from 'zustand';
import { wsService } from '../services/websocket';
import { WebRTCManager } from '../services/webrtc';
import toast from 'react-hot-toast';

export const useAppStore = create((set, get) => ({
    // Connection state
    connectionStatus: 'disconnected',
    userId: null,

    // Chat state
    isSearching: false,
    isInChat: false,
    partnerId: null,
    roomId: null,
    isInitiator: false,

    // Media state
    localStream: null,
    remoteStream: null,
    audioEnabled: true,
    videoEnabled: true,

    // Messages
    messages: [],

    // WebRTC manager instance
    webrtcManager: null,

    // Initialize WebSocket connection
    initializeWebSocket: async () => {
        try {
            await wsService.connect();
            set({ connectionStatus: 'connected' });
            toast.success('Connected to server');

            // Setup WebSocket handlers
            const store = get();
            store.setupWebSocketHandlers();
        } catch (error) {
            console.error('WebSocket connection error:', error);
            set({ connectionStatus: 'error' });
            toast.error('Failed to connect to server');
        }
    },

    // Setup WebSocket message handlers
    setupWebSocketHandlers: () => {
        const store = get();

        wsService.onConnectionStateChange((state) => {
            set({ connectionStatus: state });
            if (state === 'disconnected') {
                store.handleDisconnect();
            }
        });

        wsService.on('connected', (message) => {
            set({ userId: message.userId });
        });

        wsService.on('match-found', async (message) => {
            console.log('Match found:', message);
            set({
                partnerId: message.partnerId,
                roomId: message.roomId,
                isSearching: false,
                isInChat: true,
                isInitiator: wsService.userId < message.partnerId,
            });
            toast.success('Partner found! Connecting...');
            await store.startWebRTC();
        });

        wsService.on('searching', () => {
            set({ isSearching: true });
        });

        wsService.on('search-stopped', () => {
            set({ isSearching: false });
            toast.info('Search stopped');
        });

        wsService.on('partner-disconnected', () => {
            toast.info('Partner disconnected');
            store.handlePartnerDisconnect();
        });

        wsService.on('chat-ended', () => {
            store.handleChatEnd();
        });

        wsService.on('chat-message', (message) => {
            set((state) => ({
                messages: [
                    ...state.messages,
                    { text: message.message, isSent: false, timestamp: message.timestamp },
                ],
            }));
        });

        wsService.on('webrtc-signal', async (message) => {
            await store.handleWebRTCSignal(message);
        });

        wsService.on('ice-candidate', async (message) => {
            if (message.candidate && store.webrtcManager) {
                await store.webrtcManager.addIceCandidate(message.candidate);
            }
        });
    },

    // Start searching for a partner
    startSearch: async () => {
        try {
            const { audioEnabled, videoEnabled } = get();
            const webrtcManager = new WebRTCManager();

            const stream = await webrtcManager.initialize({
                audio: audioEnabled,
                video: videoEnabled,
            });

            set({
                localStream: stream,
                webrtcManager,
                isSearching: true,
            });

            wsService.findPartner();
            toast.success('Searching for a partner...');
        } catch (error) {
            console.error('Error starting search:', error);
            toast.error(error.message || 'Failed to access camera/microphone');
        }
    },

    // Stop searching
    stopSearch: () => {
        wsService.stopSearch();
        const { webrtcManager } = get();
        if (webrtcManager) {
            webrtcManager.cleanup();
        }
        set({
            isSearching: false,
            localStream: null,
            webrtcManager: null,
        });
    },

    // Start WebRTC connection
    startWebRTC: async () => {
        const { webrtcManager, isInitiator } = get();
        if (!webrtcManager) return;

        try {
            webrtcManager.createPeerConnection(isInitiator);

            // Setup callbacks
            webrtcManager.onRemoteStream((stream) => {
                console.log('Remote stream received');
                set({ remoteStream: stream });
                toast.success('Video connected!');
            });

            webrtcManager.onIceCandidate((candidate) => {
                wsService.sendIceCandidate(candidate);
            });

            webrtcManager.onConnectionStateChange((state) => {
                console.log('WebRTC connection state:', state);
                if (state === 'connected') {
                    toast.success('Video call established');
                } else if (state === 'disconnected' || state === 'failed') {
                    if (get().isInChat) {
                        toast.error('Connection lost');
                    }
                }
            });

            // If initiator, create and send offer
            if (isInitiator) {
                console.log('Creating offer as initiator');
                const offer = await webrtcManager.createOffer();
                wsService.sendWebRTCSignal('offer', offer);
            }
        } catch (error) {
            console.error('Error starting WebRTC:', error);
            toast.error('Failed to establish video connection');
        }
    },

    // Handle WebRTC signaling
    handleWebRTCSignal: async (message) => {
        const { webrtcManager } = get();
        if (!webrtcManager) return;

        try {
            const { signalType, data } = message;

            if (signalType === 'offer') {
                console.log('Received offer');
                await webrtcManager.handleOffer(data);
                const answer = await webrtcManager.createAnswer();
                wsService.sendWebRTCSignal('answer', answer);
            } else if (signalType === 'answer') {
                console.log('Received answer');
                await webrtcManager.handleAnswer(data);
            }
        } catch (error) {
            console.error('Error handling WebRTC signal:', error);
        }
    },

    // Send chat message
    sendMessage: (text) => {
        if (!text.trim() || !get().isInChat) return;

        wsService.sendChatMessage(text);
        set((state) => ({
            messages: [
                ...state.messages,
                { text, isSent: true, timestamp: Date.now() },
            ],
        }));
    },

    // Toggle audio
    toggleAudio: () => {
        const { webrtcManager, audioEnabled } = get();
        if (webrtcManager) {
            const newState = !audioEnabled;
            webrtcManager.toggleAudio(newState);
            set({ audioEnabled: newState });
            toast.success(newState ? 'Audio enabled' : 'Audio muted');
        }
    },

    // Toggle video
    toggleVideo: () => {
        const { webrtcManager, videoEnabled } = get();
        if (webrtcManager) {
            const newState = !videoEnabled;
            webrtcManager.toggleVideo(newState);
            set({ videoEnabled: newState });
            toast.success(newState ? 'Video enabled' : 'Video disabled');
        }
    },

    // Next partner
    nextPartner: async () => {
        toast.info('Looking for next partner...');
        wsService.disconnectChat();

        const { webrtcManager } = get();
        if (webrtcManager) {
            webrtcManager.close();
        }

        set({
            isInChat: false,
            partnerId: null,
            roomId: null,
            remoteStream: null,
            messages: [],
        });

        // Start new search
        await get().startSearch();
    },

    // Stop chat
    stopChat: () => {
        wsService.disconnectChat();
        get().handleChatEnd();
    },

    // Handle chat end
    handleChatEnd: () => {
        const { webrtcManager } = get();
        if (webrtcManager) {
            webrtcManager.cleanup();
        }

        set({
            isInChat: false,
            isSearching: false,
            partnerId: null,
            roomId: null,
            localStream: null,
            remoteStream: null,
            messages: [],
            webrtcManager: null,
        });

        toast.info('Chat ended');
    },

    // Handle partner disconnect
    handlePartnerDisconnect: () => {
        const { webrtcManager } = get();
        if (webrtcManager) {
            webrtcManager.close();
        }

        set({
            remoteStream: null,
        });
    },

    // Handle disconnect
    handleDisconnect: () => {
        const { webrtcManager } = get();
        if (webrtcManager) {
            webrtcManager.cleanup();
        }

        set({
            isInChat: false,
            isSearching: false,
            partnerId: null,
            roomId: null,
            localStream: null,
            remoteStream: null,
            messages: [],
            webrtcManager: null,
        });

        toast.error('Disconnected from server');
    },
}));
