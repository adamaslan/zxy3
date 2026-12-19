/**
 * Redis resilience regression tests
 *
 * Production outage: /api/v2/* routes hung indefinitely because
 * client.connect() never settled (Redis endpoint accepted TCP but never
 * answered). Every later request awaited the same never-resolving
 * connection promise. The client must instead time out and degrade to
 * the in-memory cache.
 *
 * These tests mock the `redis` module — no real server needed.
 */

process.env.REDIS_URL = 'redis://unreachable.invalid:6379';
process.env.REDIS_CONNECT_TIMEOUT_MS = '150';
process.env.REDIS_COMMAND_TIMEOUT_MS = '150';

jest.mock('redis', () => ({ createClient: jest.fn() }));

const { createClient } = require('redis');
const redis = require('../../lib/redis');

const NEVER = () => new Promise(() => {});

function fakeClient(overrides = {}) {
  return {
    connect: jest.fn().mockResolvedValue(undefined),
    disconnect: jest.fn().mockResolvedValue(undefined),
    quit: jest.fn().mockResolvedValue(undefined),
    get: jest.fn().mockResolvedValue('cached-value'),
    set: jest.fn().mockResolvedValue('OK'),
    del: jest.fn().mockResolvedValue(1),
    ping: jest.fn().mockResolvedValue('PONG'),
    on: jest.fn(),
    ...overrides,
  };
}

afterEach(() => {
  redis.reset();
  jest.clearAllMocks();
});

describe('Redis resilience timeouts', () => {
  it('returns null when connect() hangs instead of stalling forever', async () => {
    const client = fakeClient({ connect: jest.fn(NEVER) });
    createClient.mockReturnValue(client);

    const start = Date.now();
    const value = await redis.get('k');

    expect(value).toBeNull();
    expect(Date.now() - start).toBeLessThan(2000);
    expect(createClient).toHaveBeenCalledWith(expect.objectContaining({
      socket: expect.objectContaining({ connectTimeout: 150 })
    }));
  });

  it('retries a fresh connection after a connect timeout', async () => {
    createClient
      .mockReturnValueOnce(fakeClient({ connect: jest.fn(NEVER) }))
      .mockReturnValueOnce(fakeClient());

    await expect(redis.get('k')).resolves.toBeNull();
    await expect(redis.get('k')).resolves.toBe('cached-value');
    expect(createClient).toHaveBeenCalledTimes(2);
  });

  it('bounds commands on a connected but unresponsive client', async () => {
    const stalledClient = fakeClient({ get: jest.fn(NEVER) });
    const healthyClient = fakeClient();
    createClient.mockReturnValueOnce(stalledClient).mockReturnValueOnce(healthyClient);

    const start = Date.now();
    const value = await redis.get('k');

    expect(value).toBeNull();
    expect(Date.now() - start).toBeLessThan(2000);
    expect(stalledClient.disconnect).toHaveBeenCalledTimes(1);
    await expect(redis.get('k')).resolves.toBe('cached-value');
    expect(createClient).toHaveBeenCalledTimes(2);
  });

  it('reports not connected when ping hangs', async () => {
    createClient.mockReturnValue(fakeClient({ ping: jest.fn(NEVER) }));

    await expect(redis.isConnected()).resolves.toBe(false);
  });

  it('closes a connection that completes after the deadline', async () => {
    let finishConnect;
    const client = fakeClient({
      connect: jest.fn(() => new Promise((resolve) => { finishConnect = resolve; })),
    });
    createClient.mockReturnValue(client);

    await expect(redis.get('k')).resolves.toBeNull();
    expect(client.disconnect).not.toHaveBeenCalled();
    finishConnect();
    await new Promise((resolve) => setImmediate(resolve));

    expect(client.disconnect).toHaveBeenCalledTimes(1);
  });

  it('reports keys already deleted when a later DEL hangs', async () => {
    const del = jest.fn().mockResolvedValueOnce(1).mockImplementation(NEVER);
    createClient.mockReturnValue(fakeClient({
      scan: jest.fn().mockResolvedValue({ cursor: '0', keys: ['a', 'b'] }),
      del,
    }));

    await expect(redis.deleteByPattern('p:*')).resolves.toBe(1);
  });

  it('stops scanning when the cursor comes back as the number 0', async () => {
    const scan = jest.fn().mockResolvedValueOnce({ cursor: 0, keys: ['a', 'gone'] });
    const del = jest.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(0);
    createClient.mockReturnValue(fakeClient({ scan, del }));

    await expect(redis.deleteByPattern('p:*')).resolves.toBe(1);
    expect(scan).toHaveBeenCalledTimes(1);
  });

  it('still works normally when Redis is healthy', async () => {
    createClient.mockReturnValue(fakeClient());

    await expect(redis.get('k')).resolves.toBe('cached-value');
    await expect(redis.isConnected()).resolves.toBe(true);
    await expect(redis.set('k', 'v')).resolves.toBe(true);
  });
});
