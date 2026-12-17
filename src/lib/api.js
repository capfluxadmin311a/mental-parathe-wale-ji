const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Request failed');
  }
  return data;
}

export const api = {
  getStore: () => request('/store'),

  updateSettings: (payload) =>
    request('/settings', { method: 'PUT', body: JSON.stringify(payload) }),

  // Products
  createProduct: (payload) =>
    request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  // Stories
  createStory: (payload) =>
    request('/stories', { method: 'POST', body: JSON.stringify(payload) }),
  updateStory: (id, payload) =>
    request(`/stories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteStory: (id) => request(`/stories/${id}`, { method: 'DELETE' }),
  viewStory: (id) => request(`/stories/${id}/view`, { method: 'POST' }),

  // Reviews
  createReview: (payload) =>
    request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  updateReview: (id, payload) =>
    request(`/reviews/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  replyToReview: (id, text) =>
    request(`/reviews/${id}/reply`, { method: 'POST', body: JSON.stringify({ text }) }),
  deleteReview: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),

  // Coupons
  createCoupon: (payload) =>
    request('/coupons', { method: 'POST', body: JSON.stringify(payload) }),
  updateCoupon: (id, payload) =>
    request(`/coupons/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCoupon: (id) => request(`/coupons/${id}`, { method: 'DELETE' }),
  validateCoupon: (code, subtotal) =>
    request('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),

  // Orders
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getOrder: (id) => request(`/orders/${encodeURIComponent(id)}`),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Image Upload
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data.url;
  },
};

export const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;
