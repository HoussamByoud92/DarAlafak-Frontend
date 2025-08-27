"use client"

import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Search, Calendar, User, ArrowRight } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import Link from "next/link"
import { blogApi } from "@/lib/api"
import { toast } from "sonner"

// Update the interface to match the actual API response
interface Author {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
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

interface Category {
  id: number
  name: string
  slug: string
  // add other category properties as needed
}

interface BlogPost {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  author: Author | null  // Allow null values
  category: Category | null  // Allow null values
  featured_image?: string
  publish_date: string
  read_time?: number
  views: number
  tags: string[]
  created_at: string
}

export default function BlogPage() {
  const { t } = useTranslation()
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const postsPerPage = 12

  useEffect(() => {
    fetchPosts()
  }, [currentPage, searchTerm])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const params: any = {
        page: currentPage,
        per_page: postsPerPage,
        sort_by: "created_at",
        sort_order: "desc",
      }

      if (searchTerm.trim()) {
        params.search = searchTerm.trim()
      }

      const response = await blogApi.getPosts(params)
      setBlogPosts(response.data.data || [])
      setCurrentPage(response.data.current_page || 1)
      setLastPage(response.data.last_page || 1)
      setTotal(response.data.total || 0)
    } catch (error) {
      console.error("Error fetching blog posts:", error)
      toast.error("فشل في تحميل المقالات")
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // Helper function to get author display name
  const getAuthorName = (author: Author | null): string => {
    if (!author) return 'مؤلف غير معروف' // Unknown author in Arabic
    
    if (author.first_name && author.last_name) {
      return `${author.first_name} ${author.last_name}`
    }
    if (author.first_name) {
      return author.first_name
    }
    return author.username || 'مؤلف غير معروف'
  }

  // Helper function to get category name
  const getCategoryName = (category: Category | null): string => {
    if (!category) return 'غير مصنف' // Uncategorized in Arabic
    return category.name || category.slug || 'غير مصنف'
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{t("nav.blog", "المدونة")}</h1>
        <p className="text-xl text-gray-600">مقالات وأخبار من عالم الكتب والثقافة</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="relative max-w-md mx-auto">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="ابحث في المقالات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10"
          />
        </div>
      </div>

      {/* Results Info */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-600">
          عرض {(currentPage - 1) * postsPerPage + 1}-{Math.min(currentPage * postsPerPage, total)} من {total}{" "}
          مقال
        </p>
      </div>

      {/* Blog Posts Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#c7184e]"></div>
        </div>
      ) : blogPosts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl text-gray-600 mb-4">لم يتم العثور على مقالات</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
          {blogPosts.map((post) => (
            <Card
              key={post.id}
              className="group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden"
            >
              <CardHeader className="p-0">
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={post.featured_image || "/placeholder.svg?height=200&width=300"}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <Badge className="absolute top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500">
                    {getCategoryName(post.category)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{getAuthorName(post.author)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(post.publish_date || post.created_at).toLocaleDateString('ar-MA')}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {post.title}
                </h3>
                <p className="text-gray-600 line-clamp-3 mb-4">{post.excerpt}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{post.read_time || 5} دقائق قراءة</span>
                  <span>{post.views} مشاهدة</span>
                </div>
              </CardContent>
              <CardFooter className="p-6 pt-0">
                <Link href={`/blog/${post.slug}`} className="w-full">
                  <Button variant="ghost" className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50 group">
                    {t("buttons.readMore", "اقرأ المزيد")}
                    <ArrowRight className="w-4 h-4 mr-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {lastPage > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            السابق
          </Button>

          {Array.from({ length: Math.min(5, lastPage) }, (_, i) => {
            const pageNum = currentPage <= 3 ? i + 1 : currentPage - 2 + i
            if (pageNum > lastPage) return null

            return (
              <Button
                key={pageNum}
                variant={currentPage === pageNum ? "default" : "outline"}
                onClick={() => handlePageChange(pageNum)}
                className="w-10"
              >
                {pageNum}
              </Button>
            )
          })}

          <Button
            variant="outline"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === lastPage}
          >
            التالي
          </Button>
        </div>
      )}
    </div>
  )
}