import test from 'node:test';
import assert from 'node:assert/strict';
import submit from '../api/submit.js';
import exportCsv from '../api/export.js';
import health from '../api/health.js';
import { safeEqual, sameOrigin } from '../api/_security.js';

function response() {
  return {
    code: 200,
    headers: {},
    body: undefined,
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; }
  };
}

test('security helpers reject mismatched origins and secrets', () => {
  assert.equal(sameOrigin({ headers: { origin: 'https://example.com', host: 'other.example.com' } }), false);
  assert.equal(sameOrigin({ headers: { origin: 'https://example.com', host: 'example.com' } }), true);
  assert.equal(safeEqual('secret', 'secret'), true);
  assert.equal(safeEqual('secret', 'different'), false);
});

test('submission endpoint rejects invalid methods and bodies', async () => {
  const getRes = response();
  await submit({ method: 'GET', headers: {} }, getRes);
  assert.equal(getRes.code, 405);

  const badRes = response();
  await submit({ method: 'POST', headers: { host: 'localhost' }, body: {} }, badRes);
  assert.equal(badRes.code, 400);
});

test('submission endpoint absorbs honeypot submissions without database writes', async () => {
  const res = response();
  await submit({ method: 'POST', headers: { host: 'localhost' }, body: { answers: {}, website: 'spam.example' } }, res);
  assert.equal(res.code, 202);
  assert.match(res.body.id, /^[0-9a-f-]{36}$/);
});

test('export endpoint requires the administrator token', async () => {
  const old = process.env.ADMIN_TOKEN;
  process.env.ADMIN_TOKEN = 'a-long-test-secret';
  const res = response();
  await exportCsv({ method: 'GET', headers: { authorization: 'Bearer wrong' } }, res);
  assert.equal(res.code, 401);
  process.env.ADMIN_TOKEN = old;
});

test('health endpoint reports database configuration without exposing it', () => {
  const old = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  const res = response();
  health({ method: 'GET', headers: {} }, res);
  assert.deepEqual(res.body, { status: 'ok', databaseConfigured: false });
  process.env.DATABASE_URL = old;
});
