export class UIManager {
    constructor() {
        this.elements = {
            // Screens
            welcomeScreen: document.getElementById('welcomeScreen'),
            searchingScreen: document.getElementById('searchingScreen'),
            chatScreen: document.getElementById('chatScreen'),

            // Videos
            localVideo: document.getElementById('localVideo'),
            remoteVideo: document.getElementById('remoteVideo'),
            remoteStatus: document.getElementById('remoteStatus'),

            // Buttons
            startBtn: document.getElementById('startBtn'),
            stopSearchBtn: document.getElementById('stopSearchBtn'),
            nextBtn: document.getElementById('nextBtn'),
            stopBtn: document.getElementById('stopBtn'),
            toggleAudioBtn: document.getElementById('toggleAudioBtn'),
            toggleVideoBtn: document.getElementById('toggleVideoBtn'),
            toggleChatBtn: document.getElementById('toggleChatBtn'),

            // Settings
            enableAudio: document.getElementById('enableAudio'),
            enableVideo: document.getElementById('enableVideo'),

            // Text Chat
            textChatSection: document.getElementById('textChatSection'),
            chatMessages: document.getElementById('chatMessages'),
            chatInput: document.getElementById('chatInput'),
            sendMessageBtn: document.getElementById('sendMessageBtn'),
            closeChatBtn: document.getElementById('closeChatBtn'),

            // Status
            connectionStatus: document.getElementById('connectionStatus'),
            statusText: document.getElementById('statusText'),
            onlineCount: document.getElementById('onlineCount'),
            searchingMessage: document.getElementById('searchingMessage'),

            // Notifications
            notifications: document.getElementById('notifications'),
        };

        this.currentScreen = 'welcome';
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Chat input
        this.elements.chatInput?.addEventListener('keypress', e => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.onSendMessage?.();
            }
        });

        this.elements.sendMessageBtn?.addEventListener('click', () => {
            this.onSendMessage?.();
        });

        this.elements.closeChatBtn?.addEventListener('click', () => {
            this.toggleTextChat(false);
        });
    }

    showScreen(screenName) {
        // Hide all screens
        Object.values(this.elements).forEach(element => {
            if (element?.classList?.contains('screen')) {
                element.classList.remove('active');
            }
        });

        // Show requested screen
        const screen = this.elements[`${screenName}Screen`];
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = screenName;
        }
    }

    setLocalStream(stream) {
        if (this.elements.localVideo) {
            this.elements.localVideo.srcObject = stream;
        }
    }

    setRemoteStream(stream) {
        if (this.elements.remoteVideo) {
            this.elements.remoteVideo.srcObject = stream;
            this.setRemoteStatus('Connected');
        }
    }

    setRemoteStatus(status) {
        if (this.elements.remoteStatus) {
            this.elements.remoteStatus.textContent = status;
            this.elements.remoteStatus.style.display = status ? 'flex' : 'none';
        }
    }

    setConnectionStatus(status, text) {
        if (this.elements.statusText) {
            this.elements.statusText.textContent = text;
        }

        const statusDot = this.elements.connectionStatus?.querySelector('.status-dot');
        if (statusDot) {
            statusDot.classList.toggle('connected', status === 'connected');
        }
    }

    updateOnlineCount(count) {
        if (this.elements.onlineCount) {
            this.elements.onlineCount.textContent = `${count} online`;
        }
    }

    setSearchingMessage(message) {
        if (this.elements.searchingMessage) {
            this.elements.searchingMessage.textContent = message;
        }
    }

    toggleTextChat(show = null) {
        const shouldShow = show !== null ? show : !this.elements.textChatSection.classList.contains('active');

        if (this.elements.textChatSection) {
            this.elements.textChatSection.classList.toggle('active', shouldShow);
        }

        if (this.elements.toggleChatBtn) {
            this.elements.toggleChatBtn.classList.toggle('active', shouldShow);
        }
    }

    addChatMessage(message, isSent = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${isSent ? 'sent' : 'received'}`;
        messageDiv.textContent = message;

        if (this.elements.chatMessages) {
            this.elements.chatMessages.appendChild(messageDiv);
            this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
        }
    }

    getChatInput() {
        return this.elements.chatInput?.value.trim() || '';
    }

    clearChatInput() {
        if (this.elements.chatInput) {
            this.elements.chatInput.value = '';
        }
    }

    clearChatMessages() {
        if (this.elements.chatMessages) {
            this.elements.chatMessages.innerHTML = '';
        }
    }

    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        this.elements.notifications?.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, duration);
    }

    updateControlButton(buttonName, active) {
        const button = this.elements[buttonName];
        if (button) {
            button.classList.toggle('active', active);
        }
    }

    setButtonEnabled(buttonName, enabled) {
        const button = this.elements[buttonName];
        if (button) {
            button.disabled = !enabled;
        }
    }

    getMediaSettings() {
        return {
            audio: this.elements.enableAudio?.checked ?? true,
            video: this.elements.enableVideo?.checked ?? true,
        };
    }

    clearRemoteVideo() {
        if (this.elements.remoteVideo) {
            this.elements.remoteVideo.srcObject = null;
        }
        this.setRemoteStatus('Not connected');
    }

    clearLocalVideo() {
        if (this.elements.localVideo) {
            this.elements.localVideo.srcObject = null;
        }
    }
}

// Add CSS animation for slide out
const style = document.createElement('style');
style.textContent = `
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
