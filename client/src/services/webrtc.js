// WebRTC Manager for handling peer connections
const configuration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ],
};

export class WebRTCManager {
    constructor() {
        this.peerConnection = null;
        this.localStream = null;
        this.remoteStream = null;
        this.isInitiator = false;
        this.pendingCandidates = [];
        this.onRemoteStreamCallback = null;
        this.onConnectionStateChangeCallback = null;
        this.onIceCandidateCallback = null;
    }

    async initialize(constraints = { video: true, audio: true }) {
        try {
            this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log('Local stream obtained:', this.localStream.id);
            return this.localStream;
        } catch (error) {
            console.error('Error accessing media devices:', error);
            throw new Error('Failed to access camera/microphone. Please grant permissions.');
        }
    }

    createPeerConnection(isInitiator = false) {
        this.isInitiator = isInitiator;
        this.peerConnection = new RTCPeerConnection(configuration);

        if (this.localStream) {
            this.localStream.getTracks().forEach((track) => {
                this.peerConnection.addTrack(track, this.localStream);
            });
        }

        this.peerConnection.ontrack = (event) => {
            console.log('Received remote track:', event.track.kind);

            if (!this.remoteStream) {
                this.remoteStream = new MediaStream();
            }

            this.remoteStream.addTrack(event.track);

            if (this.onRemoteStreamCallback) {
                this.onRemoteStreamCallback(this.remoteStream);
            }
        };

        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                console.log('New ICE candidate:', event.candidate.type);
                if (this.onIceCandidateCallback) {
                    this.onIceCandidateCallback(event.candidate);
                }
            }
        };

        this.peerConnection.onconnectionstatechange = () => {
            console.log('Connection state:', this.peerConnection.connectionState);

            if (this.onConnectionStateChangeCallback) {
                this.onConnectionStateChangeCallback(this.peerConnection.connectionState);
            }
        };

        this.peerConnection.oniceconnectionstatechange = () => {
            console.log('ICE connection state:', this.peerConnection.iceConnectionState);
        };

        console.log('PeerConnection created, isInitiator:', this.isInitiator);
    }

    async createOffer() {
        if (!this.peerConnection) {
            throw new Error('PeerConnection not initialized');
        }

        try {
            const offer = await this.peerConnection.createOffer({
                offerToReceiveAudio: true,
                offerToReceiveVideo: true,
            });

            await this.peerConnection.setLocalDescription(offer);
            console.log('Created and set local offer');
            return offer;
        } catch (error) {
            console.error('Error creating offer:', error);
            throw error;
        }
    }

    async createAnswer() {
        if (!this.peerConnection) {
            throw new Error('PeerConnection not initialized');
        }

        try {
            const answer = await this.peerConnection.createAnswer();
            await this.peerConnection.setLocalDescription(answer);
            console.log('Created and set local answer');
            return answer;
        } catch (error) {
            console.error('Error creating answer:', error);
            throw error;
        }
    }

    async handleOffer(offer) {
        if (!this.peerConnection) {
            throw new Error('PeerConnection not initialized');
        }

        try {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
            console.log('Set remote offer');
            await this.addPendingCandidates();
        } catch (error) {
            console.error('Error handling offer:', error);
            throw error;
        }
    }

    async handleAnswer(answer) {
        if (!this.peerConnection) {
            throw new Error('PeerConnection not initialized');
        }

        try {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
            console.log('Set remote answer');
            await this.addPendingCandidates();
        } catch (error) {
            console.error('Error handling answer:', error);
            throw error;
        }
    }

    async addIceCandidate(candidate) {
        if (!this.peerConnection) {
            console.warn('PeerConnection not ready, queueing candidate');
            this.pendingCandidates.push(candidate);
            return;
        }

        if (!this.peerConnection.remoteDescription) {
            console.warn('Remote description not set, queueing candidate');
            this.pendingCandidates.push(candidate);
            return;
        }

        try {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            console.log('Added ICE candidate');
        } catch (error) {
            console.error('Error adding ICE candidate:', error);
        }
    }

    async addPendingCandidates() {
        if (this.pendingCandidates.length > 0) {
            console.log(`Adding ${this.pendingCandidates.length} pending candidates`);

            for (const candidate of this.pendingCandidates) {
                try {
                    await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
                } catch (error) {
                    console.error('Error adding pending candidate:', error);
                }
            }

            this.pendingCandidates = [];
        }
    }

    toggleAudio(enabled) {
        if (this.localStream) {
            this.localStream.getAudioTracks().forEach((track) => {
                track.enabled = enabled;
            });
            return enabled;
        }
        return false;
    }

    toggleVideo(enabled) {
        if (this.localStream) {
            this.localStream.getVideoTracks().forEach((track) => {
                track.enabled = enabled;
            });
            return enabled;
        }
        return false;
    }

    isAudioEnabled() {
        if (this.localStream) {
            const audioTrack = this.localStream.getAudioTracks()[0];
            return audioTrack ? audioTrack.enabled : false;
        }
        return false;
    }

    isVideoEnabled() {
        if (this.localStream) {
            const videoTrack = this.localStream.getVideoTracks()[0];
            return videoTrack ? videoTrack.enabled : false;
        }
        return false;
    }

    onRemoteStream(callback) {
        this.onRemoteStreamCallback = callback;
    }

    onIceCandidate(callback) {
        this.onIceCandidateCallback = callback;
    }

    onConnectionStateChange(callback) {
        this.onConnectionStateChangeCallback = callback;
    }

    close() {
        console.log('Closing WebRTC connection');

        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }

        this.remoteStream = null;
        this.isInitiator = false;
        this.pendingCandidates = [];
    }

    stopLocalStream() {
        if (this.localStream) {
            this.localStream.getTracks().forEach((track) => {
                track.stop();
            });
            this.localStream = null;
            console.log('Local stream stopped');
        }
    }

    cleanup() {
        this.close();
        this.stopLocalStream();
    }
}
