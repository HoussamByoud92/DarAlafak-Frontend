// User Types
export interface User {
  id: number
  username: string
  email: string
  first_name?: string
  last_name?: string
  phone?: string
  address?: string
  city?: string
  postal_code?: string
  country?: string
  is_superuser: boolean
  is_staff: boolean
  is_active: boolean
  date_joined: string
  last_login?: string
  created_at: string
  updated_at: string
}

// Book Types
export interface Book {
  id: number
  title: string
  slug: string
  isbn?: string
  price: string
  discount_price?: string
  final_price: string
  discount_percentage: number
  pages?: number
  description?: string
  summary?: string
  front_image?: string
  back_image?: string
  is_published: boolean
  is_available: boolean
  is_featured: boolean
  stock_quantity?: number
  weight?: string
  dimensions?: string
  language?: string
  publication_date?: string
  edition?: number
  views_count: number
  sales_count: number
  rating: string
  reviews_count: number
  created_at: string
  updated_at: string
  category?: Category
  publisher?: Publisher
  serie?: Serie
  physical_format?: PhysicalFormat
  authors?: Author[]
  keywords?: Keyword[]
  reviews?: BookReview[]
}

// Author Types
export interface Author {
  id: number
  name: string
  slug: string
  photo?: string
  description?: string
  biography?: string
  birth_date?: string
  death_date?: string
  nationality?: string
  website?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// Category Types
export interface Category {
  id: number
  name: string
  slug: string
  logo?: string
  description?: string
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

// Publisher Types
export interface Publisher {
  id: number
  name: string
  slug: string
  logo?: string
  description?: string
  website?: string
  email?: string
  phone?: string
  address?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// Serie Types
export interface Serie {
  id: number
  name: string
  slug: string
  photo?: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// Physical Format Types
export interface PhysicalFormat {
  id: number
  name: string
  slug: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// Keyword Types
export interface Keyword {
  id: number
  name: string
  slug: string
  created_at: string
  updated_at: string
}

// Order Types
export interface Order {
  id: number
  order_number: string
  user_id?: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
  payment_method?: string
  subtotal: string
  tax_amount: string
  shipping_amount: string
  discount_amount: string
  total_amount: string
  currency: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  shipping_city: string
  shipping_postal_code?: string
  shipping_country?: string
  billing_address?: string
  billing_city?: string
  billing_postal_code?: string
  billing_country?: string
  notes?: string
  whatsapp_message?: string
  tracking_number?: string
  shipped_at?: string
  delivered_at?: string
  created_at: string
  updated_at: string
  user?: User
  items?: OrderItem[]
}

export interface OrderItem {
  id: number
  order_id: number
  book_id: number
  quantity: number
  unit_price: string
  total_price: string
  created_at: string
  updated_at: string
  book?: Book
}

// Cart Types
export interface CartItem {
  id: number
  user_id?: number
  session_id?: string
  book_id: number
  quantity: number
  created_at: string
  updated_at: string
  book?: Book
}

// Blog Types
export interface BlogPost {
  id: number
  title: string
  slug: string
  content: string
  excerpt?: string
  featured_image?: string
  is_published: boolean
  is_featured: boolean
  views_count: number
  published_at?: string
  created_at: string
  updated_at: string
  author?: User
  category?: Category
}

// Review Types
export interface BookReview {
  id: number
  book_id: number
  user_id?: number
  reviewer_name: string
  reviewer_email?: string
  rating: number
  title?: string
  comment?: string
  is_approved: boolean
  is_verified_purchase: boolean
  created_at: string
  updated_at: string
  user?: User
}

// Contact Types
export interface ContactMessage {
  id: number
  first_name: string
  last_name: string
  email: string
  phone?: string
  subject?: string
  message: string
  is_read: boolean
  replied_at?: string
  replied_by?: number
  reply_message?: string
  created_at: string
  updated_at: string
}

// Catalogue Types
export interface Catalogue {
  id: number
  name: string
  slug: string
  file_path: string
  file_size?: number
  file_type?: string
  description?: string
  is_active: boolean
  download_count: number
  created_at: string
  updated_at: string
}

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

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}
