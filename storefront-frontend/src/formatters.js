'use strict';

/**
 * Format raw numbers as USD currency string.
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '$0.00';
  }
  return '$' + amount.toFixed(2);
}

/**
 * Calculate order grand total from items.
 * @param {Array<{quantity: number, unit_price: number}>} items
 * @returns {number}
 */
function calculateOrderTotal(items) {
  if (!Array.isArray(items)) return 0;
  const sum = items.reduce((acc, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unit_price) || 0;
    return acc + qty * price;
  }, 0);
  return Math.round(sum * 100) / 100;
}

/**
 * Return normalized CSS badge class for order status.
 * @param {string} status
 * @returns {string}
 */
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

module.exports = {
  formatCurrency,
  calculateOrderTotal,
  getStatusClass,
};
