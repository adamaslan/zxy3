/**
 * Uses the real `redis` library with a stubbed TCP socket: a handshake that
 * completes after our deadline must not leave an open connection behind.
 */

process.env.REDIS_URL = 'redis://late.invalid:6379';
process.env.REDIS_CONNECT_TIMEOUT_MS = '100';

const net = require('net');
const { EventEmitter } = require('events');
const redis = require('../../lib/redis');

it('destroys a socket that connects after the deadline', async () => {
  const socket = new EventEmitter();
  for (const method of ['setTimeout', 'setNoDelay', 'setKeepAlive', 'cork', 'uncork']) {
    socket[method] = () => socket;
  }
  socket.write = () => true;
  socket.destroy = jest.fn();
  const connect = jest.spyOn(net, 'connect').mockReturnValue(socket);

  await expect(redis.get('k')).resolves.toBeNull();
  socket.emit('connect');
  await new Promise((resolve) => setTimeout(resolve, 20));

  expect(socket.destroy).toHaveBeenCalled();
  connect.mockRestore();
});
