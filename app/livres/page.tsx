"use client"

import { useState, useEffect, useCallback } from "react"
import { Search, Filter, Grid, List, Star, ShoppingCart } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { useCart } from "../contexts/CartContext"
import { booksApi, categoriesApi, authorsApi } from "@/lib/api"
import { toast } from "sonner"

interface Book {
  id: number
  title: string
  isbn: string
  price: string
  pages: number
  description: string
  front_image: string
  back_image: string
  is_published: boolean
  is_available: boolean
  summary: string
  rating: string
  reviews_count: number
  discount_percentage: number
  final_price: string
  views_count: number
  sales_count : number
  updated_at: string
  is_featured: boolean
  created_at: string
  slug:string
  category: {
    id: number
    name: string
    slug: string
    logo: string
    description: string
    is_active: boolean
    sort_order: number
    created_at: string
    updated_at: string
  }
  authors: Array<{
    id: number
    name: string
    slug: string
    photo: string
    description: string
    biography: string
    birth_date: string
    death_date: string
    nationality: string
    website: string
    is_active: boolean
    created_at: string
    updated_at: string
    }>
}

interface Category {
  id: number
  name: string
  slug: string
  logo: string
  description: string
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

interface Author {
  id: number
  name: string
  slug: string
  photo: string
  description: string
  biography: string
  birth_date: string
  death_date: string
  nationality: string
  website: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export default function BooksPage() {
  const { addToCart } = useCart()
  const [books, setBooks] = useState<Book[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedAuthor, setSelectedAuthor] = useState<string>("all")
  const [priceRange, setPriceRange] = useState<string>("all")
  const [sortBy, setSortBy] = useState("created_at")
  const [sortOrder, setSortOrder] = useState("desc")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true)
      const params: any = {
        page: currentPage,
        per_page: 12,
        sort_by: sortBy,
        sort_order: sortOrder,
      }

      if (searchTerm.trim()) {
        params.search = searchTerm.trim()
      }

      if (selectedCategory !== "all") {
        params.category = parseInt(selectedCategory)
      }

      if (selectedAuthor !== "all") {
        params.author = parseInt(selectedAuthor)
      }

      if (priceRange !== "all") {
        const [min, max] = priceRange.split("-")
        if (min) params.price_min = parseFloat(min)
        if (max && max !== "+") params.price_max = parseFloat(max)
      }

