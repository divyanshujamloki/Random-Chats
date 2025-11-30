import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger.js';

export class MatchingQueue {
    constructor() {
        this.queue = new Map(); // userId -> { ws, joinedAt, preferences }
        this.activeSearches = new Set();
    }

    addUser(userId, ws, preferences = {}) {
        if (this.queue.has(userId)) {
            logger.warn(`User ${userId} already in queue`);
            return false;
        }

        this.queue.set(userId, {
            ws,
            joinedAt: Date.now(),
            preferences,
        });

        this.activeSearches.add(userId);
        logger.info(`User ${userId} added to matching queue (${this.queue.size} users waiting)`);
        return true;
    }

    removeUser(userId) {
        const removed = this.queue.delete(userId);
        this.activeSearches.delete(userId);

        if (removed) {
            logger.info(`User ${userId} removed from matching queue (${this.queue.size} users waiting)`);
        }

        return removed;
    }

    getUser(userId) {
        return this.queue.get(userId);
    }

    findMatch(userId) {
        if (!this.queue.has(userId)) {
            return null;
        }

        const currentUser = this.queue.get(userId);

        // Find another user in the queue (excluding current user)
        for (const [otherUserId, otherUser] of this.queue.entries()) {
            if (otherUserId === userId) {
                continue;
            }

            // Check if both users' WebSockets are still open
            if (
                currentUser.ws.readyState === 1 &&
                otherUser.ws.readyState === 1
            ) {
                // Simple matching - can be enhanced with preferences
                logger.info(`Match found: ${userId} <-> ${otherUserId}`);
                return {
                    user1Id: userId,
                    user2Id: otherUserId,
                };
            }
        }

        return null;
    }

    getQueueSize() {
        return this.queue.size;
    }

    getStats() {
        const now = Date.now();
        const waitTimes = Array.from(this.queue.values()).map(
            user => now - user.joinedAt
        );

        return {
            queueSize: this.queue.size,
            activeSearches: this.activeSearches.size,
            averageWaitTime:
                waitTimes.length > 0
                    ? waitTimes.reduce((a, b) => a + b, 0) / waitTimes.length
                    : 0,
            longestWaitTime: waitTimes.length > 0 ? Math.max(...waitTimes) : 0,
        };
    }

    cleanup() {
        const now = Date.now();
        const timeout = 5 * 60 * 1000; // 5 minutes

        for (const [userId, user] of this.queue.entries()) {
            if (now - user.joinedAt > timeout || user.ws.readyState !== 1) {
                this.removeUser(userId);
                logger.info(`Cleaned up inactive user ${userId} from queue`);
            }
        }
    }
}
