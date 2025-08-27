"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Search, Edit, Trash2, Upload, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import Image from "next/image"
import { booksApi, authorsApi, categoriesApi, publishersApi, seriesApi, physicalFormatsApi, keywordsApi } from "@/lib/api"
import { toast } from "sonner"

interface Book {
  id: number
  title: string
  slug: string
  isbn?: string
  price: string
  discount_price?: string
  pages?: number
  description?: string
  summary?: string
  front_image?: string
  back_image?: string
  is_published: boolean
  is_available: boolean
  is_featured: boolean
  stock_quantity?: number
  weight?: number
  dimensions?: string
  language?: string
  publication_date?: string
  edition?: number
  category_id: number
  physical_format_id: number
  publisher_id: number
  serie_id: number
  views_count: number
  sales_count: number
  rating: number
  reviews_count: number
  created_at: string
  updated_at: string
  authors?: any[]
  keywords?: any[]
  category?: any
  publisher?: any
  serie?: any
  physical_format?: any
}

interface BookFormData {
  title: string
  isbn: string
  price: string
  discount_price: string
  pages: number
  description: string
  summary: string
  front_image?:File | null
  back_image?:File | null
  is_published: boolean
  is_available: boolean
  is_featured: boolean
  stock_quantity: number
  weight: string
  dimensions: string
  language: string
  publication_date: string
  edition: number
  category_id: number | null
  physical_format_id: number | null
  publisher_id: number | null
  serie_id: number | null
  author_ids: number[]
  keyword_ids: number[]
}

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [authors, setAuthors] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [publishers, setPublishers] = useState<any[]>([])
  const [series, setSeries] = useState<any[]>([])
  const [physicalFormats, setPhysicalFormats] = useState<any[]>([])
  const [keywords, setKeywords] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [frontImagePreview, setFrontImagePreview] = useState<string | null>(null)
  const [backImagePreview, setBackImagePreview] = useState<string | null>(null)
  

  const [formData, setFormData] = useState<BookFormData>({
    title: "",
    isbn: "",
    price: "",
    discount_price: "",
    pages: 0,
    description: "",
    summary: "",
    front_image: null,
    back_image: null,
    is_published: true,
    is_available: true,
    is_featured: false,
    stock_quantity: 0,
    weight: "",
    dimensions: "",
    language: "Arabic",
    publication_date: "",
    edition: 1,
    category_id: null,
    physical_format_id: null,
    publisher_id: null,
    serie_id: null,
    author_ids: [],
    keyword_ids: [],
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [booksRes, authorsRes, categoriesRes, publishersRes, seriesRes, formatsRes, keywordsRes] = await Promise.all([
        booksApi.getBooks(),
        authorsApi.getAuthors(),
        categoriesApi.getCategories(),
        publishersApi.getPublishers(),
        seriesApi.getSeries(),
        physicalFormatsApi.getPhysicalFormats(),
        keywordsApi.getKeywords()
      ])

      setBooks(booksRes.data.data)
      setAuthors(authorsRes.data.data)
      setCategories(categoriesRes.data.data)
      setPublishers(publishersRes.data.data)
      setSeries(seriesRes.data.data)
      setPhysicalFormats(formatsRes.data.data)
      setKeywords(keywordsRes.data.data)
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('فشل في تحميل البيانات')
    } finally {
      setLoading(false)
    }
  }

  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.isbn?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim() || !formData.price) {
      toast.error('العنوان والسعر مطلوبان')
      return
    }

    try {
      setSubmitting(true)
      const submitData = new FormData()
      
      // Basic fields
      submitData.append('title', formData.title)
      submitData.append('isbn', formData.isbn)
      submitData.append('price', formData.price)
      submitData.append('discount_price', formData.discount_price)
      submitData.append('pages', formData.pages.toString())
      submitData.append('description', formData.description)
      submitData.append('summary', formData.summary)
      submitData.append('is_published', formData.is_published ? '1' : '0')
      submitData.append('is_available', formData.is_available ? '1' : '0')
      submitData.append('is_featured', formData.is_featured ? '1' : '0')
      submitData.append('stock_quantity', formData.stock_quantity.toString())
      submitData.append('weight', formData.weight)
      submitData.append('dimensions', formData.dimensions)
      submitData.append('language', formData.language)
      submitData.append('publication_date', formData.publication_date)
      submitData.append('edition', formData.edition.toString())

      console.log(formData.is_published, formData.is_available, formData.is_featured)
      // Relations
      if (formData.category_id) submitData.append('category_id', formData.category_id.toString())
      if (formData.physical_format_id) submitData.append('physical_format_id', formData.physical_format_id.toString())
      if (formData.publisher_id) submitData.append('publisher_id', formData.publisher_id.toString())
      if (formData.serie_id) submitData.append('serie_id', formData.serie_id.toString())

      // Arrays
      formData.author_ids.forEach(id => submitData.append('author_ids[]', id.toString()))
      formData.keyword_ids.forEach(id => submitData.append('keyword_ids[]', id.toString()))

      // Images
      if (formData.front_image) submitData.append('front_image', formData.front_image)
      if (formData.back_image) submitData.append('back_image', formData.back_image)

      if (editingBook) {
        await booksApi.updateBook(editingBook.id, submitData)
        toast.success('تم تحديث الكتاب بنجاح')
      } else {
        await booksApi.createBook(submitData)
        toast.success('تم إضافة الكتاب بنجاح')
      }

      setShowForm(false)
      resetForm()
      fetchData()
    } catch (error: any) {
      console.error('Error saving book:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء حفظ الكتاب')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      isbn: "",
      price: "",
      discount_price: "",
      pages: 0,
      description: "",
      summary: "",
      front_image: null,
      back_image: null,
      is_published: true,
      is_available: true,
      is_featured: false,
      stock_quantity: 0,
      weight: "",
      dimensions: "",
      language: "Arabic",
      publication_date: "",
      edition: 1,
      category_id: null,
      physical_format_id: null,
      publisher_id: null,
      serie_id: null,
      author_ids: [],
      keyword_ids: [],
    })
    setEditingBook(null)
    setFrontImagePreview(null)
    setBackImagePreview(null)
  }

  const handleEdit = (book: Book) => {
    setEditingBook(book)
    setFormData({
      title: book.title,
      isbn: book.isbn || "",
      price: book.price,
      discount_price: book.discount_price || "",
      pages: book.pages || 0,
      description: book.description || "",
      summary: book.summary || "",
      front_image: null,
      back_image: null,
      is_published: book.is_published,
      is_available: book.is_available,
      is_featured: book.is_featured,
      stock_quantity: book.stock_quantity || 0,
      weight: book.weight?.toString() || "",
      dimensions: book.dimensions || "",
      language: book.language || "Arabic",
      publication_date: book.publication_date || "",
      edition: book.edition || 1,
      category_id: book.category_id,
      physical_format_id: book.physical_format_id,
      publisher_id: book.publisher_id,
      serie_id: book.serie_id,
      author_ids: book.authors?.map((a) => a.id) || [],
      keyword_ids: book.keywords?.map((k) => k.id) || [],
    })
    setFrontImagePreview(book.front_image || null)
    setBackImagePreview(book.back_image || null)
    setShowForm(true)
    console.log(formData);
    console.log("hhhhh");
    
    
  }

  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الكتاب؟")) return

    try {
      await booksApi.deleteBook(id)
      toast.success('تم حذف الكتاب بنجاح')
      fetchData()
    } catch (error: any) {
      console.error('Error deleting book:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف الكتاب')
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: "front" | "back") => {
    const file = e.target.files?.[0]
    if (file) {
      if (type === "front") {
        setFormData({ ...formData, front_image: file })
        setFrontImagePreview(URL.createObjectURL(file))
      } else {
        setFormData({ ...formData, back_image: file })
        setBackImagePreview(URL.createObjectURL(file))
      }
    }
    e.target.value = "";
  }

  const handleAuthorChange = (authorId: number, checked: boolean) => {
    if (checked) {
      setFormData({
        ...formData,
        author_ids: [...formData.author_ids, authorId],
      })
    } else {
      setFormData({
        ...formData,
        author_ids: formData.author_ids.filter((id) => id !== authorId),
      })
    }
  }

  const handleKeywordChange = (keywordId: number, checked: boolean) => {
    if (checked) {
      setFormData({
        ...formData,
        keyword_ids: [...formData.keyword_ids, keywordId],
      })
    } else {
      setFormData({
        ...formData,
        keyword_ids: formData.keyword_ids.filter((id) => id !== keywordId),
      })
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">إدارة الكتب</h1>
        <Button onClick={() => setShowForm(true)} className="bg-gradient-to-r from-[#c7184e] to-purple-600">
          <Plus className="w-4 h-4 ml-2" />
          إضافة كتاب جديد
        </Button>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="البحث في الكتب..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10"
          />
        </div>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredBooks.map((book) => (
          <Card key={book.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardHeader className="p-0">
              <div className="relative h-48 bg-gray-100">
                {book.front_image && (
                  <Image src={book.front_image || "/placeholder.svg"} alt={book.title} fill className="object-cover" />
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                  <Badge variant={book.is_published ? "default" : "secondary"}>
                    {book.is_published ? "منشور" : "غير منشور"}
                  </Badge>
                  <Badge variant={book.is_available ? "default" : "destructive"}>
                    {book.is_available ? "متاح" : "غير متاح"}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-2 line-clamp-2">{book.title}</h3>
              <p className="text-sm text-gray-600 mb-2">ISBN: {book.isbn}</p>
              <p className="text-lg font-bold text-green-600 mb-3">{book.price} د.م</p>
              <div className="flex justify-between items-center">
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(book)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDelete(book.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <span className="text-sm text-gray-500">{book.pages} صفحة</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">{editingBook ? "تعديل الكتاب" : "إضافة كتاب جديد"}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowForm(false)
                    resetForm()
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">عنوان الكتاب *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="isbn">رقم ISBN</Label>
                      <Input
                        id="isbn"
                        value={formData.isbn}
                        onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="price">السعر (د.م) *</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="discount_price">سعر الخصم (د.م)</Label>
                        <Input
                          id="discount_price"
                          type="number"
                          step="0.01"
                          value={formData.discount_price}
                          onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="pages">عدد الصفحات</Label>
                        <Input
                          id="pages"
                          type="number"
                          value={formData.pages}
                          onChange={(e) => setFormData({ ...formData, pages: Number.parseInt(e.target.value) || 0 })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="stock_quantity">الكمية المتوفرة</Label>
                        <Input
                          id="stock_quantity"
                          type="number"
                          value={formData.stock_quantity}
                          onChange={(e) => setFormData({ ...formData, stock_quantity: Number.parseInt(e.target.value) || 0 })}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">الوصف</Label>
                      <Textarea
                        id="description"
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="summary">الملخص</Label>
                      <Textarea
                        id="summary"
                        rows={3}
                        value={formData.summary}
                        onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Images and Relationships */}
                  <div className="space-y-4">
                    {/* Front Image */}
                    <div>
                      <Label>صورة الغلاف الأمامي</Label>
                      <div className="mt-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageChange(e, "front")}
                          className="hidden"
                          id="front-image"
                        />
                        <label
                          htmlFor="front-image"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                        >
                          {frontImagePreview ? (
                            <div className="relative w-full h-full">
                              <Image
                                src={frontImagePreview || "/placeholder.svg"}
                                alt="Front cover preview"
                                fill
                                className="object-cover rounded-lg"
                              />
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <Upload className="w-8 h-8 mb-4 text-gray-500" />
                              <p className="mb-2 text-sm text-gray-500">اضغط لرفع صورة الغلاف الأمامي</p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>

                    {/* Back Image */}
                    <div>
                      <Label>صورة الغلاف الخلفي</Label>
                      <div className="mt-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageChange(e, "back")}
                          className="hidden"
                          id="back-image"
                        />
                        <label
                          htmlFor="back-image"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                        >
                          {backImagePreview ? (
                            <div className="relative w-full h-full">
                              <Image
                                src={backImagePreview || "/placeholder.svg"}
                                alt="Back cover preview"
                                fill
                                className="object-cover rounded-lg"
                              />
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <Upload className="w-8 h-8 mb-4 text-gray-500" />
                              <p className="mb-2 text-sm text-gray-500">اضغط لرفع صورة الغلاف الخلفي</p>
                            </div>
                          )}
                        </label>
                      </div>
                    </div>

                    {/* Category */}
                    <div>
                      <Label>الفئة</Label>
                      <Select
                        value={formData.category_id?.toString() || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, category_id: Number.parseInt(value) || null })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الفئة" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Publisher */}
                    <div>
                      <Label>دار النشر</Label>
                      <Select
                        value={formData.publisher_id?.toString() || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, publisher_id: Number.parseInt(value) || null })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر دار النشر" />
                        </SelectTrigger>
                        <SelectContent>
                          {publishers.map((publisher) => (
                            <SelectItem key={publisher.id} value={publisher.id.toString()}>
                              {publisher.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Serie */}
                    <div>
                      <Label>السلسلة</Label>
                      <Select
                        value={formData.serie_id?.toString() || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, serie_id: Number.parseInt(value) || null })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر السلسلة" />
                        </SelectTrigger>
                        <SelectContent>
                          {series.map((serie) => (
                            <SelectItem key={serie.id} value={serie.id.toString()}>
                              {serie.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Physical Format */}
                    <div>
                      <Label>التنسيق المادي</Label>
                      <Select
                        value={formData.physical_format_id?.toString() || ""}
                        onValueChange={(value) =>
                          setFormData({ ...formData, physical_format_id: Number.parseInt(value) || null })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر التنسيق المادي" />
                        </SelectTrigger>
                        <SelectContent>
                          {physicalFormats.map((format) => (
                            <SelectItem key={format.id} value={format.id.toString()}>
                              {format.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Authors */}
                <div>
                  <Label>المؤلفون</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2 max-h-32 overflow-y-auto border rounded-lg p-3">
                    {authors.map((author) => (
                      <div key={author.id} className="flex items-center space-x-2 space-x-reverse">
                        <Checkbox
                          id={`author-${author.id}`}
                          checked={formData.author_ids.includes(author.id)}
                          onCheckedChange={(checked) => handleAuthorChange(author.id, checked as boolean)}
                        />
                        <Label htmlFor={`author-${author.id}`} className="text-sm">
                          {author.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords */}
                <div>
                  <Label>الكلمات المفتاحية</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2 max-h-32 overflow-y-auto border rounded-lg p-3">
                    {keywords.map((keyword) => (
                      <div key={keyword.id} className="flex items-center space-x-2 space-x-reverse">
                        <Checkbox
                          id={`keyword-${keyword.id}`}
                          checked={formData.keyword_ids.includes(keyword.id)}
                          onCheckedChange={(checked) => handleKeywordChange(keyword.id, checked as boolean)}
                        />
                        <Label htmlFor={`keyword-${keyword.id}`} className="text-sm">
                          {keyword.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Switches */}
                <div className="grid grid-cols-3 gap-6">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Switch
                      id="is_published"
                      checked={formData.is_published}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                    />
                    <Label htmlFor="is_published">منشور</Label>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Switch
                      id="is_available"
                      checked={formData.is_available}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_available: checked })}
                    />
                    <Label htmlFor="is_available">متاح للبيع</Label>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Switch
                      id="is_featured"
                      checked={formData.is_featured}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                    />
                    <Label htmlFor="is_featured">مميز</Label>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-4 pt-6 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false)
                      resetForm()
                    }}
                  >
                    إلغاء
                  </Button>
                  <Button 
                    type="submit" 
                    className="bg-gradient-to-r from-[#c7184e] to-purple-600"
                    disabled={submitting}
                  >
                    {submitting ? 'جاري الحفظ...' : (editingBook ? "تحديث الكتاب" : "إضافة الكتاب")}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
