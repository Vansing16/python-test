(function() {
  // const USER_SERVICE_URL = window.USER_SERVICE_URL || 'http://localhost:8080';
  // const PRODUCT_SERVICE_URL = window.PRODUCT_SERVICE_URL || 'http://localhost:8080';
  // const ORDER_SERVICE_URL = window.ORDER_SERVICE_URL || 'http://localhost:8080';

  const USER_SERVICE_URL = window.USER_SERVICE_URL || '';
  const PRODUCT_SERVICE_URL = window.PRODUCT_SERVICE_URL || '';
  const ORDER_SERVICE_URL = window.ORDER_SERVICE_URL || '';

  async function checkServices() {
    const statusEl = document.getElementById('system-status');
    try {
      const [uRes, pRes, oRes] = await Promise.all([
        fetch(`${USER_SERVICE_URL}/healthz`),
        fetch(`${PRODUCT_SERVICE_URL}/healthz`),
        fetch(`${ORDER_SERVICE_URL}/healthz`),
      ]);
      if (uRes.ok && pRes.ok && oRes.ok) {
        statusEl.innerHTML = '<span class="status-indicator status-ok">● All 3 Microservices Healthy</span>';
      } else {
        statusEl.innerHTML = '<span class="status-indicator status-err">⚠ One or more services degraded</span>';
      }
    } catch (err) {
      statusEl.innerHTML = '<span class="status-indicator status-err">✕ Services Unreachable (Dev/Offline)</span>';
    }
  }

  async function loadUsers() {
    const listEl = document.getElementById('users-list');
    try {
      const res = await fetch(`${USER_SERVICE_URL}/api/v1/users`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const users = await res.json();
      listEl.innerHTML = users.map(u => `
        <li>
          <strong>${u.full_name}</strong> (@${u.username})<br>
          <small class="text-muted">${u.email} · Role: <em>${u.role}</em></small>
        </li>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<li class="text-muted">Unable to load users (${err.message})</li>`;
    }
  }

  async function loadProducts() {
    const listEl = document.getElementById('products-list');
    try {
      const res = await fetch(`${PRODUCT_SERVICE_URL}/api/v1/products`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const products = await res.json();
      listEl.innerHTML = products.map(p => `
        <li>
          <strong>${p.name}</strong> — $${p.price.toFixed(2)}<br>
          <small class="text-muted">Category: ${p.category} | Stock: ${p.inventory_count}</small>
        </li>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<li class="text-muted">Unable to load products (${err.message})</li>`;
    }
  }

  async function loadOrders() {
    const listEl = document.getElementById('orders-list');
    try {
      const res = await fetch(`${ORDER_SERVICE_URL}/api/v1/orders`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const orders = await res.json();
      listEl.innerHTML = orders.map(o => `
        <li>
          <strong>Order #${o.id}</strong> — $${o.total_amount.toFixed(2)} [${o.status.toUpperCase()}]<br>
          <small class="text-muted">User: ${o.user_id} · Items: ${o.items.length}</small>
        </li>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<li class="text-muted">Unable to load orders (${err.message})</li>`;
    }
  }

  async function handleCreateOrder(e) {
    e.preventDefault();
    const resultEl = document.getElementById('order-result');
    const userId = document.getElementById('order-user-id').value;
    const productId = document.getElementById('order-product-id').value;
    const quantity = parseInt(document.getElementById('order-quantity').value, 10);
    const unitPrice = parseFloat(document.getElementById('order-price').value);

    try {
      const res = await fetch(`${ORDER_SERVICE_URL}/api/v1/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          items: [{ product_id: productId, quantity: quantity, unit_price: unitPrice }],
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const created = await res.json();
      resultEl.innerHTML = `<span class="badge badge-success">✓ Order #${created.id} created successfully! Total: $${created.total_amount.toFixed(2)}</span>`;
      loadOrders();
    } catch (err) {
      resultEl.innerHTML = `<span class="badge badge-danger">✕ Error: ${err.message}</span>`;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    checkServices();
    loadUsers();
    loadProducts();
    loadOrders();
    const form = document.getElementById('create-order-form');
    if (form) form.addEventListener('submit', handleCreateOrder);
  });
})();
