'use strict';

/**
 * Client for orchestrating requests to the 3 Python microservices.
 */
class MicroservicesClient {
  constructor(options = {}) {
    this.userServiceUrl = options.userServiceUrl || 'http://localhost:8080';
    this.productServiceUrl = options.productServiceUrl || 'http://localhost:8080';
    this.orderServiceUrl = options.orderServiceUrl || 'http://localhost:8080';
    this.fetchFn = options.fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
  }

  async checkHealth(service) {
    let url = '';
    if (service === 'user') url = `${this.userServiceUrl}/healthz`;
    else if (service === 'product') url = `${this.productServiceUrl}/healthz`;
    else if (service === 'order') url = `${this.orderServiceUrl}/healthz`;
    else throw new Error(`Unknown service: ${service}`);

    const res = await this.fetchFn(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async getUsers() {
    const res = await this.fetchFn(`${this.userServiceUrl}/api/v1/users`);
    if (!res.ok) throw new Error(`Failed to fetch users: HTTP ${res.status}`);
    return res.json();
  }

  async getProducts(category) {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await this.fetchFn(`${this.productServiceUrl}/api/v1/products${query}`);
    if (!res.ok) throw new Error(`Failed to fetch products: HTTP ${res.status}`);
    return res.json();
  }

  async getOrders(userId) {
    const query = userId ? `?user_id=${encodeURIComponent(userId)}` : '';
    const res = await this.fetchFn(`${this.orderServiceUrl}/api/v1/orders${query}`);
    if (!res.ok) throw new Error(`Failed to fetch orders: HTTP ${res.status}`);
    return res.json();
  }

  async createOrder(orderPayload) {
    const res = await this.fetchFn(`${this.orderServiceUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    if (!res.ok) throw new Error(`Failed to create order: HTTP ${res.status}`);
    return res.json();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MicroservicesClient };
}
