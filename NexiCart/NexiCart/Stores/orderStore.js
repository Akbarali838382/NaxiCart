import { create } from 'zustand';
import axios from 'axios';

const API_BASE_URL = __DEV__ 
  ? "http://10.0.2.2:8080/api/v1"
  : "https://naxicart-production.up.railway.app/api/v1";

export const useOrderStore = create((set) => ({
  orders: [],
  loading: false,
  error: null,
  currentOrder: null,

  createOrder: async (orderData, token) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.post(
        `${API_BASE_URL}/orders/create`,
        orderData,
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      );
      if (response.data.success) {
        set((state) => ({
          orders: [response.data.order, ...state.orders],
          currentOrder: response.data.order,
          loading: false
        }));
        return { success: true, order: response.data.order };
      }
      set({ loading: false, error: response.data.message });
      return { success: false, error: response.data.message };
    } catch (error) {
      set({ loading: false, error: error.response?.data?.message || error.message });
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  fetchOrders: async (token) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.get(`${API_BASE_URL}/orders/my-orders`, { headers: { Authorization: `Bearer ${token}` } });
      if (response.data.success) {
        set({ orders: response.data.orders || [], loading: false });
        return { success: true, orders: response.data.orders };
      }
      set({ loading: false, error: response.data.message });
      return { success: false, error: response.data.message };
    } catch (error) {
      set({ loading: false, error: error.response?.data?.message || error.message });
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  getSingleOrder: async (orderId, token) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.get(`${API_BASE_URL}/orders/my-orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (response.data.success) {
        set({ currentOrder: response.data.order, loading: false });
        return { success: true, order: response.data.order };
      }
      set({ loading: false, error: response.data.message });
      return { success: false, error: response.data.message };
    } catch (error) {
      set({ loading: false, error: error.response?.data?.message || error.message });
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  processPayment: async (paymentData, token) => {
    try {
      set({ loading: true, error: null });
      const response = await axios.post(`${API_BASE_URL}/orders/payments`, paymentData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
      if (response.data.success) {
        set({ loading: false });
        return { success: true, data: response.data };
      }
      set({ loading: false, error: response.data.message });
      return { success: false, error: response.data.message };
    } catch (error) {
      set({ loading: false, error: error.response?.data?.message || error.message });
      return { success: false, error: error.response?.data?.message || error.message };
    }
  },

  // In your orderStore
 getOrderById: async (orderId, token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/orders/my-orders/${orderId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return { success: true, data: data.order }; // <-- note: extract `.order` from response
    } else {
      return { success: false, error: `Error: ${response.status}` };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
},


  clearError: () => set({ error: null }),
  clearCurrentOrder: () => set({ currentOrder: null }),
  setLoading: (loading) => set({ loading }),
}));
