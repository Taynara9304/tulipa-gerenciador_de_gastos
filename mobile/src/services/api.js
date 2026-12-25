import AsyncStorage from '@react-native-async-storage/async-storage';

export const API_URL = 'https://tulipa-gerenciador-de-gastos.onrender.com';

async function request(path, options = {}) {
  const token = await AsyncStorage.getItem('@tulipa:token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Erro ao comunicar com o servidor.');
  }
  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  loginGoogle: (body) => request('/auth/google', { method: 'POST', body: JSON.stringify(body) }),
  loginFacebook: (body) => request('/auth/facebook', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  getCategories: () => request('/categories'),
  createHouse: (name) => request('/houses', { method: 'POST', body: JSON.stringify({ name }) }),
  joinHouse: (inviteCode) => request('/houses/join', { method: 'POST', body: JSON.stringify({ inviteCode }) }),

  getBills: (houseId) => request(`/houses/${houseId}/bills`),
  createBill: (houseId, body) => request(`/houses/${houseId}/bills`, { method: 'POST', body: JSON.stringify(body) }),
  updateBill: (houseId, billId, body) => request(`/houses/${houseId}/bills/${billId}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteBill: (houseId, billId) => request(`/houses/${houseId}/bills/${billId}`, { method: 'DELETE' }),

  getProducts: (houseId) => request(`/houses/${houseId}/products`),
  parseReceipt: (houseId, qrCodeUrl) => request(`/houses/${houseId}/receipts/parse`, { method: 'POST', body: JSON.stringify({ qrCodeUrl }) }),
  getPurchases: (houseId) => request(`/houses/${houseId}/purchases`),
  createPurchase: (houseId, body) => request(`/houses/${houseId}/purchases`, { method: 'POST', body: JSON.stringify(body) }),

  getSimulation: (houseId) => request(`/houses/${houseId}/simulation`),
  addSimulationItem: (houseId, body) => request(`/houses/${houseId}/simulation/items`, { method: 'POST', body: JSON.stringify(body) }),
  updateSimulationItem: (houseId, itemId, body) => request(`/houses/${houseId}/simulation/items/${itemId}`, { method: 'PATCH', body: JSON.stringify(body) }),
};
