const { InMemoryCache, cacheAPI, withCache, withCacheHeaders, withCombinedCaching, generateCacheKey } = require('../../lib/middleware/cache');

const request = (method = 'GET', query = {}) => ({ method, path: '/art', query });
function response() {
  const res = { statusCode: 200, setHeader: jest.fn(), json: jest.fn() };
  res.status = jest.fn(code => { res.statusCode = code; return res; });
  return res;
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => { cacheAPI.clear(); jest.useRealTimers(); });

test('expires entries, restarts timers when overwritten and preserves indefinite entries', () => {
  const cache = new InMemoryCache();
  cache.set('temporary', 1, 3);
  cache.set('persistent', 1, 0);
  jest.advanceTimersByTime(2000);
  expect(cache.get('temporary')).toEqual({ value: 1, age: 2, ttl: 3 });
  cache.set('temporary', 2, 3);
  jest.advanceTimersByTime(2000);
  expect(cache.get('temporary').value).toBe(2);
  jest.advanceTimersByTime(1000);
  expect(cache.has('temporary')).toBe(false);
  expect(cache.get('persistent').value).toBe(1);
  cache.clear();
  expect(cache.getStats()).toEqual({ keys: [], size: 0 });
});

test('GET misses and hits are distinct; error responses and mutations do not fill the cache', async () => {
  const handler = jest.fn((req, res) => res.status(req.query.error ? 503 : 200).json({ method: req.method }));
  const cached = withCache(handler, { ttl: 90 });
  const miss = response();
  await cached(request(), miss);
  expect(miss.setHeader).toHaveBeenCalledWith('X-Cache', 'MISS');
  jest.advanceTimersByTime(2000);
  const hit = response();
  await cached(request(), hit);
  expect(hit.setHeader).toHaveBeenCalledWith('X-Cache', 'HIT');
  expect(hit.setHeader).toHaveBeenCalledWith('Age', 2);
  expect(hit.json).toHaveBeenCalledWith({ method: 'GET' });
  expect(handler).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 2; i++) await cached(request('GET', { error: true }), response());
  const post = response();
  await cached(request('POST'), post);
  expect(post.setHeader).not.toHaveBeenCalled();
  expect(handler).toHaveBeenCalledTimes(4);
});

test('a custom predicate and key apply, with one response sent even if the handler calls json twice', async () => {
  const cached = withCache((_req, res) => { res.json('first'); res.json('second'); }, {
    keyGenerator: req => req.query.slug,
    cacheable: () => false
  });
  expect(generateCacheKey(request('GET', { slug: 'abc' }), 'art', req => req.query.slug)).toBe('abc');
  const res = response();
  const sendJson = res.json;
  await cached(request('GET', { slug: 'abc' }), res);
  expect(sendJson).toHaveBeenCalledTimes(1);
  expect(sendJson).toHaveBeenCalledWith('first');
  expect(cacheAPI.has('abc')).toBe(false);
});

test('mutations only invalidate matching prefixes on success', async () => {
  const handler = (req, res) => res.status(req.query.fail ? 500 : 204);
  const mutation = withCombinedCaching(handler, { cache: { key: 'art' }, invalidate: ['art:'] });
  cacheAPI.set('art:1', { id: 1 });
  cacheAPI.set('other:1', { id: 2 });
  await mutation(request('POST', { fail: true }), response());
  expect(cacheAPI.has('art:1')).toBe(true);
  await mutation(request('POST'), response());
  expect(cacheAPI.get('art:1')).toBeNull();
  expect(cacheAPI.get('other:1').value).toEqual({ id: 2 });
  expect(cacheAPI.getStats().keys).toEqual(['other:1']);
  cacheAPI.delete('other:1');
  expect(cacheAPI.has('other:1')).toBe(false);
  expect(withCombinedCaching(handler)).toBe(handler);
});

test('cache headers work with defaults and explicit private revalidation', () => {
  const next = jest.fn();
  const res = response();
  withCacheHeaders()(request(), res, next);
  withCacheHeaders({ maxAge: 90, public: false, revalidate: true })(request(), res, next);
  expect(res.setHeader.mock.calls).toEqual([['Cache-Control', 'public, max-age=3600'], ['Cache-Control', 'private, max-age=90, must-revalidate']]);
  expect(next).toHaveBeenCalledTimes(2);
});
