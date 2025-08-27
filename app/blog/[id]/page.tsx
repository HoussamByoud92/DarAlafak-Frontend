"use client"
import { useState, useEffect } from "react"
import { ArrowLeft, Calendar, User, Eye, Clock, Facebook, Twitter, LinkIcon, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { blogApi, contactApi } from "@/lib/api"
import { toast } from "sonner"

// Define interfaces for the data structure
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
  description?: string
  created_at: string
  updated_at: string
}

interface BlogPost {
  id: number
  title: string
  slug: string
  content: string
  excerpt?: string
  author: Author | null
  category: Category | null
  featured_image?: string
  is_published: boolean
  is_featured: boolean
  published_at: string
  views_count: number
  created_at: string
  updated_at: string
  // Add any additional fields that might come from your API
  tags?: string[]
  read_time?: number
}

interface RelatedPost {
  id: number
  title: string
  slug: string
  featured_image?: string
  published_at: string
  excerpt?: string
}

export default function BlogPostPage() {
  const params = useParams()
  const postSlug = params.id as string // This is actually a slug from your URL

  const [post, setPost] = useState<BlogPost | null>(null)
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState("")
  const [subscribing, setSubscribing] = useState(false)

  useEffect(() => {
    if (postSlug) {
      fetchPost()
    }
  }, [postSlug])

  const fetchPost = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log('Fetching post with slug:', postSlug)
      
      // Fetch the main blog post using slug
      const response = await blogApi.getPost(postSlug) // This will call /blog/{slug}
      console.log('Full API Response:', response)
      console.log('Response data:', response.data)
      
      // Handle Laravel Resource response structure
      const postData = response.data.data || response.data
      console.log('Post Data:', postData)
      
      if (postData) {
        setPost(postData)

        // Fetch recent posts as related posts for now
        try {
          const recentResponse = await blogApi.getRecentPosts(4) // Get 4 to filter out current
          console.log('Recent posts response:', recentResponse)
          const recentData = recentResponse.data.data || recentResponse.data || []
          const filteredPosts = recentData
            .filter((p: any) => p.id !== postData.id)
            .slice(0, 3)
          setRelatedPosts(filteredPosts)
        } catch (relatedError) {
          console.error("Error fetching recent posts:", relatedError)
          // Don't show error for related posts, just continue without them
        }
      } else {
        setError("البيانات غير متاحة")
      }
    } catch (error) {
      console.error("Error fetching blog post:", error)
      setError("فشل في تحميل المقال")
      toast.error("فشل في تحميل المقال")
    } finally {
      setLoading(false)
    }
  }

  const handleNewsletterSubscribe = async () => {
  if (!email) {
    toast.error("يرجى إدخال البريد الإلكتروني")
    return
  }

  try {
    setSubscribing(true)
    
    // Send email and name (if available)
    await contactApi.subscribeNewsletter({
      email: email,
    })
    
    toast.success("تم الاشتراك بنجاح!")
    setEmail("")
  } catch (error: any) {
    console.error("Error subscribing to newsletter:", error)
    
    if (error.response?.data?.errors?.email) {
      toast.error(error.response.data.errors.email[0])
    } else {
      toast.error("فشل في الاشتراك. يرجى المحاولة مرة أخرى.")
    }
  } finally {
    setSubscribing(false)
  }
}

  // Helper functions
  const getAuthorName = (author: Author | null): string => {
    if (!author) return 'مؤلف غير معروف'
    
    if (author.first_name && author.last_name) {
      return `${author.first_name} ${author.last_name}`
    }
    if (author.first_name) {
      return author.first_name
    }
    return author.username || 'مؤلف غير معروف'
  }

  const getCategoryName = (category: Category | null): string => {
    if (!category) return 'غير مصنف'
    return category.name || 'غير مصنف'
  }

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('ar-MA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const calculateReadTime = (content: string): string => {
    const wordsPerMinute = 200 // Average reading speed in Arabic
    const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).length
    const readTime = Math.ceil(wordCount / wordsPerMinute)
    return `${readTime} دقيقة قراءة`
  }

  const handleShare = (platform: string) => {
    const url = window.location.href
    const title = post?.title || ''

    switch (platform) {
      case "facebook":
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank")
        break
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
          "_blank",
        )
        break
      case "copy":
        navigator.clipboard.writeText(url)
        toast.success("تم نسخ الرابط!")
        break
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#c7184e] mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل المقال...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">المقال غير موجود</h1>
          <p className="text-gray-600 mb-6">{error || "لم يتم العثور على المقال المطلوب"}</p>
          <Link href="/blog">
            <Button className="bg-[#c7184e] hover:bg-[#a01440]">
              العودة إلى المدونة
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-[#c7184e]">
              الرئيسية
            </Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-[#c7184e]">
              المدونة
            </Link>
            <span>/</span>
            <span className="text-gray-900 truncate">{post.title}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <article className="bg-white rounded-lg shadow-sm overflow-hidden">
              {/* Featured Image */}
              {post.featured_image && (
                <div className="relative h-64 md:h-80">
                  <Image 
                    src={post.featured_image} 
                    alt={post.title} 
                    fill 
                    className="object-cover"
                    priority
                  />
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gradient-to-r from-[#c7184e] to-purple-500 text-white">
                      {getCategoryName(post.category)}
                    </Badge>
                  </div>
                </div>
              )}

              {/* Article Header */}
              <div className="p-6 md:p-8">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  {post.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-6">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{getAuthorName(post.author)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(post.published_at)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{post.read_time ? `${post.read_time} دقيقة قراءة` : calculateReadTime(post.content)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    <span>{post.views_count} مشاهدة</span>
                  </div>
                </div>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {post.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Share Buttons */}
                <div className="flex items-center gap-2 mb-8 pb-6 border-b">
                  <span className="text-sm font-medium text-gray-700 ml-2">مشاركة:</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleShare("facebook")}
                    className="text-blue-600 hover:bg-blue-50"
                  >
                    <Facebook className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleShare("twitter")}
                    className="text-blue-400 hover:bg-blue-50"
                  >
                    <Twitter className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleShare("copy")}
                    className="text-gray-600 hover:bg-gray-50"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </Button>
                </div>

                {/* Article Content */}
                <div
                  className="prose prose-lg max-w-none text-gray-800 leading-relaxed prose-headings:text-gray-900 prose-a:text-[#c7184e] prose-a:no-underline hover:prose-a:underline"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />
              </div>
            </article>

            {/* Back to Blog Button */}
            <div className="mt-8">
              <Link href="/blog">
                <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                  <ArrowLeft className="w-4 h-4" />
                  العودة إلى المدونة
                </Button>
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Author Card */}
            {post.author && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">عن الكاتب</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 relative">
                      <Image
                        src="/placeholder.svg?height=64&width=64"
                        alt={getAuthorName(post.author)}
                        fill
                        className="object-cover rounded-full"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{getAuthorName(post.author)}</h3>
                      <p className="text-sm text-gray-600">
                        {post.author.is_staff ? 'محرر' : 'كاتب'} في المنصة
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">مقالات ذات صلة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {relatedPosts.map((relatedPost) => (
                      <Link key={relatedPost.id} href={`/blog/${relatedPost.slug}`}>
                        <div className="flex gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="w-16 h-12 relative flex-shrink-0">
                            <Image
                              src={relatedPost.featured_image || "/placeholder.svg?height=48&width=64"}
                              alt={relatedPost.title}
                              fill
                              className="object-cover rounded"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
                              {relatedPost.title}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {formatDate(relatedPost.published_at)}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Newsletter Signup */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">اشترك في النشرة الإخبارية</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  احصل على أحدث المقالات والأخبار مباشرة في بريدك الإلكتروني
                </p>
                <div className="space-y-3">
                  <Input 
                    type="email" 
                    placeholder="بريدك الإلكتروني" 
                    className="text-right"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button 
                    className="w-full bg-gradient-to-r from-[#c7184e] to-purple-600 hover:from-[#a01440] hover:to-purple-700"
                    onClick={handleNewsletterSubscribe}
                    disabled={subscribing}
                  >
                    {subscribing ? 'جاري الاشتراك...' : 'اشتراك'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}