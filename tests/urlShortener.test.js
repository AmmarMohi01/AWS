const request = require('supertest');
jest.mock('../src/db', () => ({query: jest.fn()}));
const pool = require('../src/db');
const app = require('../src/index');
beforeEach(() => pool.query.mockReset());

test('creates a URL using an atomic insert', async () => {
  pool.query.mockResolvedValue({rowCount: 1});
  const r = await request(app).post('/shorten').send({originalUrl:'https://example.com'});
  expect(r.status).toBe(200);
  expect(r.body.shortUrl).toMatch(/^\/go\/[a-z]+\.[a-z]+\.[a-z]+$/);
  expect(pool.query.mock.calls[0][0]).toContain('ON CONFLICT');
});
test('rejects missing URL', async () => {
  expect((await request(app).post('/shorten').send({})).status).toBe(400);
});
test.each(['javascript:alert(1)','file:///tmp/test','https://user:pass@example.com','not a url'])('rejects invalid destination %s', async url => {
  expect((await request(app).post('/shorten').send({originalUrl:url})).status).toBe(400);
  expect(pool.query).not.toHaveBeenCalled();
});
test('retries a collision', async () => {
  pool.query.mockResolvedValueOnce({rowCount:0}).mockResolvedValueOnce({rowCount:1});
  expect((await request(app).post('/shorten').send({originalUrl:'https://example.com'})).status).toBe(200);
  expect(pool.query).toHaveBeenCalledTimes(2);
});
test('bounds collision retries', async () => {
  pool.query.mockResolvedValue({rowCount:0});
  expect((await request(app).post('/shorten').send({originalUrl:'https://example.com'})).status).toBe(503);
  expect(pool.query).toHaveBeenCalledTimes(10);
});
test('redirects known URL', async () => {
  pool.query.mockResolvedValue({rowCount:1,rows:[{original_url:'https://example.com'}]});
  const r = await request(app).get('/go/a.b.c');
  expect(r.status).toBe(302);
  expect(r.headers.location).toBe('https://example.com');
});
test('unknown URL returns 404', async () => {
  pool.query.mockResolvedValue({rowCount:0});
  expect((await request(app).get('/go/a.b.c')).status).toBe(404);
});
test('legacy unsafe destination is not redirected', async () => {
  pool.query.mockResolvedValue({rowCount:1,rows:[{original_url:'javascript:alert(1)'}]});
  expect((await request(app).get('/go/a.b.c')).status).toBe(404);
});
test('database failure returns 503 without leaking details', async () => {
  pool.query.mockRejectedValue(new Error('private detail'));
  const r = await request(app).get('/go/a.b.c');
  expect(r.status).toBe(503);
  expect(r.text).not.toContain('private detail');
});
test('readiness tracks storage availability', async () => {
  pool.query.mockResolvedValueOnce({rows:[{}]}).mockRejectedValueOnce(new Error('offline'));
  expect((await request(app).get('/ready')).status).toBe(200);
  expect((await request(app).get('/ready')).status).toBe(503);
});
