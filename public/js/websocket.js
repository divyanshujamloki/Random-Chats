export class WebSocketManager {
    constructor() {
        this.ws = null;
        this.userId = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 2000;
        this.messageHandlers = new Map();
        this.onConnectionChange = null;
    }

    connect() {
        return new Promise((resolve, reject) => {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsUrl = `${protocol}//${window.location.hostname}:${window.location.port}/ws`;

            console.log('Connecting to WebSocket:', wsUrl);

            this.ws = new WebSocket(wsUrl);

            this.ws.onopen = () => {
                console.log('WebSocket connected');
                this.reconnectAttempts = 0;
                this.notifyConnectionChange('connected');
                resolve();
            };

            this.ws.onmessage = event => {
                try {
                    const message = JSON.parse(event.data);
                    this.handleMessage(message);
                } catch (error) {
                    console.error('Error parsing message:', error);
                }
            };

            this.ws.onerror = error => {
                console.error('WebSocket error:', error);
                this.notifyConnectionChange('error');
            };

            this.ws.onclose = event => {
                console.log('WebSocket closed:', event.code, event.reason);
                this.notifyConnectionChange('disconnected');

                // Attempt to reconnect
                if (this.reconnectAttempts < this.maxReconnectAttempts) {
                    this.reconnectAttempts++;
                    console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);

                    setTimeout(() => {
                        this.connect().catch(err => {
                            console.error('Reconnection failed:', err);
                        });
                    }, this.reconnectDelay * this.reconnectAttempts);
                } else {
                    console.error('Max reconnection attempts reached');
                    reject(new Error('Failed to connect after multiple attempts'));
                }
            };

            // Connection timeout
            setTimeout(() => {
                if (this.ws.readyState !== WebSocket.OPEN) {
                    reject(new Error('Connection timeout'));
                }
            }, 10000);
        });
    }

    handleMessage(message) {
        console.log('Received message:', message.type);

        // Handle connected message
        if (message.type === 'connected') {
            this.userId = message.userId;
            console.log('User ID:', this.userId);
        }

        // Call registered handlers
        const handler = this.messageHandlers.get(message.type);
        if (handler) {
            handler(message);
        }

        // Call wildcard handler
        const wildcardHandler = this.messageHandlers.get('*');
        if (wildcardHandler) {
            wildcardHandler(message);
        }
    }

    on(type, handler) {
        this.messageHandlers.set(type, handler);
    }

    off(type) {
        this.messageHandlers.delete(type);
    }

    send(type, payload = {}) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            const message = {
                type,
                payload,
                timestamp: Date.now(),
            };

            this.ws.send(JSON.stringify(message));
            console.log('Sent message:', type);
            return true;
        } else {
            console.warn('WebSocket not connected, cannot send message');
            return false;
        }
    }

    findPartner(preferences = {}) {
        return this.send('find-partner', { preferences });
    }

    stopSearch() {
        return this.send('stop-search');
    }

    disconnectChat() {
        return this.send('disconnect-chat');
    }

    sendChatMessage(message) {
        return this.send('chat-message', { message });
    }

    sendWebRTCSignal(signalType, data) {
        return this.send('webrtc-signal', { type: signalType, data });
    }

    sendIceCandidate(candidate) {
        return this.send('ice-candidate', { candidate });
    }

    notifyConnectionChange(state) {
        if (this.onConnectionChange) {
            this.onConnectionChange(state);
        }
    }

    close() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }

    isConnected() {
        return this.ws && this.ws.readyState === WebSocket.OPEN;
    }
}
