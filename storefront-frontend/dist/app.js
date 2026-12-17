(function() {
  const USER_SERVICE_URL = window.USER_SERVICE_URL || '';
  const PRODUCT_SERVICE_URL = window.PRODUCT_SERVICE_URL || '';
  const ORDER_SERVICE_URL = window.ORDER_SERVICE_URL || '';

  function getStatusClass(status) {
    switch ((status || '').toLowerCase()) {
      case 'completed':
        return 'badge-success';
      case 'processing':
        return 'badge-warning';
      case 'pending':
        return 'badge-info';
      case 'cancelled':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  async function checkServices() {
    const statusEl = document.getElementById('system-status');
    try {
      const userCheckUrl = USER_SERVICE_URL ? `${USER_SERVICE_URL}/healthz` : '/api/v1/users';
      const productCheckUrl = PRODUCT_SERVICE_URL ? `${PRODUCT_SERVICE_URL}/healthz` : '/api/v1/products';
      const orderCheckUrl = ORDER_SERVICE_URL ? `${ORDER_SERVICE_URL}/healthz` : '/api/v1/orders';

      const [uRes, pRes, oRes] = await Promise.all([
        fetch(userCheckUrl),
        fetch(productCheckUrl),
        fetch(orderCheckUrl),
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
          <strong>${p.name}</strong> — $${Number(p.price).toFixed(2)}<br>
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
      if (!orders.length) {
        listEl.innerHTML = '<tr><td colspan="6" class="text-center">No orders found</td></tr>';
        return;
      }
      listEl.innerHTML = orders.map(o => `
        <tr>
          <td><strong>${o.id}</strong></td>
          <td>${o.user_id}</td>
          <td>${o.items.length}</td>
          <td>$${Number(o.total_amount).toFixed(2)}</td>
          <td><span class="badge ${getStatusClass(o.status)}">${o.status.toUpperCase()}</span></td>
          <td>${new Date(o.created_at).toLocaleString()}</td>
        </tr>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<tr><td colspan="6" class="text-center">Unable to load orders (${err.message})</td></tr>`;
    }
  }

  async function handleCreateSampleOrder() {
    const btn = document.getElementById('btn-create-sample-order');
    if (btn) btn.disabled = true;
    try {
      const res = await fetch(`${ORDER_SERVICE_URL}/api/v1/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 'usr-101',
          items: [
            {
              product_id: 'prd-201',
              product_name: 'Wireless Noise-Cancelling Headphones',
              quantity: 1,
              unit_price: 199.99,
            },
          ],
          notes: 'Sample order from Storefront Portal',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadOrders();
    } catch (err) {
      console.error('Failed to place sample order:', err);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    checkServices();
    loadUsers();
    loadProducts();
    loadOrders();

    const refreshUsersBtn = document.getElementById('btn-refresh-users');
    if (refreshUsersBtn) {
      refreshUsersBtn.addEventListener('click', () => {
        checkServices();
        loadUsers();
      });
    }

    const refreshProductsBtn = document.getElementById('btn-refresh-products');
    if (refreshProductsBtn) {
      refreshProductsBtn.addEventListener('click', () => {
        checkServices();
        loadProducts();
      });
    }

    const refreshOrdersBtn = document.getElementById('btn-refresh-orders');
    if (refreshOrdersBtn) {
      refreshOrdersBtn.addEventListener('click', () => {
        checkServices();
        loadOrders();
      });
    }

    const sampleOrderBtn = document.getElementById('btn-create-sample-order');
    if (sampleOrderBtn) {
      sampleOrderBtn.addEventListener('click', handleCreateSampleOrder);
    }
  });
})();
