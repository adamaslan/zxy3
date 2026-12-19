/**
 * Redis Client Singleton
 *
 * Provides a single, managed Redis connection with:
 * - Automatic connection pooling
 * - Error handling and reconnection
 * - Health checks
 * - Graceful shutdown
 * - Development fallback to in-memory cache
 *
 * Usage:
 * const redis = require('./lib/redis');
 * await redis.get('key');
 * await redis.set('key', 'value', { EX: 3600 });
 */

const { createClient } = require('redis');
const logger = require('./logger');

/**
 * Redis client singleton
 * Lazy-initialized on first use
 */
let redisClient = null;
let clientPromise = null;
let isConnecting = false;

// Hard time caps so a Redis endpoint that accepts TCP but never answers
// (deleted instance, redis:// vs rediss:// scheme mismatch, dead network path)
// can never stall a request forever. On timeout we degrade to the in-memory
// cache instead of hanging the API route.
const CONNECT_TIMEOUT_MS = Number(process.env.REDIS_CONNECT_TIMEOUT_MS) || 5000;
const COMMAND_TIMEOUT_MS = Number(process.env.REDIS_COMMAND_TIMEOUT_MS) || 2000;

function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Run a Redis command with a hard deadline. A timeout leaves node-redis's
 * command in its reply queue, so retire the whole client to bound that queue.
 */
async function runRedisCommand(client, promise, label) {
  try {
    return await withTimeout(promise, COMMAND_TIMEOUT_MS, `[Redis] ${label}`);
  } catch (error) {
    if (error.message.includes('timed out')) {
      if (redisClient === client) {
        redisClient = null;
        clientPromise = null;
        isConnecting = false;
      }
      try {
        Promise.resolve(client.disconnect()).catch(() => {});
      } catch (_) { /* best effort */ }
    }
    throw error;
  }
}

/**
 * Initialize Redis client
 * Returns a connected client or null if Redis is unavailable
 */
async function initializeRedis() {
  if (redisClient) {
    return redisClient;
  }

  if (clientPromise) {
    return clientPromise;
  }

  if (isConnecting) {
    // Wait for ongoing connection attempt
    return clientPromise;
  }

  isConnecting = true;

  let client;
  let connecting;
  let abandoned = false;
  clientPromise = (async () => {
    try {
      const redisUrl = process.env.REDIS_URL || process.env.zxy3a_REDIS_URL;

      if (!redisUrl) {
        logger.warn('[Redis] REDIS_URL not set, skipping Redis connection');
        isConnecting = false;
        return null;
      }

      logger.info(`[Redis] Connecting to ${new URL(redisUrl).hostname}`);

      client = createClient({
        url: redisUrl,
        socket: {
          reconnectStrategy: (retries) => {
            if (abandoned) return false;
            const delay = Math.min(retries * 50, 500);
            logger.warn(`[Redis] Reconnection attempt ${retries}, delay ${delay}ms`);
            return delay;
          },
          // Match the outer deadline so a TCP/TLS handshake is destroyed even
          // if node-redis has not yet assigned the socket to the client.
          connectTimeout: CONNECT_TIMEOUT_MS,
          noDelay: true
        }
      });

      // Error handler
      client.on('error', (error) => {
        logger.error(`[Redis] Client error: ${error.message}`);
      });

      client.on('connect', () => {
        logger.info('[Redis] Connected');
      });

      client.on('reconnecting', () => {
        logger.warn('[Redis] Reconnecting...');
      });

      // Connect (bounded: a stalled handshake must not hang requests)
      connecting = client.connect();
      await withTimeout(connecting, CONNECT_TIMEOUT_MS, '[Redis] connect');

      redisClient = client;
      isConnecting = false;

      return client;
    } catch (error) {
      logger.error(`[Redis] Failed to connect: ${error.message}`);
      // node-redis cannot close a socket it has not assigned yet, and a second
      // disconnect() throws. So stop retries now and close once connect settles.
      abandoned = true;
      if (connecting) {
        connecting.then(() => client.disconnect()).catch(() => {});
      }
      isConnecting = false;
      redisClient = null;
      clientPromise = null;

      // Don't throw - allow graceful degradation
      return null;
    }
  })();

  return clientPromise;
}

/**
 * Get Redis client (lazy initialization)
 * Returns null if Redis is unavailable
 */
async function getClient() {
  if (!redisClient) {
    await initializeRedis();
  }
  return redisClient;
}

/**
 * Check if Redis is connected
 */
async function isConnected() {
  const client = await getClient();
  if (!client) return false;

  try {
    await runRedisCommand(client, client.ping(), 'PING');
    return true;
  } catch {
    return false;
  }
}

/**
 * Wrapper for get with error handling
 */
