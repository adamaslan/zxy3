jest.mock('redis', () => ({ createClient: jest.fn() }));
jest.mock('../../lib/logger', () => ({ debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() }));

const { createClient } = require('redis');
const redis = require('../../lib/redis');

const originalUrl = process.env.REDIS_URL;
const originalFallbackUrl = process.env.zxy3a_REDIS_URL;
let client;

beforeEach(() => {
  redis.reset();
  jest.clearAllMocks();
  delete process.env.REDIS_URL;
  delete process.env.zxy3a_REDIS_URL;
  client = Object.fromEntries(['on', 'connect', 'ping', 'info', 'get', 'set', 'del', 'exists', 'expire', 'scan', 'quit'].map(name => [name, jest.fn()]));
  createClient.mockReturnValue(client);
});

afterEach(() => {
  if (originalUrl === undefined) delete process.env.REDIS_URL;
  else process.env.REDIS_URL = originalUrl;
  if (originalFallbackUrl === undefined) delete process.env.zxy3a_REDIS_URL;
  else process.env.zxy3a_REDIS_URL = originalFallbackUrl;
});

test('returns safe defaults without attempting a connection when unconfigured', async () => {
  await expect(redis.getClient()).resolves.toBeNull();
  await expect(redis.isConnected()).resolves.toBe(false);
  await expect(redis.get('art')).resolves.toBeNull();
  await expect(redis.set('art', '{}')).resolves.toBe(false);
  await expect(redis.del('art')).resolves.toBe(false);
  await expect(redis.exists('art')).resolves.toBe(false);
  await expect(redis.expire('art', 15)).resolves.toBe(false);
  await expect(redis.deleteByPattern('art:*')).resolves.toBe(0);
  await expect(redis.healthCheck()).resolves.toMatchObject({ status: 'unavailable' });
  expect(createClient).not.toHaveBeenCalled();
});

test('shares connection attempts, honors the legacy URL and permits clean reconnect', async () => {
  process.env.zxy3a_REDIS_URL = 'redis://legacy.test';
  let connected;
  client.connect.mockReturnValueOnce(new Promise(resolve => { connected = resolve; }));
  const first = redis.getClient();
  const second = redis.getClient();
  connected();
  expect(await Promise.all([first, second])).toEqual([client, client]);
  expect(createClient).toHaveBeenCalledTimes(1);
  const [{ url, socket }] = createClient.mock.calls[0];
  expect(url).toBe('redis://legacy.test');
  expect(socket.reconnectStrategy(1)).toBe(50);
  expect(socket.reconnectStrategy(20)).toBe(500);
  expect(client.on.mock.calls.map(([event]) => event)).toEqual(['error', 'connect', 'reconnecting']);
  await redis.disconnect();
  expect(client.quit).toHaveBeenCalledTimes(1);
  process.env.REDIS_URL = 'redis://primary.test';
  await expect(redis.getClient()).resolves.toBe(client);
  expect(createClient).toHaveBeenLastCalledWith(expect.objectContaining({ url: 'redis://primary.test' }));
});

test('wraps real operation results and scans every page of a pattern', async () => {
  process.env.REDIS_URL = 'redis://unit.test';
  client.ping.mockResolvedValue('PONG');
  client.info.mockResolvedValueOnce('# Stats\r\nhits:17\r\nrole:master\r\njunk\r\n\r\n').mockResolvedValueOnce(null);
  client.get.mockResolvedValueOnce('value').mockResolvedValueOnce(null);
  client.del.mockResolvedValueOnce(1).mockResolvedValueOnce(0).mockResolvedValue(1);
  client.exists.mockResolvedValueOnce(1).mockResolvedValueOnce(0);
  client.scan.mockResolvedValueOnce({ cursor: '3', keys: ['art:1', 'art:2'] }).mockResolvedValueOnce({ cursor: '0' });
  await expect(redis.isConnected()).resolves.toBe(true);
  await expect(redis.healthCheck()).resolves.toMatchObject({ status: 'healthy', pong: 'PONG', stats: { hits: 17, role: 'master' } });
  await expect(redis.healthCheck()).resolves.toMatchObject({ stats: {} });
  await expect(redis.get('art')).resolves.toBe('value');
  await expect(redis.get('absent')).resolves.toBeNull();
  await expect(redis.set('art', 'value')).resolves.toBe(true);
  expect(client.set).toHaveBeenCalledWith('art', 'value', {});
  await expect(redis.del('art')).resolves.toBe(true);
  await expect(redis.del('absent')).resolves.toBe(false);
  await expect(redis.exists('art')).resolves.toBe(true);
  await expect(redis.exists('absent')).resolves.toBe(false);
  await expect(redis.expire('art', 15)).resolves.toBe(true);
  expect(client.expire).toHaveBeenCalledWith('art', 15);
  await expect(redis.deleteByPattern('art:*')).resolves.toBe(2);
  expect(client.scan).toHaveBeenNthCalledWith(2, '3', { MATCH: 'art:*', COUNT: 100 });
  expect(client.del.mock.calls.slice(-2)).toEqual([['art:1'], ['art:2']]);
});

test('degrades safely after a failed connection and failed commands', async () => {
  process.env.REDIS_URL = 'redis://unit.test';
  client.connect.mockRejectedValueOnce(new Error('down'));
  await expect(redis.getClient()).resolves.toBeNull();
  await expect(redis.getClient()).resolves.toBe(client);
  for (const method of ['ping', 'get', 'set', 'del', 'exists', 'expire', 'scan', 'quit']) client[method].mockRejectedValue(new Error('down'));
  await expect(redis.isConnected()).resolves.toBe(false);
  await expect(redis.healthCheck()).resolves.toMatchObject({ status: 'unhealthy', connected: false, message: 'down' });
  await expect(redis.get('art')).resolves.toBeNull();
  for (const [method,args] of [['set',['art','value']],['del',['art']],['exists',['art']],['expire',['art',15]]]) await expect(redis[method](...args)).resolves.toBe(false);
  await expect(redis.deleteByPattern('art:*')).resolves.toBe(0);
  await expect(redis.disconnect()).resolves.toBeUndefined();
});
