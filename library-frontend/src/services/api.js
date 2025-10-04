import axios from 'axios';

// Make sure this is exactly 8080
const API_BASE = 'http://localhost:8080/api'; 

// Create axios instance with better configuration
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('🔄 Making API request to:', config.url);
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response success:', response.status);
    return response;
  },
  (error) => {
    console.error('❌ API Response error:', {
      message: error.message,
      code: error.code,
      response: error.response?.status,
      url: error.config?.url
    });
    return Promise.reject(error);
  }
);

export const authService = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

export const bookService = {
  getAllBooks: () => api.get('/books'),
  getBookById: (id) => api.get(`/books/${id}`),
  createBook: (book) => api.post('/books', book),
  updateBook: (id, book) => api.put(`/books/${id}`, book),
  deleteBook: (id) => api.delete(`/books/${id}`),
  searchByTitle: (title) => api.get('/books/search/title', { params: { title } }),
  searchByAuthor: (author) => api.get('/books/search/author', { params: { author } }),
  getAvailableBooks: () => api.get('/books/available'),
};

export default api;