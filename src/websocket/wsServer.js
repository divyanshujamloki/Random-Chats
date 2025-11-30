import { WebSocketServer } from 'ws';
import { v4 as uuidv4 } from 'uuid';
import { MatchingQueue } from '../services/matchingQueue.js';
import { RoomManager } from '../services/roomManager.js';
import { ConnectionManager } from '../services/connectionManager.js';
import { handleWebRTCSignaling } from '../handlers/signalingHandler.js';
import { logger } from '../utils/logger.js';
import { config } from '../config/config.js';

let wss;
const matchingQueue = new MatchingQueue();
const roomManager = new RoomManager();
const connectionManager = new ConnectionManager();

// Make available globally for stats
global.matchingQueue = matchingQueue;

export function createWebSocketServer(server) {
    wss = new WebSocketServer({
        server,
        path: config.wsPath,
        clientTracking: true,
    });

    logger.info(`WebSocket Server initialized on path ${config.wsPath}`);

    wss.on('connection', (ws, req) => {
        const clientId = uuidv4();
        const clientIp = req.socket.remoteAddress;

        // Check connection limits
        if (!connectionManager.canConnect(clientIp)) {
            logger.warn(`Connection rejected for ${clientIp}: too many connections`);
            ws.close(1008, 'Too many connections from this IP');
            return;
        }

        // Register connection
        connectionManager.addConnection(clientId, ws, clientIp);
        logger.info(`Client ${clientId} connected from ${clientIp}`);

        ws.userId = clientId;
        ws.isAlive = true;

        // Send welcome message
        ws.send(
            JSON.stringify({
                type: 'connected',
                userId: clientId,
                timestamp: Date.now(),
            })
        );

        // Handle incoming messages
        ws.on('message', async message => {
            try {
                const data = JSON.parse(message.toString());
                await handleMessage(ws, data);
            } catch (error) {
                logger.error(`Error handling message from ${clientId}:`, error);
                ws.send(
                    JSON.stringify({
                        type: 'error',
                        message: 'Invalid message format',
                    })
                );
            }
        });

        // Handle pong responses
        ws.on('pong', () => {
            ws.isAlive = true;
        });

        // Handle disconnection
        ws.on('close', () => {
            handleDisconnect(clientId);
        });

        // Handle errors
        ws.on('error', error => {
            logger.error(`WebSocket error for client ${clientId}:`, error);
        });
    });

    // Heartbeat to detect dead connections
    const heartbeatInterval = setInterval(() => {
        wss.clients.forEach(ws => {
            if (ws.isAlive === false) {
                logger.info(`Terminating inactive connection: ${ws.userId}`);
                return ws.terminate();
            }
            ws.isAlive = false;
            ws.ping();
        });
    }, 30000);

    wss.on('close', () => {
        clearInterval(heartbeatInterval);
    });

    return wss;
}

async function handleMessage(ws, data) {
    const { type, payload } = data;

    switch (type) {
        case 'find-partner':
            await handleFindPartner(ws, payload);
            break;

        case 'stop-search':
            handleStopSearch(ws);
            break;

        case 'disconnect-chat':
            handleDisconnectChat(ws);
            break;

        case 'chat-message':
            handleChatMessage(ws, payload);
            break;

        case 'webrtc-signal':
            handleWebRTCSignaling(ws, payload, roomManager);
            break;

        case 'ice-candidate':
            handleIceCandidate(ws, payload);
            break;

        default:
            logger.warn(`Unknown message type: ${type}`);
            ws.send(
                JSON.stringify({
                    type: 'error',
                    message: 'Unknown message type',
                })
            );
    }
}

