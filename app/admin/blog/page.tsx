"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Plus, Search, Edit, Trash2, X, Eye } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { blogApi } from "@/lib/api"
import { toast } from "sonner"

interface BlogPost {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  author: string
  author_id: number
  category: string
  category_id: number
  status: "published" | "draft"
  featured_image: string
  publish_date: string
  views: number
  tags: string[]
  created_at: string
  updated_at: string
  is_featured: boolean
}

interface BlogPostFormData {
  title: string
  excerpt: string
  content: string
  category_id: string
  status: "published" | "draft"
  featured_image: File | null
  publish_date: string
  tags: string[]
  is_featured: boolean
}

interface Category {
  id: number
  name: string
  slug: string
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newPost, setNewPost] = useState<BlogPostFormData>({
    title: "",
    excerpt: "",
    content: "",
    category_id: "",
    status: "draft",
    featured_image: null,
    publish_date: "",
    tags: [],
    is_featured: false,
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [tagInput, setTagInput] = useState("")

  useEffect(() => {
    fetchPosts()
    fetchCategories()
  }, [])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const response = await blogApi.getPosts({ status: 'all' })
      
      // Handle different response structures
      const postsData = response.data?.data || response.data || []
      
      const postsWithTags = postsData.map((post: any) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        content: post.content,
        author: post.author_full ? 
          (post.author_full.first_name && post.author_full.last_name 
            ? `${post.author_full.first_name} ${post.author_full.last_name}`.trim()
            : post.author_full.username || post.author_full.email || 'Unknown Author'
          ) : (post.author || 'Unknown Author'),
        author_id: post.author_id,
        category: post.category_full?.name || post.category || 'Uncategorized',
        category_id: post.category_id,
        status: post.is_published ? "published" : "draft",
        featured_image: post.featured_image,
        publish_date: post.published_at || post.publish_date || post.created_at,
        views: post.views_count || post.views || 0,
        tags: Array.isArray(post.tags) ? post.tags : [],
        created_at: post.created_at,
        updated_at: post.updated_at,
        is_featured: post.is_featured || false
      }))
      setPosts(postsWithTags)
    } catch (error) {
      console.error('Error fetching posts:', error)
      toast.error('فشل في تحميل المقالات')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      // You'll need to create a categories API endpoint or use your existing one
      // For now, we'll use a mock or you can fetch from your API
      const mockCategories: Category[] = [
        { id: 1, name: "تكنولوجيا", slug: "technology" },
        { id: 2, name: "تعليم", slug: "education" },
        { id: 3, name: "ثقافة", slug: "culture" },
        { id: 4, name: "مقارنات", slug: "comparisons" },
        { id: 5, name: "أخبار", slug: "news" },
      ]
      setCategories(mockCategories)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImagePreview(URL.createObjectURL(file))
      setNewPost({ ...newPost, featured_image: file })
    }
  }

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault()
      const currentTags = newPost.tags
      if (!currentTags.includes(tagInput.trim())) {
        setNewPost({ ...newPost, tags: [...currentTags, tagInput.trim()] })
      }
      setTagInput("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setNewPost({ ...newPost, tags: newPost.tags.filter((tag) => tag !== tagToRemove) })
  }

  const handleAddPost = async () => {
    if (!newPost.title || !newPost.content || !newPost.category_id) {
      toast.error('العنوان والمحتوى والفئة مطلوبة')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('title', newPost.title)
      formData.append('excerpt', newPost.excerpt)
      formData.append('content', newPost.content)
      formData.append('category_id', newPost.category_id)
      formData.append('status', newPost.status)
      formData.append('is_featured', newPost.is_featured ? '1' : '0')
      formData.append('tags', JSON.stringify(newPost.tags))
      
      if (newPost.publish_date) {
        formData.append('publish_date', newPost.publish_date)
      }
      
      if (newPost.featured_image) {
        formData.append('featured_image', newPost.featured_image)
      }

      await blogApi.createPost(formData)
      toast.success('تم إضافة المقال بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchPosts()
    } catch (error: any) {
      console.error('Error adding post:', error)
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'حدث خطأ أثناء إضافة المقال'
      toast.error(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditPost = async () => {
    if (!editingPost) return

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('title', newPost.title)
      formData.append('excerpt', newPost.excerpt)
      formData.append('content', newPost.content)
      formData.append('category_id', newPost.category_id)
      formData.append('status', newPost.status)
      formData.append('is_featured', newPost.is_featured ? '1' : '0')
      formData.append('tags', JSON.stringify(newPost.tags))
      
      if (newPost.publish_date) {
        formData.append('publish_date', newPost.publish_date)
      }
      
      if (newPost.featured_image) {
        formData.append('featured_image', newPost.featured_image)
      }

      await blogApi.updatePost(editingPost.id, formData)
      toast.success('تم تحديث المقال بنجاح')
      setEditingPost(null)
      resetForm()
      fetchPosts()
    } catch (error: any) {
      console.error('Error updating post:', error)
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'حدث خطأ أثناء تحديث المقال'
      toast.error(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeletePost = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا المقال؟")) return

    try {
      await blogApi.deletePost(id)
      toast.success('تم حذف المقال بنجاح')
      fetchPosts()
    } catch (error: any) {
      console.error('Error deleting post:', error)
      const errorMessage = error.response?.data?.message || error.response?.data?.error || 'فشل في حذف المقال'
      toast.error(errorMessage)
    }
  }

  const resetForm = () => {
    setNewPost({
      title: "",
      excerpt: "",
      content: "",
      category_id: "",
      status: "draft",
      featured_image: null,
      publish_date: "",
      tags: [],
      is_featured: false,
    })
    setImagePreview(null)
    setTagInput("")
  }

  const openEditDialog = (post: BlogPost) => {
    setEditingPost(post)
    setNewPost({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      category_id: post.category_id.toString(),
      status: post.status,
      featured_image: null,
      publish_date: post.publish_date.split('T')[0], // Format date for input
      tags: Array.isArray(post.tags) ? post.tags : [],
      is_featured: post.is_featured,
    })
    setImagePreview(post.featured_image)
  }

  const closeEditDialog = () => {
    setEditingPost(null)
    resetForm()
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">إدارة المدونة</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-purple-600 hover:from-[#a01440] hover:to-purple-700">
              <Plus className="w-4 h-4 ml-2" />
              إضافة مقال جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>إضافة مقال جديد</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">عنوان المقال</Label>
                  <Input
                    id="title"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    placeholder="أدخل عنوان المقال"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category_id">الفئة</Label>
                  <Select
                    value={newPost.category_id}
                    onValueChange={(value) => setNewPost({ ...newPost, category_id: value })}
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">المقدمة</Label>
                <Textarea
                  id="excerpt"
                  value={newPost.excerpt}
                  onChange={(e) => setNewPost({ ...newPost, excerpt: e.target.value })}
                  placeholder="أدخل مقدمة المقال"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">محتوى المقال</Label>
                <Textarea
                  id="content"
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  placeholder="أدخل محتوى المقال الكامل"
                  rows={8}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="publishDate">تاريخ النشر</Label>
                  <Input
                    id="publishDate"
                    type="date"
                    value={newPost.publish_date}
                    onChange={(e) => setNewPost({ ...newPost, publish_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">الحالة</Label>
                  <Select
                    value={newPost.status}
                    onValueChange={(value: "published" | "draft") =>
                      setNewPost({ ...newPost, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">مسودة</SelectItem>
                      <SelectItem value="published">منشور</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="is_featured">مميز</Label>
                  <Select
                    value={newPost.is_featured ? "true" : "false"}
                    onValueChange={(value) => setNewPost({ ...newPost, is_featured: value === "true" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">عادي</SelectItem>
                      <SelectItem value="true">مميز</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">الكلمات المفتاحية</Label>
                <Input
                  id="tags"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="أدخل كلمة مفتاحية واضغط Enter"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {newPost.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <button onClick={() => removeTag(tag)} className="ml-1 hover:text-red-600">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="featuredImage">الصورة المميزة</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input
                      id="featuredImage"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="cursor-pointer"
                    />
                  </div>
                  {imagePreview && (
                    <div className="relative w-32 h-20 border rounded-lg overflow-hidden">
                      <Image src={imagePreview || "/placeholder.svg"} alt="Preview" fill className="object-cover" />
                      <button
                        onClick={() => {
                          setImagePreview(null)
                          setNewPost({ ...newPost, featured_image: null })
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500">اختر صورة بنسبة 3:2 للحصول على أفضل النتائج</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button 
                onClick={handleAddPost} 
                className="bg-gradient-to-r from-[#c7184e] to-purple-600"
                disabled={submitting}
              >
                {submitting ? 'جاري الإضافة...' : 'إضافة المقال'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>قائمة المقالات</CardTitle>
            <div className="relative w-64">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="البحث في المقالات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {filteredPosts.map((post) => {
              const postTags = Array.isArray(post.tags) ? post.tags : [];
              
              return (
                <div key={post.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50">
                  <div className="w-20 h-12 relative flex-shrink-0">
                    <Image
                      src={post.featured_image || "/placeholder.svg?height=48&width=80"}
                      alt={post.title}
                      fill
                      className="object-cover rounded"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{post.title}</h3>
                    <p className="text-sm text-gray-600 truncate">{post.excerpt}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">{post.category}</Badge>
                      <Badge
                        variant={post.status === "published" ? "default" : "secondary"}
                      >
                        {post.status === "published" ? "منشور" : "مسودة"}
                      </Badge>
                      {post.is_featured && (
                        <Badge variant="default" className="bg-yellow-500">
                          مميز
                        </Badge>
                      )}
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {post.views}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">{post.author}</p>
                    <p className="text-sm text-gray-500">{new Date(post.created_at).toLocaleDateString('ar-MA')}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {postTags.slice(0, 2).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {postTags.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{postTags.length - 2}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEditDialog(post)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeletePost(post.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingPost} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تعديل المقال</DialogTitle>
          </DialogHeader>
          {editingPost && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">عنوان المقال</Label>
                  <Input
                    id="edit-title"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-category_id">الفئة</Label>
                  <Select
                    value={newPost.category_id}
                    onValueChange={(value) => setNewPost({ ...newPost, category_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-excerpt">المقدمة</Label>
                <Textarea
                  id="edit-excerpt"
                  value={newPost.excerpt}
                  onChange={(e) => setNewPost({ ...newPost, excerpt: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-content">محتوى المقال</Label>
                <Textarea
                  id="edit-content"
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  rows={8}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-publishDate">تاريخ النشر</Label>
                  <Input
                    id="edit-publishDate"
                    type="date"
                    value={newPost.publish_date}
                    onChange={(e) => setNewPost({ ...newPost, publish_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status">الحالة</Label>
                  <Select
                    value={newPost.status}
                    onValueChange={(value: "published" | "draft") =>
                      setNewPost({ ...newPost, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">مسودة</SelectItem>
                      <SelectItem value="published">منشور</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-is_featured">مميز</Label>
                  <Select
                    value={newPost.is_featured ? "true" : "false"}
                    onValueChange={(value) => setNewPost({ ...newPost, is_featured: value === "true" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">عادي</SelectItem>
                      <SelectItem value="true">مميز</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-tags">الكلمات المفتاحية</Label>
                <Input
                  id="edit-tags"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="أدخل كلمة مفتاحية واضغط Enter"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {newPost.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <button onClick={() => removeTag(tag)} className="ml-1 hover:text-red-600">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-featuredImage">الصورة المميزة</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input
                      id="edit-featuredImage"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="cursor-pointer"
                    />
                  </div>
                  {imagePreview && (
                    <div className="relative w-32 h-20 border rounded-lg overflow-hidden">
                      <Image src={imagePreview || "/placeholder.svg"} alt="Preview" fill className="object-cover" />
                      <button
                        onClick={() => {
                          setImagePreview(null)
                          setNewPost({ ...newPost, featured_image: null })
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={closeEditDialog}>
              إلغاء
            </Button>
            <Button 
              onClick={handleEditPost} 
              className="bg-gradient-to-r from-[#c7184e] to-purple-600"
              disabled={submitting}
            >
              {submitting ? 'جاري التحديث...' : 'حفظ التغييرات'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}