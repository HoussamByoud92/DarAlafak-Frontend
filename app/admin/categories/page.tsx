"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, Tag, BookOpen, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { categoriesApi } from "@/lib/api"
import { toast } from "sonner"

interface Category {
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

interface CategoryFormData {
  name: string
  logo: File | null
  description: string
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newCategory, setNewCategory] = useState<CategoryFormData>({
    name: "",
    logo: null,
    description: "",
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await categoriesApi.getCategories()
      setCategories(response.data.data)
    } catch (error) {
      console.error('Error fetching categories:', error)
      toast.error('فشل في تحميل الفئات')
    } finally {
      setLoading(false)
    }
  }

  const filteredCategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setImagePreview(result)
        if (editingCategory) {
          setNewCategory({ ...newCategory, logo: file })
        } else {
          setNewCategory({ ...newCategory, logo: file })
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      toast.error('اسم الفئة مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newCategory.name)
      formData.append('description', newCategory.description)
      if (newCategory.logo) {
        formData.append('logo', newCategory.logo)
      }

      await categoriesApi.createCategory(formData)
      toast.success('تم إضافة الفئة بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchCategories()
    } catch (error: any) {
      console.error('Error adding category:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة الفئة')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditCategory = async () => {
    if (!editingCategory || !newCategory.name.trim()) {
      toast.error('اسم الفئة مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newCategory.name)
      formData.append('description', newCategory.description)
      if (newCategory.logo) {
        formData.append('logo', newCategory.logo)
      }

      await categoriesApi.updateCategory(editingCategory.id, formData)
      toast.success('تم تحديث الفئة بنجاح')
      setEditingCategory(null)
      resetForm()
      fetchCategories()
    } catch (error: any) {
      console.error('Error updating category:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث الفئة')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteCategory = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الفئة؟")) return

    try {
      await categoriesApi.deleteCategory(id)
      toast.success('تم حذف الفئة بنجاح')
      fetchCategories()
    } catch (error: any) {
      console.error('Error deleting category:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف الفئة')
    }
  }

  const resetForm = () => {
    setNewCategory({
      name: "",
      logo: null,
      description: "",
    })
    setImagePreview(null)
  }

  const openEditDialog = (category: Category) => {
    setEditingCategory(category)
    setNewCategory({
      name: category.name,
      logo: null,
      description: category.description || "",
    })
    setImagePreview(category.logo || null)
  }

  const closeEditDialog = () => {
    setEditingCategory(null)
    resetForm()
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الفئات</h1>
          <p className="text-gray-600">تنظيم وإدارة فئات الكتب</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة فئة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة فئة جديدة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الفئة *</Label>
                <Input
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  placeholder="أدخل اسم الفئة"
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  placeholder="وصف مختصر للفئة"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>شعار الفئة</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input type="file" accept="image/*" onChange={handleImageUpload} className="cursor-pointer" />
                  </div>
                  {imagePreview && (
                    <div className="relative w-16 h-16 border rounded overflow-hidden">
                      <Image src={imagePreview || "/placeholder.svg"} alt="Preview" fill className="object-cover" />
                      <button
                        onClick={() => {
                          setImagePreview(null)
                          setNewCategory({ ...newCategory, logo: null })
                        }}
                        className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        <X className="w-2 h-2" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button 
                onClick={handleAddCategory} 
                className="bg-gradient-to-r from-[#c7184e] to-[#a01440]"
                disabled={submitting}
              >
                {submitting ? 'جاري الإضافة...' : 'إضافة الفئة'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي الفئات</p>
                <p className="text-3xl font-bold text-gray-900">{categories.length}</p>
              </div>
              <Tag className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">الفئات النشطة</p>
                <p className="text-3xl font-bold text-green-600">{categories.filter(c => c.is_active).length}</p>
              </div>
              <Tag className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">متوسط الكتب لكل فئة</p>
                <p className="text-3xl font-bold text-[#c7184e]">45</p>
              </div>
              <BookOpen className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="البحث في الفئات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map((category) => (
          <Card key={category.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {category.logo && (
                    <div className="w-8 h-8 relative">
                      <Image
                        src={category.logo || "/placeholder.svg"}
                        alt={category.name}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                  )}
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                </div>
                <Badge variant={category.is_active ? "default" : "secondary"}>
                  {category.is_active ? "نشط" : "غير نشط"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 text-sm">{category.description}</p>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <BookOpen className="w-4 h-4" />
                <span>عدد الكتب: غير محدد</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => openEditDialog(category)}
                >
                  <Edit className="w-4 h-4 ml-1" />
                  تعديل
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteCategory(category.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingCategory} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل الفئة</DialogTitle>
          </DialogHeader>
          {editingCategory && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الفئة *</Label>
                <Input
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>شعار الفئة</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input type="file" accept="image/*" onChange={handleImageUpload} className="cursor-pointer" />
                  </div>
                  {imagePreview && (
                    <div className="relative w-16 h-16 border rounded overflow-hidden">
                      <Image src={imagePreview || "/placeholder.svg"} alt="Preview" fill className="object-cover" />
                      <button
                        onClick={() => {
                          setImagePreview(null)
                          setNewCategory({ ...newCategory, logo: null })
                        }}
                        className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        <X className="w-2 h-2" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={closeEditDialog}>
              إلغاء
            </Button>
            <Button 
              onClick={handleEditCategory} 
              className="bg-gradient-to-r from-[#c7184e] to-[#a01440]"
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