async function handleFindPartner(ws, payload) {
    const userId = ws.userId;
    logger.info(`User ${userId} is searching for a partner`);

    // Remove from any existing room
    const existingRoom = roomManager.getRoomByUserId(userId);
    if (existingRoom) {
        roomManager.leaveRoom(userId);
    }

    // Add to matching queue with preferences
    matchingQueue.addUser(userId, ws, payload?.preferences || {});

    // Try to match
    const match = matchingQueue.findMatch(userId);

    if (match) {
        const { user1Id, user2Id } = match;
        const user1Ws = matchingQueue.getUser(user1Id)?.ws;
        const user2Ws = matchingQueue.getUser(user2Id)?.ws;

        // Create room
        const room = roomManager.createRoom(user1Id, user2Id, user1Ws, user2Ws);

        // Remove from queue
        matchingQueue.removeUser(user1Id);
        matchingQueue.removeUser(user2Id);

        // Notify both users
        const matchData = {
            type: 'match-found',
            roomId: room.id,
            partnerId: user2Id,
            timestamp: Date.now(),
        };

        user1Ws.send(
            JSON.stringify({
                ...matchData,
                partnerId: user2Id,
            })
        );

        user2Ws.send(
            JSON.stringify({
                ...matchData,
                partnerId: user1Id,
            })
        );

        logger.info(`Match created: ${user1Id} <-> ${user2Id} in room ${room.id}`);
    } else {
        ws.send(
            JSON.stringify({
                type: 'searching',
                message: 'Searching for a partner...',
            })
        );
    }
}

function handleStopSearch(ws) {
    const userId = ws.userId;
    matchingQueue.removeUser(userId);
    logger.info(`User ${userId} stopped searching`);

    ws.send(
        JSON.stringify({
            type: 'search-stopped',
            timestamp: Date.now(),
        })
    );
}

function handleDisconnectChat(ws) {
    const userId = ws.userId;
    const room = roomManager.getRoomByUserId(userId);

    if (room) {
        const partnerId = room.user1Id === userId ? room.user2Id : room.user1Id;
        const partnerWs = room.user1Id === userId ? room.user2Ws : room.user1Ws;

        // Notify partner
        if (partnerWs && partnerWs.readyState === 1) {
            partnerWs.send(
                JSON.stringify({
                    type: 'partner-disconnected',
                    message: 'Your partner has disconnected',
                    timestamp: Date.now(),
                })
            );
        }

        roomManager.closeRoom(room.id);
        logger.info(`User ${userId} disconnected from room ${room.id}`);
    }

    ws.send(
        JSON.stringify({
            type: 'chat-ended',
            timestamp: Date.now(),
        })
    );
}

function handleChatMessage(ws, payload) {
    const userId = ws.userId;
    const room = roomManager.getRoomByUserId(userId);

    if (!room) {
        ws.send(
            JSON.stringify({
                type: 'error',
                message: 'Not in a chat room',
            })
        );
        return;
    }

    const partnerId = room.user1Id === userId ? room.user2Id : room.user1Id;
    const partnerWs = room.user1Id === userId ? room.user2Ws : room.user1Ws;

    if (partnerWs && partnerWs.readyState === 1) {
        partnerWs.send(
            JSON.stringify({
                type: 'chat-message',
                message: payload.message,
                senderId: userId,
                timestamp: Date.now(),
            })
        );
    }
}

function handleIceCandidate(ws, payload) {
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
            })
        );
    }
}

function handleDisconnect(userId) {
    logger.info(`Client ${userId} disconnected`);

    // Remove from queue if searching
    matchingQueue.removeUser(userId);

    // Handle room disconnect
    const room = roomManager.getRoomByUserId(userId);
    if (room) {
        const partnerId = room.user1Id === userId ? room.user2Id : room.user1Id;
        const partnerWs = room.user1Id === userId ? room.user2Ws : room.user1Ws;

        // Notify partner
        if (partnerWs && partnerWs.readyState === 1) {
            partnerWs.send(
                JSON.stringify({
                    type: 'partner-disconnected',
                    message: 'Your partner has disconnected',
                    timestamp: Date.now(),
                })
            );
        }

        roomManager.closeRoom(room.id);
    }

    // Remove connection
    connectionManager.removeConnection(userId);
}
