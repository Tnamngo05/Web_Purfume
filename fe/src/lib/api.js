import axios from 'axios';

// Lấy base URL từ biến môi trường của Vite, nếu không có thì dùng localhost:8000
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: "http://localhost:8000",
});


// Sử dụng interceptor để tự động thêm token vào mỗi request
// Đây là code của bạn, rất chuẩn và được giữ lại.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- API Xác thực ---
export const AuthAPI = {
  login: async (username, password) => {
    // Backend FastAPI dùng OAuth2PasswordRequestForm, cần gửi dữ liệu dạng form
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    
    // axios sẽ tự ném lỗi nếu status không phải 2xx
    const response = await api.post('/auth/token', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    // axios trả về dữ liệu trong response.data
    return response.data; 
  },
};

// --- API Sản phẩm ---
export const ProductsAPI = {
  // Public route
  list: async () => {
    const response = await api.get('/products');
    return response.data;
  },
  // Admin routes (interceptor sẽ tự thêm token)
  create: async (productData) => {
    const response = await api.post('/admin/products', productData);
    return response.data;
  },
  update: async (id, productData) => {
    const response = await api.put(`/admin/products/${id}`, productData);
    return response.data;
  },
  remove: async (id) => {
    // DELETE thường không trả về body, nên không cần return response.data
    await api.delete(`/admin/products/${id}`);
  },
};

// --- API Đơn hàng ---
export const OrdersAPI = {
  create: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },
};

// --- API Liên hệ ---
export const ContactAPI = {
  send: async (contactData) => {
    const response = await api.post('/contact', contactData);
    return response.data;
  },
};

export const VNPayAPI = {
  createPayment: async (data) => {
    const res = await api.post("/payment/create", data);
    return res.data;
  },
};