      const response = await booksApi.getBooks(params)
      setBooks(response.data.data || [])
      setCurrentPage(response.data.current_page || 1)
      setLastPage(response.data.last_page || 1)
      setTotal(response.data.total || 0)
    } catch (error) {
      console.error("Error fetching books:", error)
      toast.error("فشل في تحميل الكتب")
    } finally {
      setLoading(false)
    }
  }, [currentPage, searchTerm, selectedCategory, selectedAuthor, priceRange, sortBy, sortOrder])

  // Load categories and authors on mount
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [categoriesResponse, authorsResponse] = await Promise.all([
          categoriesApi.getCategories(),
          authorsApi.getAuthors({ per_page: 100 }),
        ])
        setCategories(categoriesResponse.data.data || [])
        setAuthors(authorsResponse.data.data || [])
      } catch (error) {
        console.error("Error loading filters:", error)
      }
    }

    loadFilters()
  }, [])

  // Fetch books when filters change
  useEffect(() => {
    setCurrentPage(1) // Reset to first page when filters change
  }, [searchTerm, selectedCategory, selectedAuthor, priceRange, sortBy, sortOrder])

  useEffect(() => {
    fetchBooks()
  }, [fetchBooks])

  const handleAddToCart = async (book: Book, categoryy: Category, authorss: Author) => {
  try {
    const cartItem: Book = {
      id: book.id,
      title: book.title,
      price: book.final_price || book.price,
      isbn: book.isbn,
      pages: book.pages,
      description: book.description,
      front_image: book.front_image,
      back_image: book.back_image,
      is_published: book.is_published,
      is_available: book.is_available,
      summary: book.summary,
      rating: book.rating,
      reviews_count: book.reviews_count,
      discount_percentage: book.discount_percentage,
      final_price: book.final_price,
      is_featured: book.is_featured,
      created_at: book.created_at,
      slug: book.slug, 
      views_count: book.views_count, 
      sales_count: book.sales_count, 
      updated_at: book.updated_at,
      category: {
        id: categoryy.id,
        name: categoryy.name,
        slug: categoryy.slug,
        logo: categoryy.logo,
        description: categoryy.description,
        is_active: categoryy.is_active,
        sort_order: categoryy.sort_order,
        created_at: categoryy.created_at,
        updated_at: categoryy.updated_at
      },
      authors: [
        {
          id: authorss.id,
          name: authorss.name,
          slug: authorss.slug,
          photo: authorss.photo,
          description: authorss.description,
          biography: authorss.biography,
          birth_date: authorss.birth_date,
          death_date: authorss.death_date,
          nationality: authorss.nationality,
          website: authorss.website,
          is_active: authorss.is_active,
          created_at: authorss.created_at,
          updated_at: authorss.updated_at
        }
      ]
    }

    addToCart(cartItem)
    toast.success("تم إضافة الكتاب إلى السلة بنجاح!")
  } catch (error) {
    console.error("Error adding to cart:", error)
    toast.error("حدث خطأ أثناء إضافة الكتاب إلى السلة")
  }
}


  const clearFilters = () => {
    setSearchTerm("")
    setSelectedCategory("all")
    setSelectedAuthor("all")
    setPriceRange("all")
    setSortBy("created_at")
    setSortOrder("desc")
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">مكتبة الكتب</h1>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="ابحث عن كتاب أو مؤلف..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 text-right"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                فلاتر
              </Button>

              <div className="flex border rounded-lg">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">الفئة</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الفئات" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الفئات</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">المؤلف</Label>
                  <Select value={selectedAuthor} onValueChange={setSelectedAuthor}>
                    <SelectTrigger>
                      <SelectValue placeholder="جميع المؤلفين" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع المؤلفين</SelectItem>
                      {authors.map((author) => (
                        <SelectItem key={author.id} value={author.id.toString()}>
                          {author.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">نطاق السعر</Label>
                  <Select value={priceRange} onValueChange={setPriceRange}>
                    <SelectTrigger>
                      <SelectValue placeholder="جميع الأسعار" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الأسعار</SelectItem>
                      <SelectItem value="0-100">0 - 100 د.م</SelectItem>
                      <SelectItem value="100-200">100 - 200 د.م</SelectItem>
                      <SelectItem value="200-300">200 - 300 د.م</SelectItem>
                      <SelectItem value="300-+">300+ د.م</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">ترتيب حسب</Label>
                  <Select 
                    value={`${sortBy}-${sortOrder}`} 
                    onValueChange={(value) => {
                      const [newSortBy, newSortOrder] = value.split("-")
                      setSortBy(newSortBy)
                      setSortOrder(newSortOrder)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="created_at-desc">الأحدث</SelectItem>
                      <SelectItem value="price-asc">السعر: من الأقل للأعلى</SelectItem>
                      <SelectItem value="price-desc">السعر: من الأعلى للأقل</SelectItem>
                      <SelectItem value="title-asc">الاسم</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-4 flex justify-between items-center">
                <Button variant="outline" onClick={clearFilters}>
                  مسح الفلاتر
                </Button>
                <span className="text-sm text-gray-600">
                  {total} نتيجة
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Books Grid/List */}
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#c7184e]"></div>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl text-gray-600 mb-4">لم يتم العثور على نتائج</p>
            <Button onClick={clearFilters}>مسح الفلاتر</Button>
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "space-y-4"
              }
            >
              {books.map((book) => (
                <Card
                  key={book.id}
                  className={`group hover:shadow-xl transition-all duration-300 overflow-hidden ${
                    viewMode === "list" ? "flex flex-row" : "transform hover:-translate-y-1"
                  }`}
                >
                  <CardHeader className={`p-0 ${viewMode === "list" ? "w-48 flex-shrink-0" : ""}`}>
                    <div className={`relative overflow-hidden ${viewMode === "list" ? "h-full" : "h-64"}`}>
                      <Image
                        src={book.front_image || "/placeholder.svg?height=300&width=200"}
                        alt={book.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 right-2 flex flex-col gap-1">
                        {book.is_featured && (
                          <Badge className="bg-orange-500 text-white text-xs">مميز</Badge>
                        )}
                        {book.discount_percentage && book.discount_percentage > 0 && (
                          <Badge className="bg-red-500 text-white text-xs">
                            -{book.discount_percentage}%
                          </Badge>
                        )}
                      </div>
                      {book.category && (
                        <Badge className="absolute top-2 left-2 bg-blue-500 text-white text-xs">
                          {book.category.name}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className={`p-4 ${viewMode === "list" ? "flex-1 flex flex-col justify-between" : ""}`}>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{book.title}</h3>
                      {book.authors && book.authors.length > 0 && (
                        <p className="text-gray-600 mb-2">{book.authors[0].name}</p>
                      )}
                      {viewMode === "list" && book.description && (
                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{book.description}</p>
                      )}
                      {book.rating && parseFloat(book.rating) > 0 && (
                        <div className="flex items-center gap-1 mb-3">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(parseFloat(book.rating || "0")) 
                                    ? "fill-yellow-400 text-yellow-400" 
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            {book.rating} ({book.reviews_count || 0})
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-green-600">
                          {book.final_price || book.price} د.م
                        </span>
                        {book.discount_percentage && book.discount_percentage > 0 && (
                          <span className="text-sm text-gray-500 line-through">{book.price} د.م</span>
                        )}
                      </div>
                      <Button
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                        onClick={() => handleAddToCart(book, book.category, book.authors[0])}

                        disabled={!book.is_available}
                      >
                        <ShoppingCart className="w-4 h-4 ml-2" />
                        {book.is_available ? "أضف إلى السلة" : "غير متاح"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {lastPage > 1 && (
              <div className="mt-12 flex justify-center">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    السابق
                  </Button>

                  {[...Array(lastPage)].map((_, i) => {
                    const page = i + 1
                    if (page === 1 || page === lastPage || (page >= currentPage - 2 && page <= currentPage + 2)) {
                      return (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          onClick={() => handlePageChange(page)}
                          className="w-10 h-10"
                        >
                          {page}
                        </Button>
                      )
                    } else if (page === currentPage - 3 || page === currentPage + 3) {
                      return (
                        <span key={page} className="px-2">
                          ...
                        </span>
                      )
                    }
                    return null
                  })}

                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === lastPage}
                  >
                    التالي
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
