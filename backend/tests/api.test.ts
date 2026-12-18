import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('GET /api/health returns catalogue service ok', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { success: boolean; service: string };
    assert.equal(body.success, true);
    assert.equal(body.service, 'Splendor Interiors Catalogue API');
  });
});

test('GET /api/delivery-check validates Rajamahendravaram PIN codes', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/delivery-check?pinCode=533105`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      success: boolean;
      result: { serviceable: boolean; zone: string; installationAvailable: boolean };
    };
    assert.equal(body.result.serviceable, true);
    assert.equal(body.result.zone, 'LOCAL_RAJAMAHENDRAVARAM');
    assert.equal(body.result.installationAvailable, true);
  });
});

test('Protected admin endpoints reject unauthenticated requests with 401', async () => {
  await withServer(async (baseUrl) => {
    const endpoints = [
      { method: 'GET', path: '/api/admin/overview' },
      { method: 'GET', path: '/api/admin/inquiries' },
      { method: 'PATCH', path: '/api/admin/inventory/1' },
      { method: 'PATCH', path: '/api/admin/products/1/flags' },
    ];
    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(res.status, 401);
      const body = (await res.json()) as { success: boolean; code: string };
      assert.equal(body.success, false);
      assert.equal(body.code, 'UNAUTHORIZED');
    }
  });
});

test('Removed cart and order endpoints return 404', async () => {
  await withServer(async (baseUrl) => {
    const cartRes = await fetch(`${baseUrl}/api/cart`);
    assert.equal(cartRes.status, 404);
    const orderRes = await fetch(`${baseUrl}/api/orders/checkout`, { method: 'POST' });
    assert.equal(orderRes.status, 404);
  });
});

test('POST /api/inquiries validates required customer enquiry fields', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A' }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { success: boolean; code: string };
    assert.equal(body.success, false);
    assert.equal(body.code, 'VALIDATION_ERROR');
  });
});

test('GET /robots.txt returns valid crawler rules without checkout disallow', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.match(text, /Disallow: \/admin/);
    assert.doesNotMatch(text, /Disallow: \/checkout/);
    assert.match(text, /Sitemap:/);
  });
});
