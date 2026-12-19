const { withDeadline } = require('../../lib/withDeadline');

afterEach(() => jest.useRealTimers());

it('rejects when the promise never settles', async () => {
  jest.useFakeTimers();
  const result = expect(withDeadline(new Promise(() => {}), 100)).rejects.toThrow('timed out after 100ms');
  await jest.advanceTimersByTimeAsync(100);
  await result;
});

it('passes through a value and clears its timer', async () => {
  jest.useFakeTimers();
  await expect(withDeadline(Promise.resolve('ok'), 100)).resolves.toBe('ok');
  expect(jest.getTimerCount()).toBe(0);
});
