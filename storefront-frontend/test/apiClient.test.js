'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { MicroservicesClient } = require('../src/apiClient');

test('MicroservicesClient checks service health endpoints', async () => {
  const mockFetch = async (url) => {
    assert.strictEqual(url, 'http://localhost:8080/healthz');
    return {
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok', service: 'user-service' }),
    };
  };

  const client = new MicroservicesClient({ fetchFn: mockFetch });
  const result = await client.checkHealth('user');
  assert.strictEqual(result.status, 'ok');
  assert.strictEqual(result.service, 'user-service');
});

test('MicroservicesClient fetches products with optional category', async () => {
  const mockFetch = async (url) => {
    assert.strictEqual(url, 'http://localhost:8080/api/v1/products?category=electronics');
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 'prd-201', name: 'Wireless Headphones', price: 199.99 },
      ],
    };
  };

  const client = new MicroservicesClient({ fetchFn: mockFetch });
  const products = await client.getProducts('electronics');
  assert.strictEqual(products.length, 1);
  assert.strictEqual(products[0].id, 'prd-201');
});

test('MicroservicesClient posts order payload correctly', async () => {
  const mockFetch = async (url, options) => {
    assert.strictEqual(url, 'http://localhost:8080/api/v1/orders');
    assert.strictEqual(options.method, 'POST');
    const body = JSON.parse(options.body);
    assert.strictEqual(body.user_id, 'usr-101');
    return {
      ok: true,
      status: 201,
      json: async () => ({ id: 'ord-301', status: 'pending', total_amount: 199.99 }),
    };
  };

  const client = new MicroservicesClient({ fetchFn: mockFetch });
  const order = await client.createOrder({
    user_id: 'usr-101',
    items: [{ product_id: 'prd-201', quantity: 1, unit_price: 199.99 }],
  });
  assert.strictEqual(order.id, 'ord-301');
  assert.strictEqual(order.status, 'pending');
});
