"use client"

import { useState, useEffect } from "react"
import { Search, BookOpen, Users, FileText, Mail, ChevronLeft, ChevronRight, ShoppingCart, Star, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Image from "next/image"
import Link from "next/link"
import { useCart } from "./contexts/CartContext"
import { booksApi, authorsApi, blogApi, contactApi } from "@/lib/api"
import type { Book, Author, BlogPost } from "./types/api"

export default function HomePage() {
  const { addToCart } = useCart()
  const [searchTerm, setSearchTerm] = useState("")
  const [contactForm, setContactForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  })
  const [currentSlide, setCurrentSlide] = useState(0)
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([])
  const [recentBooks, setRecentBooks] = useState<Book[]>([])
  const [recentAuthors, setRecentAuthors] = useState<Author[]>([])
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [contactLoading, setContactLoading] = useState(false)
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null)
  const [isAuthorDialogOpen, setIsAuthorDialogOpen] = useState(false)

  // Hero carousel images
  const heroImages = [
    {
      url: "/placeholder.svg?height=600&width=1200&text=مكتبة+تراثية+مغربية",
      title: "مكتبة تراثية مغربية",
    },
    {
      url: "/placeholder.svg?height=600&width=1200&text=مكتبة+عصرية+متطورة",
      title: "مكتبة عصرية متطورة",
    },
    {
      url: "/placeholder.svg?height=600&width=1200&text=مساحة+للتعلم+والمعرفة",
      title: "مساحة للتعلم والمعرفة",
    },
    {
      url: "/placeholder.svg?height=600&width=1200&text=مجموعة+متنوعة+من+الكتب",
      title: "مجموعة متنوعة من الكتب",
    },
  ]

  // Auto-advance carousel every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length)
    }, 3000)

    return () => clearInterval(timer)
  }, [heroImages.length])

  // Fetch data on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        const [featuredResponse, recentResponse, authorsResponse, blogResponse] = await Promise.all([
          booksApi.getFeaturedBooks(),
          booksApi.getRecentBooks(),
          authorsApi.getAuthors({ per_page: 6 }),
          blogApi.getRecentPosts(3),
        ])

        setFeaturedBooks(featuredResponse.data.data || [])
        setRecentBooks(recentResponse.data.data || [])
        setRecentAuthors(authorsResponse.data.data || [])
        setBlogPosts(blogResponse.data.data || [])
      } catch (error) {
        console.error("Error fetching homepage data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroImages.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroImages.length) % heroImages.length)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      window.location.href = `/livres?search=${encodeURIComponent(searchTerm)}`
    }
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setContactLoading(true)

    try {
      await contactApi.sendMessage({
        first_name: contactForm.firstName,
        last_name: contactForm.lastName,
        email: contactForm.email,
        phone: contactForm.phone,
        message: contactForm.message,
        subject: "Contact from Homepage",
        type: "contact"
      })

      alert("تم إرسال رسالتك بنجاح!")
      setContactForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        message: "",
      })
    } catch (error: any) {
      console.error("Contact form error:", error)
      alert("حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.")
    } finally {
      setContactLoading(false)
    }
  }

  const handleAddToCart = async (book: Book) => {
    try {
      await addToCart(book)
      alert("تم إضافة الكتاب إلى السلة بنجاح!")
    } catch (error) {
      console.error("Error adding to cart:", error)
      alert("حدث خطأ أثناء إضافة الكتاب إلى السلة")
    }
  }

  const handleAuthorClick = (author: Author) => {
    setSelectedAuthor(author)
    setIsAuthorDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#c7184e]"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section with Carousel */}
      <section className="relative h-[600px] lg:h-[700px] overflow-hidden">
        {/* Carousel Images */}
        <div className="relative w-full h-full">
          {heroImages.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? "opacity-100" : "opacity-0"
              }`}
            >
              <Image
                src={image.url || "/placeholder.svg"}
                alt={image.title}
                fill
                className="object-cover"
                priority={index === 0}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#c7184e]/80 via-purple-900/70 to-indigo-900/60" />
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-200 z-10"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-200 z-10"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                index === currentSlide ? "bg-white" : "bg-white/50"
              }`}
            />
          ))}
        </div>

        {/* Hero Content */}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="container mx-auto px-4">
            <div className="text-center text-white max-w-4xl mx-auto">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                اكتشف عالم المعرفة
              </h1>
              <p className="text-lg md:text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                مكتبتك الرقمية للكتب العربية والعالمية
              </p>

              {/* Search Form */}
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-2xl mx-auto">
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="ابحث عن كتاب، مؤلف، أو فئة..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70 h-12 text-right"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-gradient-to-r from-[#c7184e] to-red-500 hover:from-[#a01440] hover:to-red-600 h-12 px-8 whitespace-nowrap"
                  >
                    <Search className="w-5 h-5 mr-2" />
                    بحث
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Books Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">الكتب الحديثة</h2>
            <p className="text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto">
              اكتشف أحدث إصداراتنا من الكتب المتنوعة
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
            {recentBooks.map((book) => (
              <Card
                key={book.id}
                className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden bg-white"
              >
                <CardHeader className="p-0">
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={book.front_image || "/placeholder.svg?height=300&width=200"}
                      alt={book.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {book.category && (
                      <Badge className="absolute top-4 right-4 bg-gradient-to-r from-[#c7184e] to-purple-500 text-white">
                        {book.category.name}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{book.title}</h3>
                  {book.authors && book.authors.length > 0 && (
                    <p className="text-gray-600 mb-4">{book.authors[0].name}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-green-600">{book.final_price} د.م</span>
                    {book.discount_percentage > 0 && (
                      <span className="text-sm text-gray-500 line-through">{book.price} د.м</span>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button 
                    className="w-full bg-gradient-to-r from-[#c7184e] to-red-500 hover:from-[#a01440] hover:to-red-600 text-white"
                    onClick={() => handleAddToCart(book)}
                  >
                    <BookOpen className="w-4 h-4 ml-2" />
                    اطلب الآن
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Link href="/livres">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-[#c7184e] text-[#c7184e] hover:bg-[#c7184e] hover:text-white bg-white px-8 py-3"
              >
                عرض جميع الكتب
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Authors Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">المؤلفون المميزون</h2>
            <p className="text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto">
              تعرف على نخبة من أفضل المؤلفين
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
            {recentAuthors.map((author) => (
              <Card
                key={author.id}
                className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center bg-white"
              >
                <CardHeader className="p-6">
                  <div className="relative w-32 h-32 mx-auto mb-4">
                    <Image
                      src={author.photo || "/placeholder.svg?height=200&width=200"}
                      alt={author.name}
                      fill
                      className="object-cover rounded-full group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{author.name}</h3>
                  {/* Removed the description from the card */}
                </CardHeader>
                <CardFooter className="p-6 pt-0">
                  <Button 
                    variant="outline" 
                    className="w-full bg-white border-gray-300 hover:bg-gray-50"
                    onClick={() => handleAuthorClick(author)}
                  >
                    <Users className="w-4 h-4 ml-2" />
                    عرض الملف الشخصي
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Link href="/auteurs">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-purple-500 text-purple-500 hover:bg-purple-500 hover:text-white bg-white px-8 py-3"
              >
                عرض جميع المؤلفين
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">الكتب المميزة</h2>
            <p className="text-xl text-gray-600">اكتشف أحدث وأفضل الكتب في مكتبتنا</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {featuredBooks.map((book) => (
              <Card
                key={book.id}
                className="group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden"
              >
                <CardHeader className="p-0">
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={book.front_image || "/placeholder.svg?height=300&width=200"}
                      alt={book.title}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {book.category && (
                      <Badge className="absolute top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500">
                        {book.category.name}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{book.title}</h3>
                  {book.authors && book.authors.length > 0 && (
                    <p className="text-gray-600 mb-2">{book.authors[0].name}</p>
                  )}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-green-600">{book.final_price} د.م</span>
                    {parseFloat(book.rating) > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm text-gray-600">{book.rating}</span>
                      </div>
                    )}
                  </div>
                  <Button
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                    onClick={() => handleAddToCart(book)}
                  >
                    <BookOpen className="w-4 h-4 ml-2" />
                    أضف إلى السلة
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Link href="/livres">
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white"
              >
                عرض جميع الكتب
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">مدونة المعرفة</h2>
            <p className="text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto">
              مقالات وأخبار من عالم الكتب والثقافة
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12">
            {blogPosts.map((post) => (
              <Card
                key={post.id}
                className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden bg-white"
              >
                <CardHeader className="p-0">
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={post.featured_image || "/placeholder.svg?height=200&width=300"}
                      alt={post.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                    {post.author && <span>{post.author.first_name} {post.author.last_name}</span>}
                    <span>•</span>
                    <span>{new Date(post.created_at).toLocaleDateString('ar-MA')}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">{post.title}</h3>
                  {post.excerpt && (
                    <p className="text-gray-600 line-clamp-3">{post.excerpt}</p>
                  )}
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Link href={`/blog/${post.slug}`} className="w-full">
                    <Button
                      variant="ghost"
                      className="w-full text-[#c7184e] hover:text-[#a01440] hover:bg-[#c7184e]/10"
                    >
                      <FileText className="w-4 h-4 ml-2" />
                      اقرأ المزيد
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Link href="/blog">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-green-500 text-green-500 hover:bg-green-500 hover:text-white bg-white px-8 py-3"
              >
                عرض جميع المقالات
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-orange-50 to-red-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: BookOpen, label: "كتاب متاح", value: "10,000+" },
              { icon: Users, label: "مؤلف", value: "500+" },
              { icon: ShoppingCart, label: "عميل راضي", value: "25,000+" },
              { icon: Star, label: "تقييم العملاء", value: "4.9/5" },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full mb-4">
                  <stat.icon className="w-8 h-8" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-[#c7184e] to-purple-900 text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">تواصل معنا</h2>
            <p className="text-lg lg:text-xl opacity-90 max-w-2xl mx-auto">
              نحن هنا للإجابة على استفساراتكم
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardContent className="p-8">
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Input
                        placeholder="الاسم الأول"
                        value={contactForm.firstName}
                        onChange={(e) => setContactForm({ ...contactForm, firstName: e.target.value })}
                        className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                        required
                      />
                    </div>
                    <div>
                      <Input
                        placeholder="اسم العائلة"
                        value={contactForm.lastName}
                        onChange={(e) => setContactForm({ ...contactForm, lastName: e.target.value })}
                        className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Input
                      type="email"
                      placeholder="البريد الإلكتروني"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                      required
                    />
                  </div>
                  <div>
                    <Input
                      type="tel"
                      placeholder="رقم الهاتف"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
                    />
                  </div>
                  <div>
                    <Textarea
                      placeholder="رسالتك"
                      rows={5}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="bg-white/10 border-white/30 text-white placeholder:text-white/70 resize-none"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
                    disabled={contactLoading}
                  >
                    <Mail className="w-5 h-5 mr-2" />
                    {contactLoading ? "جاري الإرسال..." : "إرسال الرسالة"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Author Dialog */}
      <Dialog open={isAuthorDialogOpen} onOpenChange={setIsAuthorDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              الملف الشخصي للمؤلف
            </DialogTitle>
            <Button
              variant="ghost"
              className="absolute left-4 top-4"
              onClick={() => setIsAuthorDialogOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          {selectedAuthor && (
            <div className="space-y-6 mt-4">
              <div className="flex flex-col items-center">
                <div className="relative w-40 h-40 rounded-full overflow-hidden mb-4">
                  <Image
                    src={selectedAuthor.photo || "/placeholder.svg?height=200&width=200"}
                    alt={selectedAuthor.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <h3 className="text-2xl font-bold">{selectedAuthor.name}</h3>
                
                {selectedAuthor.nationality && (
                  <p className="text-gray-600 mt-2">الجنسية: {selectedAuthor.nationality}</p>
                )}
                
                {selectedAuthor.birth_date && (
                  <p className="text-gray-600">
                    تاريخ الميلاد: {new Date(selectedAuthor.birth_date).toLocaleDateString('ar-MA')}
                    {selectedAuthor.death_date && ` - تاريخ الوفاة: ${new Date(selectedAuthor.death_date).toLocaleDateString('ar-MA')}`}
                  </p>
                )}
              </div>
              
              {selectedAuthor.description && (
                <div>
                  <h4 className="text-lg font-semibold mb-2">نبذة عن المؤلف</h4>
                  <p className="text-gray-700">{selectedAuthor.description}</p>
                </div>
              )}
              
              {selectedAuthor.biography && (
                <div>
                  <h4 className="text-lg font-semibold mb-2">السيرة الذاتية</h4>
                  <p className="text-gray-700 whitespace-pre-line">{selectedAuthor.biography}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}