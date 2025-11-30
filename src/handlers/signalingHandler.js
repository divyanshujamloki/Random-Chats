import { logger } from '../utils/logger.js';

export function handleWebRTCSignaling(ws, payload, roomManager) {
    const userId = ws.userId;
    const room = roomManager.getRoomByUserId(userId);

    if (!room) {
        ws.send(
            JSON.stringify({
                type: 'error',
                message: 'Not in a room for WebRTC signaling',
            })
        );
        return;
    }

    const partnerId = room.user1Id === userId ? room.user2Id : room.user1Id;
    const partnerWs = room.user1Id === userId ? room.user2Ws : room.user1Ws;

    if (!partnerWs || partnerWs.readyState !== 1) {
        ws.send(
            JSON.stringify({
                type: 'error',
                message: 'Partner not available',
            })
        );
        return;
    }

    // Forward signaling data to partner
    const { type: signalType, data } = payload;

    partnerWs.send(
        JSON.stringify({
            type: 'webrtc-signal',
            signalType,
            data,
            senderId: userId,
            timestamp: Date.now(),
        })
    );

    logger.info(`WebRTC signal (${signalType}) forwarded from ${userId} to ${partnerId}`);
}

export function handleIceCandidate(ws, payload, roomManager) {
    const userId = ws.userId;
    const room = roomManager.getRoomByUserId(userId);

    if (!room) {
        return;
    }

    const partnerWs = room.user1Id === userId ? room.user2Ws : room.user1Ws;

    if (partnerWs && partnerWs.readyState === 1) {
        partnerWs.send(
            JSON.stringify({
                type: 'ice-candidate',
                candidate: payload.candidate,
                senderId: userId,
                timestamp: Date.now(),
            })
        );
    }
}