async function get(key) {
  try {
    const client = await getClient();
    if (!client) return null;

    const value = await runRedisCommand(client, client.get(key), 'GET');
    if (value) {
      logger.debug(`[Redis] Cache HIT: ${key}`);
    }
    return value;
  } catch (error) {
    logger.warn(`[Redis] Get failed for ${key}: ${error.message}`);
    return null;
  }
}

/**
 * Wrapper for set with error handling
 * Options: { EX: seconds, PX: milliseconds, NX, XX }
 */
async function set(key, value, options = {}) {
  try {
    const client = await getClient();
    if (!client) return false;

    await runRedisCommand(client, client.set(key, value, options), 'SET');
    logger.debug(`[Redis] Cache SET: ${key}`);
    return true;
  } catch (error) {
    logger.warn(`[Redis] Set failed for ${key}: ${error.message}`);
    return false;
  }
}

/**
 * Wrapper for del with error handling
 */
async function del(key) {
  try {
    const client = await getClient();
    if (!client) return false;

    const deleted = await runRedisCommand(client, client.del(key), 'DEL');
    if (deleted > 0) {
      logger.debug(`[Redis] Cache DELETE: ${key}`);
    }
    return deleted > 0;
  } catch (error) {
    logger.warn(`[Redis] Delete failed for ${key}: ${error.message}`);
    return false;
  }
}

/**
 * Wrapper for exists with error handling
 */
async function exists(key) {
  try {
    const client = await getClient();
    if (!client) return false;

    const exists = await runRedisCommand(client, client.exists(key), 'EXISTS');
    return exists === 1;
  } catch (error) {
    logger.warn(`[Redis] Exists check failed for ${key}: ${error.message}`);
    return false;
  }
}

/**
 * Wrapper for expire with error handling
 * Sets TTL on existing key
 */
async function expire(key, seconds) {
  try {
    const client = await getClient();
    if (!client) return false;

    await runRedisCommand(client, client.expire(key, seconds), 'EXPIRE');
    logger.debug(`[Redis] Cache EXPIRE: ${key} (${seconds}s)`);
    return true;
  } catch (error) {
    logger.warn(`[Redis] Expire failed for ${key}: ${error.message}`);
    return false;
  }
}

/**
 * Wrapper for invalidate by pattern (SCAN-based)
 * Used for cache invalidation by prefix
 */
async function deleteByPattern(pattern) {
  let deleted = 0;
  try {
    const client = await getClient();
    if (!client) return 0;

    let cursor = '0';

    do {
      const result = await runRedisCommand(client, client.scan(cursor, {
        MATCH: pattern,
        COUNT: 100
      }), 'SCAN');

      cursor = result.cursor;
      const keys = result.keys || [];

      for (const key of keys) {
        deleted += await runRedisCommand(client, client.del(key), 'DEL');
      }
    } while (Number(cursor) !== 0);

    logger.debug(`[Redis] Cache DELETE pattern: ${pattern} (${deleted} keys)`);
    return deleted;
  } catch (error) {
    logger.warn(`[Redis] Pattern delete failed for ${pattern}: ${error.message}`);
    return deleted;
  }
}

/**
 * Health check endpoint
 */
async function healthCheck() {
  try {
    const client = await getClient();
    if (!client) {
      return { status: 'unavailable', message: 'Redis not connected' };
    }

    const pong = await runRedisCommand(client, client.ping(), 'PING');
    const info = await runRedisCommand(client, client.info('stats'), 'INFO');

    return {
      status: 'healthy',
      message: 'Redis is connected and responding',
      connected: true,
      pong,
      stats: info ? parseInfoStats(info) : {}
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      message: error.message,
      connected: false
    };
  }
}

/**
 * Parse Redis INFO stats response
 */
function parseInfoStats(info) {
  const lines = info.split('\r\n');
  const stats = {};

  lines.forEach(line => {
    if (line && !line.startsWith('#')) {
      const [key, value] = line.split(':');
      if (key && value) {
        stats[key] = isNaN(value) ? value : Number(value);
      }
    }
  });

  return stats;
}

/**
 * Graceful shutdown
 */
async function disconnect() {
  if (redisClient) {
    try {
      logger.info('[Redis] Disconnecting...');
      await redisClient.quit();
      redisClient = null;
      clientPromise = null;
      logger.info('[Redis] Disconnected');
    } catch (error) {
      logger.error(`[Redis] Error during disconnect: ${error.message}`);
    }
  }
}

/**
 * Reset client (for testing)
 */
function reset() {
  redisClient = null;
  clientPromise = null;
  isConnecting = false;
}

module.exports = {
  // Connection management
  getClient,
  isConnected,
  disconnect,
  reset,

  // Core operations
  get,
  set,
  del,
  exists,
  expire,
  deleteByPattern,

  // Health & diagnostics
  healthCheck
};
