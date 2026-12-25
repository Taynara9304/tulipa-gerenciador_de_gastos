import AsyncStorage from '@react-native-async-storage/async-storage';

// Troque pela URL do seu backend hospedado no Render/Railway (ex: https://tulipa-api.onrender.com)
export const API_URL = 'https://SUA-API-NO-RENDER.onrender.com';

async function request(path, options = {}) {
  const token = await AsyncStorage.getItem('@tulipa:token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Erro ao comunicar com o servidor.');
  }
  return data;
}

export const api = {
  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  // Categories
  getCategories: () => request('/categories'),

  // Houses
  createHouse: (name) => request('/houses', { method: 'POST', body: JSON.stringify({ name }) }),
  joinHouse: (inviteCode) => request('/houses/join', { method: 'POST', body: JSON.stringify({ inviteCode }) }),

  // Bills
  getBills: (houseId) => request(`/houses/${houseId}/bills`),
  createBill: (houseId, body) => request(`/houses/${houseId}/bills`, { method: 'POST', body: JSON.stringify(body) }),
  updateBill: (houseId, billId, body) => request(`/houses/${houseId}/bills/${billId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteBill: (houseId, billId) => request(`/houses/${houseId}/bills/${billId}`, { method: 'DELETE' }),

  // Products (isolados por casa)
  getProducts: (houseId) => request(`/houses/${houseId}/products`),
  createProduct: (houseId, body) => request(`/houses/${houseId}/products`, { method: 'POST', body: JSON.stringify(body) }),

  // Receipts & Purchases
  parseReceipt: (houseId, qrCodeUrl) => request(`/houses/${houseId}/receipts/parse`, { method: 'POST', body: JSON.stringify({ qrCodeUrl }) }),
  getPurchases: (houseId) => request(`/houses/${houseId}/purchases`),
  createPurchase: (houseId, body) => request(`/houses/${houseId}/purchases`, { method: 'POST', body: JSON.stringify(body) }),

  // Simulation List
  getSimulation: (houseId) => request(`/houses/${houseId}/simulation`),
  addSimulationItem: (houseId, body) => request(`/houses/${houseId}/simulation/items`, { method: 'POST', body: JSON.stringify(body) }),
  updateSimulationItem: (houseId, itemId, body) => request(`/houses/${houseId}/simulation/items/${itemId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteSimulationItem: (houseId, itemId) => request(`/houses/${houseId}/simulation/items/${itemId}`, { method: 'DELETE' }),
};
