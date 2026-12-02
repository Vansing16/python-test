'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { formatCurrency, calculateOrderTotal, getStatusClass } = require('../src/formatters');

test('formatCurrency converts numbers to USD format', () => {
  assert.strictEqual(formatCurrency(199.99), '$199.99');
  assert.strictEqual(formatCurrency(0), '$0.00');
  assert.strictEqual(formatCurrency(45), '$45.00');
  assert.strictEqual(formatCurrency(null), '$0.00');
  assert.strictEqual(formatCurrency(NaN), '$0.00');
});

test('calculateOrderTotal computes items sum accurately', () => {
  const items = [
    { quantity: 2, unit_price: 34.90 },
    { quantity: 1, unit_price: 199.99 },
  ];
  assert.strictEqual(calculateOrderTotal(items), 269.79);
  assert.strictEqual(calculateOrderTotal([]), 0);
  assert.strictEqual(calculateOrderTotal(null), 0);
});

test('getStatusClass returns correct badge style', () => {
  assert.strictEqual(getStatusClass('completed'), 'badge-success');
  assert.strictEqual(getStatusClass('processing'), 'badge-warning');
  assert.strictEqual(getStatusClass('pending'), 'badge-info');
  assert.strictEqual(getStatusClass('cancelled'), 'badge-danger');
  assert.strictEqual(getStatusClass('unknown'), 'badge-secondary');
});
