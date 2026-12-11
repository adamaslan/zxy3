const { z } = require('zod');
const { createRequestValidator, withValidation, withMultiValidation } = require('../../lib/middleware/validation');

const response = () => ({ status: jest.fn().mockReturnThis(), json: jest.fn() });
const body = z.object({ name: z.string().min(3).regex(/^[a-z]+$/) });
const query = z.object({ limit: z.coerce.number().int() });

beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

test('collects multiple validation issues for the same field and handles absent request data', () => {
  expect(createRequestValidator(body, 'body')({ body: { name: '1' } })).toMatchObject({
    success: false, statusCode: 400, error: { fields: { name: expect.any(Array) } }
  });
  expect(createRequestValidator(body, 'body')({ body: { name: '1' } }).error.fields.name).toHaveLength(2);
  expect(createRequestValidator(query)({})).toMatchObject({ success: false, statusCode: 400 });
  const error = new Error('schema unavailable');
  expect(() => createRequestValidator({ parse() { throw error; } })({})).toThrow(error);
});

test('does not call a query handler for mutations and maps explicit handler errors', async () => {
  const handler = jest.fn().mockRejectedValue(Object.assign(new Error('Conflict'), { statusCode: 409, code: 'CONFLICT' }));
  const wrapped = withValidation(query, 'query', handler);
  const mutation = response();
  await wrapped({ method: 'POST', query: { limit: 2 } }, mutation);
  expect(mutation.status).toHaveBeenCalledWith(405);
  expect(handler).not.toHaveBeenCalled();
  const conflict = response();
  await wrapped({ method: 'GET', query: { limit: '2' } }, conflict);
  expect(conflict.status).toHaveBeenCalledWith(409);
  expect(conflict.json).toHaveBeenCalledWith(expect.objectContaining({ error: { message: 'Conflict', code: 'CONFLICT' } }));
});

test('multi-source validation reports the failing source and hands parsed values to the handler', async () => {
  const handler = jest.fn().mockRejectedValueOnce(new Error());
  const wrapped = withMultiValidation({ query, body, params: null }, handler);
  const rejected = response();
  await wrapped({ method: 'POST', query: { limit: '2' }, body: { name: '1' } }, rejected);
  expect(rejected.status).toHaveBeenCalledWith(400);
  expect(rejected.json).toHaveBeenCalledWith(expect.objectContaining({ error: expect.objectContaining({ source: 'body' }) }));
  expect(handler).not.toHaveBeenCalled();
  const req = { method: 'POST', query: { limit: '2' }, body: { name: 'art' } };
  const failed = response();
  await wrapped(req, failed);
  expect(handler).toHaveBeenCalledWith(req, failed, { query: { limit: 2 }, body: { name: 'art' } });
  expect(failed.status).toHaveBeenCalledWith(500);
  expect(failed.json).toHaveBeenCalledWith(expect.objectContaining({ error: { message: 'Internal server error', code: 'INTERNAL_ERROR' } }));
  await wrapped(req, response());
  expect(handler).toHaveBeenCalledTimes(2);
});
