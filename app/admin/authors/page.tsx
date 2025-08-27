"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, Users, BookOpen, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { authorsApi } from "@/lib/api"
import { toast } from "sonner"

interface Author {
  id: number
  name: string
  slug: string
  photo?: string
  biography?: string
  birth_date?: string
  death_date?: string
  nationality?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface AuthorFormData {
  name: string
  photo: File | null
  biography: string
  birth_date: string
  death_date: string
  nationality: string
}

export default function AdminAuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newAuthor, setNewAuthor] = useState<AuthorFormData>({
    name: "",
    photo: null,
    biography: "",
    birth_date: "",
    death_date: "",
    nationality: "",
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchAuthors()
  }, [])

  const fetchAuthors = async () => {
    try {
      setLoading(true)
      const response = await authorsApi.getAuthors()
      setAuthors(response.data.data)
    } catch (error) {
      console.error('Error fetching authors:', error)
      toast.error('فشل في تحميل المؤلفين')
    } finally {
      setLoading(false)
    }
  }

  const filteredAuthors = authors.filter(
    (author) =>
      author.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      author.biography?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      author.nationality?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImagePreview(URL.createObjectURL(file))
      setNewAuthor({ ...newAuthor, photo: file })
    }
  }

  const handleAddAuthor = async () => {
    if (!newAuthor.name.trim()) {
      toast.error('اسم المؤلف مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newAuthor.name)
      formData.append('biography', newAuthor.biography)
      formData.append('birth_date', newAuthor.birth_date)
      formData.append('death_date', newAuthor.death_date)
      formData.append('nationality', newAuthor.nationality)
      if (newAuthor.photo) {
        formData.append('photo', newAuthor.photo)
      }

      await authorsApi.createAuthor(formData)
      toast.success('تم إضافة المؤلف بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchAuthors()
    } catch (error: any) {
      console.error('Error adding author:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة المؤلف')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditAuthor = async () => {
    if (!editingAuthor || !newAuthor.name.trim()) {
      toast.error('اسم المؤلف مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newAuthor.name)
      formData.append('biography', newAuthor.biography)
      formData.append('birth_date', newAuthor.birth_date)
      formData.append('death_date', newAuthor.death_date)
      formData.append('nationality', newAuthor.nationality)
      if (newAuthor.photo) {
        formData.append('photo', newAuthor.photo)
      }

      await authorsApi.updateAuthor(editingAuthor.id, formData)
      toast.success('تم تحديث المؤلف بنجاح')
      setEditingAuthor(null)
      resetForm()
      fetchAuthors()
    } catch (error: any) {
      console.error('Error updating author:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث المؤلف')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteAuthor = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا المؤلف؟")) return

    try {
      await authorsApi.deleteAuthor(id)
      toast.success('تم حذف المؤلف بنجاح')
      fetchAuthors()
    } catch (error: any) {
      console.error('Error deleting author:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف المؤلف')
    }
  }

  const resetForm = () => {
    setNewAuthor({
      name: "",
      photo: null,
      biography: "",
      birth_date: "",
      death_date: "",
      nationality: "",
    })
    setImagePreview(null)
  }

  const openEditDialog = (author: Author) => {
    setEditingAuthor(author)
    setNewAuthor({
      name: author.name,
      photo: null,
      biography: author.biography || "",
      birth_date: author.birth_date || "",
      death_date: author.death_date || "",
      nationality: author.nationality || "",
    })
    setImagePreview(author.photo || null)
  }

  const closeEditDialog = () => {
    setEditingAuthor(null)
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
          <h1 className="text-3xl font-bold text-gray-900">إدارة المؤلفين</h1>
          <p className="text-gray-600">إدارة المؤلفين والكتاب</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة مؤلف جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة مؤلف جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم المؤلف *</Label>
                <Input
                  value={newAuthor.name}
                  onChange={(e) => setNewAuthor({ ...newAuthor, name: e.target.value })}
                  placeholder="أدخل اسم المؤلف"
                />
              </div>
              <div className="space-y-2">
                <Label>السيرة الذاتية</Label>
                <Textarea
                  value={newAuthor.biography}
                  onChange={(e) => setNewAuthor({ ...newAuthor, biography: e.target.value })}
                  placeholder="نبذة عن المؤلف"
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>تاريخ الميلاد</Label>
                  <Input
                    type="date"
                    value={newAuthor.birth_date}
                    onChange={(e) => setNewAuthor({ ...newAuthor, birth_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>تاريخ الوفاة</Label>
                  <Input
                    type="date"
                    value={newAuthor.death_date}
                    onChange={(e) => setNewAuthor({ ...newAuthor, death_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>الجنسية</Label>
                <Input
                  value={newAuthor.nationality}
                  onChange={(e) => setNewAuthor({ ...newAuthor, nationality: e.target.value })}
                  placeholder="جنسية المؤلف"
                />
              </div>
              <div className="space-y-2">
                <Label>صورة المؤلف</Label>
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
                          setNewAuthor({ ...newAuthor, photo: null })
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
                onClick={handleAddAuthor} 
                className="bg-gradient-to-r from-[#c7184e] to-[#a01440]"
                disabled={submitting}
              >
                {submitting ? 'جاري الإضافة...' : 'إضافة المؤلف'}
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
                <p className="text-sm font-medium text-gray-600">إجمالي المؤلفين</p>
                <p className="text-3xl font-bold text-gray-900">{authors.length}</p>
              </div>
              <Users className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">المؤلفون النشطون</p>
                <p className="text-3xl font-bold text-green-600">{authors.filter(a => a.is_active).length}</p>
              </div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">متوسط الكتب لكل مؤلف</p>
                <p className="text-3xl font-bold text-[#c7184e]">3.2</p>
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
              placeholder="البحث في المؤلفين..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Authors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAuthors.map((author) => (
          <Card key={author.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {author.photo ? (
                    <div className="w-12 h-12 relative">
                      <Image
                        src={author.photo || "/placeholder.svg"}
                        alt={author.name}
                        fill
                        className="object-cover rounded-full"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <CardTitle className="text-lg">{author.name}</CardTitle>
                    {author.nationality && (
                      <p className="text-sm text-gray-500">{author.nationality}</p>
                    )}
                  </div>
                </div>
                <Badge variant={author.is_active ? "default" : "secondary"}>
                  {author.is_active ? "نشط" : "غير نشط"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 text-sm line-clamp-3">{author.biography}</p>

              {(author.birth_date || author.death_date) && (
                <div className="text-sm text-gray-500">
                  {author.birth_date && <span>الميلاد: {author.birth_date}</span>}
                  {author.birth_date && author.death_date && <span> - </span>}
                  {author.death_date && <span>الوفاة: {author.death_date}</span>}
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <BookOpen className="w-4 h-4" />
                <span>عدد الكتب: غير محدد</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => openEditDialog(author)}
                >
                  <Edit className="w-4 h-4 ml-1" />
                  تعديل
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteAuthor(author.id)}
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
      <Dialog open={!!editingAuthor} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل المؤلف</DialogTitle>
          </DialogHeader>
          {editingAuthor && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم المؤلف *</Label>
                <Input
                  value={newAuthor.name}
                  onChange={(e) => setNewAuthor({ ...newAuthor, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>السيرة الذاتية</Label>
                <Textarea
                  value={newAuthor.biography}
                  onChange={(e) => setNewAuthor({ ...newAuthor, biography: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>تاريخ الميلاد</Label>
                  <Input
                    type="date"
                    value={newAuthor.birth_date}
                    onChange={(e) => setNewAuthor({ ...newAuthor, birth_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>تاريخ الوفاة</Label>
                  <Input
                    type="date"
                    value={newAuthor.death_date}
                    onChange={(e) => setNewAuthor({ ...newAuthor, death_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>الجنسية</Label>
                <Input
                  value={newAuthor.nationality}
                  onChange={(e) => setNewAuthor({ ...newAuthor, nationality: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>صورة المؤلف</Label>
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
                          setNewAuthor({ ...newAuthor, photo: null })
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
              onClick={handleEditAuthor} 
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
