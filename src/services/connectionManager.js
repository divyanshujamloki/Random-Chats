import { logger } from '../utils/logger.js';
import { config } from '../config/config.js';

export class ConnectionManager {
    constructor() {
        this.connections = new Map(); // userId -> { ws, ip, connectedAt }
        this.ipConnections = new Map(); // ip -> Set<userId>
    }

    addConnection(userId, ws, ip) {
        // Track by user ID
        this.connections.set(userId, {
            ws,
            ip,
            connectedAt: Date.now(),
        });

        // Track connections per IP
        if (!this.ipConnections.has(ip)) {
            this.ipConnections.set(ip, new Set());
        }
        this.ipConnections.get(ip).add(userId);

        logger.info(`Connection added for user ${userId} from ${ip}`);
    }

    removeConnection(userId) {
        const connection = this.connections.get(userId);

        if (!connection) {
            return false;
        }

        const { ip } = connection;

        // Remove from IP tracking
        if (this.ipConnections.has(ip)) {
            this.ipConnections.get(ip).delete(userId);

            if (this.ipConnections.get(ip).size === 0) {
                this.ipConnections.delete(ip);
            }
        }

        // Remove connection
        this.connections.delete(userId);
        logger.info(`Connection removed for user ${userId}`);

        return true;
    }

    getConnection(userId) {
        return this.connections.get(userId);
    }

    canConnect(ip) {
        const connectionsFromIp = this.ipConnections.get(ip);

        if (!connectionsFromIp) {
            return true;
        }

        return connectionsFromIp.size < config.security.maxConnectionsPerIp;
    }

    getConnectionCount() {
        return this.connections.size;
    }

    getConnectionCountByIp(ip) {
        const connections = this.ipConnections.get(ip);
        return connections ? connections.size : 0;
    }

    getStats() {
        const now = Date.now();
        const durations = Array.from(this.connections.values()).map(
            conn => now - conn.connectedAt
        );

        return {
            totalConnections: this.connections.size,
            uniqueIPs: this.ipConnections.size,
            averageConnectionDuration:
                durations.length > 0
                    ? durations.reduce((a, b) => a + b, 0) / durations.length
                    : 0,
            longestConnection: durations.length > 0 ? Math.max(...durations) : 0,
        };
    }

    cleanup() {
        const now = Date.now();
        const timeout = 10 * 60 * 1000; // 10 minutes of inactivity

        for (const [userId, connection] of this.connections.entries()) {
            const duration = now - connection.connectedAt;

            if (duration > timeout || connection.ws.readyState !== 1) {
                this.removeConnection(userId);
                logger.info(`Cleaned up stale connection for user ${userId}`);
            }
        }
    }
}
