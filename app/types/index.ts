// Authentication Types
export interface User {
  id: number
  username: string
  email: string
  is_superuser: boolean
  is_staff: boolean
  is_active: boolean
  first_name?: string
  last_name?: string
  date_joined: string
  last_login?: string
}

export interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  signup: (userData: SignupData) => Promise<boolean>
  loading: boolean
}

export interface SignupData {
  username: string
  email: string
  password: string
  first_name?: string
  last_name?: string
}

// Book Types
export interface Book {
  id: number
  title: string
  isbn?: string
  price: string
  pages?: number
  description?: string
  front_image?: string
  back_image?: string
  is_published: boolean
  is_available: boolean
  summary?: string
  category_id?: number
  physical_format_id?: number
  publisher_id?: number
  serie_id?: number
  date_created: string
  date_updated: string
  // Relationships
  category?: Category
  physical_format?: PhysicalFormat
  publisher?: Publisher
  serie?: Serie
  authors?: Author[]
  keywords?: Keyword[]
}

// Author Types
export interface Author {
  id: number
  name: string
  photo?: string
  description?: string
  date_created: string
  // Relationships
  books?: Book[]
}

// Category Types
export interface Category {
  id: number
  name: string
  logo?: string
  description?: string
  date_created: string
  // Relationships
  books?: Book[]
}

// Publisher Types
export interface Publisher {
  id: number
  name: string
  logo?: string
  description?: string
  date_created: string
  // Relationships
  books?: Book[]
}

// Serie Types
export interface Serie {
  id: number
  name: string
  photo?: string
  description?: string
  date_created: string
  // Relationships
  books?: Book[]
}

// Physical Format Types
export interface PhysicalFormat {
  id: number
  name: string
  description?: string
  date_created: string
  // Relationships
  books?: Book[]
}

// Keyword Types
export interface Keyword {
  id: number
  name: string
  date_created: string
  // Relationships
  books?: Book[]
}

// Catalogue Types
export interface Catalogue {
  id: number
  name: string
  file: string
  date_created: string
}

// Cart Types
export interface CartItem {
  id: number
  title: string
  author: string
  price: string
  image?: string
  quantity: number
}

export interface CartContextType {
  items: CartItem[]
  addToCart: (item: Omit<CartItem, "quantity">) => void
  removeFromCart: (id: number) => void
  updateQuantity: (id: number, quantity: number) => void
  clearCart: () => void
  total: number
  itemCount: number
}

// Form Types
export interface BookFormData {
  title: string
  isbn: string
  price: string
  pages: number
  description: string
  summary: string
  front_image: File | null
  back_image: File | null
  is_published: boolean
  is_available: boolean
  category_id: number | null
  physical_format_id: number | null
  publisher_id: number | null
  serie_id: number | null
  author_ids: number[]
  keyword_ids: number[]
}

export interface AuthorFormData {
  name: string
  photo: File | null
  description: string
}

export interface CategoryFormData {
  name: string
  logo: File | null
  description: string
}

export interface PublisherFormData {
  name: string
  logo: File | null
  description: string
}

export interface SerieFormData {
  name: string
  photo: File | null
  description: string
}

export interface PhysicalFormatFormData {
  name: string
  description: string
}

export interface KeywordFormData {
  name: string
}

export interface CatalogueFormData {
  name: string
  file: File | null
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  errors?: Record<string, string[]>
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

// Blog Types
export interface BlogPost {
  id: number
  title: string
  content: string
  excerpt: string
  image?: string
  author: string
  date_created: string
  date_updated: string
  is_published: boolean
}

// Order Types
export interface Order {
  id: number
  user_id: number
  total_amount: string
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  shipping_address: string
  billing_address: string
  date_created: string
  date_updated: string
  // Relationships
  user?: User
  items?: OrderItem[]
}

export interface OrderItem {
  id: number
  order_id: number
  book_id: number
  quantity: number
  price: string
  // Relationships
  book?: Book
}

// Message Types
export interface Message {
  id: number
  first_name: string
  last_name: string
  email: string
  phone?: string
  message: string
  is_read: boolean
  date_created: string
}

// Analytics Types
export interface AnalyticsData {
  total_books: number
  total_authors: number
  total_orders: number
  total_users: number
  recent_orders: Order[]
  popular_books: Book[]
  monthly_sales: { month: string; sales: number }[]
}
