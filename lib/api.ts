import axios, { AxiosInstance, AxiosResponse } from 'axios'
import { Book } from "@/app/types/api"

// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken')
        localStorage.removeItem('userData')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// API Response Types
export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

// Auth API (updated)
export const authApi = {
  register: (data: {
    username: string
    email: string
    password: string
    first_name: string
    last_name: string
  }) => api.post<ApiResponse<{ user: any; access_token: string }>>('/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: any; access_token: string }>>('/login', data),

  logout: () => api.post('/logout'),

  getUser: () => api.get<ApiResponse<any>>('/user'),

  updateProfile: (data: {
    first_name: string
    last_name: string
    phone: string
    address: string
    city: string
    postal_code: string
    country: string
  }) => api.put<ApiResponse<{ user: any }>>('/user/profile', data),

  getUserOrders: () => api.get<ApiResponse<any>>('/user/orders'),

  forgotPassword: (data: { email: string }) => api.post('/forgot-password', data),

  resetPassword: (data: { email: string; token: string; password: string; password_confirmation: string }) =>
    api.post('/reset-password', data),
}

// Books API
export const booksApi = {
  getBooks: (params?: {
    page?: number
    per_page?: number
    search?: string
    category?: number
    author?: number
    price_min?: number
    price_max?: number
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>('/books', { params }),

  getBook: (slug: string) => api.get<ApiResponse<any>>(`/books/${slug}`),

  getFeaturedBooks: () => api.get<ApiResponse<any[]>>('/books/featured'),

  getRecentBooks: () => api.get<ApiResponse<any[]>>('/books/recent'),

  createBook: (data: FormData) => api.post<ApiResponse<any>>('/admin/books', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  // updateBook: (id: number, data: FormData) => api.put<ApiResponse<any>>(`/admin/books/${id}`, data),
  updateBook: async (id: number, data: FormData | Book) => {
    if (data instanceof FormData) {
      // Handle file upload case
      data.append('_method', 'PUT'); // Laravel sometimes needs this for PUT with files
      return api.post<ApiResponse<any>>(`/admin/books/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Handle normal JSON update
      return api.put<ApiResponse<any>>(`/admin/books/${id}`, data);
    }
  },

  deleteBook: (id: number) => api.delete(`/admin/books/${id}`),
}

// Categories API
export const categoriesApi = {
  getCategories: () => api.get<ApiResponse<any[]>>('/categories'),

  getCategory: (slug: string) => api.get<ApiResponse<any>>(`/categories/${slug}`),

  createCategory: (data: FormData) => api.post<ApiResponse<any>>('/admin/categories', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  updateCategory: async (id: number, data: FormData) => {
    if (data instanceof FormData) {
      // Handle file upload case
      data.append('_method', 'PUT'); // Laravel sometimes needs this for PUT with files
      return api.post<ApiResponse<any>>(`/admin/categories/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Handle normal JSON update
      return api.put<ApiResponse<any>>(`/admin/categories/${id}`, data);
    }
  },

  deleteCategory: (id: number) => api.delete(`/admin/categories/${id}`),
}

// Authors API
export const authorsApi = {
  getAuthors: (params?: {
    page?: number
    per_page?: number
    search?: string
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>('/authors', { params }),

  getAuthor: (slug: string) => api.get<ApiResponse<any>>(`/authors/${slug}`),

  createAuthor: (data: FormData) => api.post<ApiResponse<any>>('/admin/authors', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  updateAuthor: async (id: number, data: FormData) => {
    if (data instanceof FormData) {
      // Handle file upload case
      data.append('_method', 'PUT'); // Laravel sometimes needs this for PUT with files
      return api.post<ApiResponse<any>>(`/admin/authors/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Handle normal JSON update
      return api.put<ApiResponse<any>>(`/admin/authors/${id}`, data);
    }
  },

  deleteAuthor: (id: number) => api.delete(`/admin/authors/${id}`),
}

// Publishers API
export const publishersApi = {
  getPublishers: (params?: {
    page?: number
    per_page?: number
    search?: string
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>('/publishers', { params }),

  getPublisher: (slug: string) => api.get<ApiResponse<any>>(`/publishers/${slug}`),

  createPublisher: (data: FormData) => api.post<ApiResponse<any>>('/admin/publishers', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  updatePublisher: async (id: number, data: FormData) => {
    if (data instanceof FormData) {
      // Handle file upload case
      data.append('_method', 'PUT'); // Laravel sometimes needs this for PUT with files
      return api.post<ApiResponse<any>>(`/admin/publishers/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Handle normal JSON update
      return api.put<ApiResponse<any>>(`/admin/publishers/${id}`, data);
    }
  },


  deletePublisher: (id: number) => api.delete(`/admin/publishers/${id}`)
}

// Series API
export const seriesApi = {
  getSeries: (params?: {
    page?: number
    per_page?: number
    search?: string
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>('/series', { params }),

  getSerie: (slug: string) => api.get<ApiResponse<any>>(`/series/${slug}`),

  createSerie: (data: FormData) => api.post<ApiResponse<any>>('/admin/series', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  updateSerie: async (id: number, data: FormData) => {
    if (data instanceof FormData) {
      // Handle file upload case
      data.append('_method', 'PUT'); // Laravel sometimes needs this for PUT with files
      return api.post<ApiResponse<any>>(`/admin/series/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Handle normal JSON update
      return api.put<ApiResponse<any>>(`/admin/series/${id}`, data);
    }
  },

  deleteSerie: (id: number) => api.delete(`/admin/series/${id}`),
}

// Physical Formats API
export const physicalFormatsApi = {
  getPhysicalFormats: (params?: {
    page?: number
    per_page?: number
    search?: string
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>('/physical-formats', { params }),

  getPhysicalFormat: (slug: string) => api.get<ApiResponse<any>>(`/physical-formats/${slug}`),

  createPhysicalFormat: (data: { name: string; description?: string }) =>
    api.post<ApiResponse<any>>('/admin/physical-formats', data),

  updatePhysicalFormat: (id: number, data: { name: string; description?: string }) =>
    api.put<ApiResponse<any>>(`/admin/physical-formats/${id}`, data),

  deletePhysicalFormat: (id: number) => api.delete(`/admin/physical-formats/${id}`),
}

// Keywords API
export const keywordsApi = {
  getKeywords: (params?: {
    page?: number
    per_page?: number
    search?: string
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>('/keywords', { params }),

  getKeyword: (slug: string) => api.get<ApiResponse<any>>(`/keywords/${slug}`),

  getPopularKeywords: (limit?: number) => api.get<ApiResponse<any[]>>('/keywords/popular', {
    params: { limit }
  }),

  createKeyword: (data: { name: string }) => api.post<ApiResponse<any>>('/admin/keywords', data),

  updateKeyword: (id: number, data: { name: string }) =>
    api.put<ApiResponse<any>>(`/admin/keywords/${id}`, data),

  deleteKeyword: (id: number) => api.delete(`/admin/keywords/${id}`),
}

// Orders API
export const ordersApi = {
  getOrders: (params?: {
    page?: number
    per_page?: number
    status?: string
    payment_status?: string
    date_from?: string
    date_to?: string
    search?: string
  }) => api.get<PaginatedResponse<any>>('/orders', { params }),

  getOrder: (id: number) => api.get<ApiResponse<any>>(`/orders/${id}`),

  createOrder: (data: {
    customer_name: string
    customer_email: string
    customer_phone: string
    shipping_address: string
    shipping_city: string
    shipping_postal_code?: string
    shipping_country?: string
    notes?: string
    whatsapp_message?: string
    payment_method?: string
    items: Array<{ book_id: number; quantity: number }>
  }) => api.post<ApiResponse<any>>('/orders', data),

  updateOrderStatus: (id: number, data: {
    status: string
    tracking_number?: string
    notes?: string
  }) => api.put<ApiResponse<any>>(`/admin/orders/${id}/status`, data),

  cancelOrder: (id: number) => api.put<ApiResponse<any>>(`/orders/${id}/cancel`),

  getOrderStatistics: () => api.get<ApiResponse<any>>('/admin/orders/statistics'),
}

// Cart API
export const cartApi = {
  getCart: () => api.get<ApiResponse<{ data: any[]; total: number; count: number }>>('/cart'),

  addToCart: (data: { book_id: number; quantity: number }) =>
    api.post<ApiResponse<any>>('/cart', data),

  updateCartItem: (itemId: number, data: { quantity: number }) =>
    api.put<ApiResponse<any>>(`/cart/${itemId}`, data),

  removeFromCart: (itemId: number) => api.delete(`/cart/${itemId}`),

  clearCart: () => api.delete('/cart'),
}

// Contact API
export const contactApi = {
  sendMessage: (data: {
    first_name: string
    last_name: string
    email: string
    phone?: string
    subject?: string
    message: string
    type?: string // Added type to distinguish contact forms
  }) => api.post<ApiResponse<any>>('/contact', {...data, type: data.type || 'contact'}),

  subscribeNewsletter: (data: { email: string; name?: string }) =>
    api.post<ApiResponse<any>>('/newsletter/subscribe', data),

  unsubscribeNewsletter: (data: { email: string }) =>
    api.post<ApiResponse<any>>('/newsletter/unsubscribe', data),

  getMessages: (params?: {
    page?: number
    per_page?: number
    is_read?: boolean
    search?: string
    type?: string // Added type filter
  }) => api.get<PaginatedResponse<any>>('/admin/messages', { params }),

  getMessage: (id: number) => api.get<ApiResponse<any>>(`/admin/messages/${id}`),

  updateMessage: (id: number, data: { is_read?: boolean; reply_message?: string }) =>
    api.put<ApiResponse<any>>(`/admin/messages/${id}`, data),

  markAsRead: (id: number) => api.put<ApiResponse<any>>(`/admin/messages/${id}/read`),

  deleteMessage: (id: number) => api.delete(`/admin/messages/${id}`),
  
  // New export function
  exportMessages: (params?: {
    type?: string;
    is_read?: boolean;
    replied?: boolean;
    search?: string;
  }) => api.get('/admin/export/messages', { 
    params,
    responseType: 'blob' // Important for file downloads
  }),
}

// Blog API
export const blogApi = {
  getPosts: (params?: {
    page?: number
    per_page?: number
    search?: string
    category?: string
    author?: string
    featured?: boolean
    status?: string
    sort_by?: string
    sort_order?: string
  }) => api.get('/blog', { params }),

  getPost: (slug: string) => api.get(`/blog/${slug}`),

  getFeaturedPosts: (limit?: number) => api.get('/blog/featured', {
    params: { limit }
  }),

  getRecentPosts: (limit?: number) => api.get('/blog/recent', {
    params: { limit }
  }),

  getRelatedPosts: (slug: string, params?: { limit?: number }) => 
    api.get(`/blog/${slug}/related`, { params }),

  createPost: (data: FormData) => api.post('/admin/blog', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  updatePost: async (id: number, data: FormData) => {
    // Check if FormData contains a file
    const hasFile = Array.from(data.entries()).some(([key, value]) => value instanceof File);
    
    if (hasFile) {
      // Use POST with _method override for file uploads
      data.append('_method', 'PUT');
      return api.post(`/admin/blog/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Convert FormData to regular object for JSON requests
      const jsonData: any = {};
      for (const [key, value] of data.entries()) {
        if (key === 'tags') {
          try {
            jsonData[key] = JSON.parse(value as string);
          } catch {
            jsonData[key] = [];
          }
        } else {
          jsonData[key] = value;
        }
      }
      
      return api.put(`/admin/blog/${id}`, jsonData, {
        headers: { 'Content-Type': 'application/json' }
      });
    }
  },

  deletePost: (id: number) => api.delete(`/admin/blog/${id}`),
}
// Catalogues API
export const cataloguesApi = {
  getCatalogues: (params?: {
    page?: number
    per_page?: number
    search?: string
    file_type?: string
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>('/catalogues', { params }),

  getCatalogue: (slug: string) => api.get<ApiResponse<any>>(`/catalogues/${slug}`),

  
  downloadCatalogue: (id: number) => api.get(`/catalogues/${id}/download`, {
    responseType: 'blob'
  }),

  getPopularCatalogues: (limit?: number) => api.get<ApiResponse<any[]>>('/catalogues/popular', {
    params: { limit }
  }),

  createCatalogue: (data: FormData) => api.post<ApiResponse<any>>('/admin/catalogues', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  updateCatalogue: async (id: number, data: FormData) => {
    if (data instanceof FormData) {
      // Handle file upload case
      data.append('_method', 'PUT'); // Laravel sometimes needs this for PUT with files
      return api.post<ApiResponse<any>>(`/admin/catalogues/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Handle normal JSON update
      return api.put<ApiResponse<any>>(`/admin/catalogues/${id}`, data);
    }
  },

  deleteCatalogue: (id: number) => api.delete(`/admin/catalogues/${id}`),
}

// Wishlist API
export const wishlistApi = {
  getWishlist: (params?: {
    page?: number
    per_page?: number
  }) => api.get<PaginatedResponse<any>>('/wishlist', { params }),

  addToWishlist: (bookId: number) => api.post<ApiResponse<any>>('/wishlist', { book_id: bookId }),

  removeFromWishlist: (bookId: number) => api.delete(`/wishlist/${bookId}`),

  clearWishlist: () => api.delete('/wishlist'),

  checkWishlist: (bookId: number) => api.get<ApiResponse<{ in_wishlist: boolean }>>(`/wishlist/${bookId}/check`),
}

// Reviews API
export const reviewsApi = {
  getReviews: (bookId: number, params?: {
    page?: number
    per_page?: number
    sort_by?: string
    sort_order?: string
  }) => api.get<PaginatedResponse<any>>(`/books/${bookId}/reviews`, { params }),

  createReview: (bookId: number, data: {
    rating: number
    title?: string
    comment?: string
    reviewer_name: string
    reviewer_email?: string
  }) => api.post<ApiResponse<any>>(`/books/${bookId}/reviews`, data),

  updateReview: (reviewId: number, data: {
    rating: number
    title?: string
    comment?: string
  }) => api.put<ApiResponse<any>>(`/reviews/${reviewId}`, data),

  deleteReview: (reviewId: number) => api.delete(`/reviews/${reviewId}`),

  getPendingReviews: (params?: {
    page?: number
    per_page?: number
  }) => api.get<PaginatedResponse<any>>('/admin/reviews/pending', { params }),

  approveReview: (reviewId: number) => api.put<ApiResponse<any>>(`/admin/reviews/${reviewId}/approve`),

  unapproveReview: (reviewId: number) => api.put<ApiResponse<any>>(`/admin/reviews/${reviewId}/unapprove`),
}

export default api
