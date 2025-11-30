import dotenv from 'dotenv';
dotenv.config();

export const config = {
    port: parseInt(process.env.PORT) || 3000,
    wsPort: parseInt(process.env.WS_PORT) || 8080,
    wsPath: process.env.WS_PATH || '/ws',
    nodeEnv: process.env.NODE_ENV || 'development',

    security: {
        maxConnectionsPerIp: parseInt(process.env.MAX_CONNECTIONS_PER_IP) || 5,
        rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
        rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    },

    session: {
        timeoutMs: parseInt(process.env.SESSION_TIMEOUT_MS) || 30 * 60 * 1000,
        matchingTimeoutMs: parseInt(process.env.MATCHING_TIMEOUT_MS) || 30 * 1000,
    },

    logging: {
        level: process.env.LOG_LEVEL || 'info',
        file: process.env.LOG_FILE || './logs/app.log',
    },
};
