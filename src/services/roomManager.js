import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger.js';

export class RoomManager {
    constructor() {
        this.rooms = new Map(); // roomId -> { id, user1Id, user2Id, user1Ws, user2Ws, createdAt }
        this.userRooms = new Map(); // userId -> roomId
    }

    createRoom(user1Id, user2Id, user1Ws, user2Ws) {
        const roomId = uuidv4();

        const room = {
            id: roomId,
            user1Id,
            user2Id,
            user1Ws,
            user2Ws,
            createdAt: Date.now(),
        };

        this.rooms.set(roomId, room);
        this.userRooms.set(user1Id, roomId);
        this.userRooms.set(user2Id, roomId);

        logger.info(`Room ${roomId} created with users ${user1Id} and ${user2Id}`);
        return room;
    }

    getRoom(roomId) {
        return this.rooms.get(roomId);
    }

    getRoomByUserId(userId) {
        const roomId = this.userRooms.get(userId);
        return roomId ? this.rooms.get(roomId) : null;
    }

    leaveRoom(userId) {
        const roomId = this.userRooms.get(userId);

        if (!roomId) {
            return false;
        }

        const room = this.rooms.get(roomId);

        if (room) {
            // Notify the other user
            const partnerId = room.user1Id === userId ? room.user2Id : room.user1Id;
            const partnerWs = room.user1Id === userId ? room.user2Ws : room.user1Ws;

            if (partnerWs && partnerWs.readyState === 1) {
                partnerWs.send(
                    JSON.stringify({
                        type: 'partner-left',
                        message: 'Your partner has left the chat',
                        timestamp: Date.now(),
                    })
                );
            }

            this.closeRoom(roomId);
        }

        return true;
    }

    closeRoom(roomId) {
        const room = this.rooms.get(roomId);

        if (!room) {
            return false;
        }

        // Remove user mappings
        this.userRooms.delete(room.user1Id);
        this.userRooms.delete(room.user2Id);

        // Remove room
        this.rooms.delete(roomId);

        logger.info(`Room ${roomId} closed`);
        return true;
    }

    getRoomCount() {
        return this.rooms.size;
    }

    getUserCount() {
        return this.userRooms.size;
    }

    getStats() {
        return {
            activeRooms: this.rooms.size,
            activeUsers: this.userRooms.size,
            rooms: Array.from(this.rooms.values()).map(room => ({
                id: room.id,
                users: [room.user1Id, room.user2Id],
                createdAt: room.createdAt,
                duration: Date.now() - room.createdAt,
            })),
        };
    }

    cleanup() {
        const now = Date.now();
        const maxDuration = 2 * 60 * 60 * 1000; // 2 hours

        for (const [roomId, room] of this.rooms.entries()) {
            const duration = now - room.createdAt;

            // Check if room is too old or connections are dead
            if (
                duration > maxDuration ||
                room.user1Ws.readyState !== 1 ||
                room.user2Ws.readyState !== 1
            ) {
                this.closeRoom(roomId);
                logger.info(`Cleaned up room ${roomId} (duration: ${duration}ms)`);
            }
        }
    }
}
