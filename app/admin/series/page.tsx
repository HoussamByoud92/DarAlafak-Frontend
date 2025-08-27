"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, Layers, BookOpen, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { seriesApi } from "@/lib/api"
import { toast } from "sonner"

interface Serie {
  id: number
  name: string
  slug: string
  photo?: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface SerieFormData {
  name: string
  photo: File | null
  description: string
}

export default function AdminSeriesPage() {
  const [series, setSeries] = useState<Serie[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingSerie, setEditingSerie] = useState<Serie | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newSerie, setNewSerie] = useState<SerieFormData>({
    name: "",
    photo: null,
    description: "",
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchSeries()
  }, [])

  const fetchSeries = async () => {
    try {
      setLoading(true)
      const response = await seriesApi.getSeries()
      setSeries(response.data.data)
    } catch (error) {
      console.error('Error fetching series:', error)
      toast.error('فشل في تحميل السلاسل')
    } finally {
      setLoading(false)
    }
  }

  const filteredSeries = series.filter(
    (serie) =>
      serie.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      serie.description?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImagePreview(URL.createObjectURL(file))
      setNewSerie({ ...newSerie, photo: file })
    }
  }

  const handleAddSerie = async () => {
    if (!newSerie.name.trim()) {
      toast.error('اسم السلسلة مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newSerie.name)
      formData.append('description', newSerie.description)
      if (newSerie.photo) {
        formData.append('photo', newSerie.photo)
      }

      await seriesApi.createSerie(formData)
      toast.success('تم إضافة السلسلة بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchSeries()
    } catch (error: any) {
      console.error('Error adding serie:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة السلسلة')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditSerie = async () => {
    if (!editingSerie || !newSerie.name.trim()) {
      toast.error('اسم السلسلة مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newSerie.name)
      formData.append('description', newSerie.description)
      if (newSerie.photo) {
        formData.append('photo', newSerie.photo)
      }

      await seriesApi.updateSerie(editingSerie.id, formData)
      toast.success('تم تحديث السلسلة بنجاح')
      setEditingSerie(null)
      resetForm()
      fetchSeries()
    } catch (error: any) {
      console.error('Error updating serie:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث السلسلة')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteSerie = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه السلسلة؟")) return

    try {
      await seriesApi.deleteSerie(id)
      toast.success('تم حذف السلسلة بنجاح')
      fetchSeries()
    } catch (error: any) {
      console.error('Error deleting serie:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف السلسلة')
    }
  }

  const resetForm = () => {
    setNewSerie({
      name: "",
      photo: null,
      description: "",
    })
    setImagePreview(null)
  }

  const openEditDialog = (serie: Serie) => {
    setEditingSerie(serie)
    setNewSerie({
      name: serie.name,
      photo: null,
      description: serie.description || "",
    })
    setImagePreview(serie.photo || null)
  }

  const closeEditDialog = () => {
    setEditingSerie(null)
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
          <h1 className="text-3xl font-bold text-gray-900">إدارة السلاسل</h1>
          <p className="text-gray-600">إدارة سلاسل الكتب والمجموعات</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة سلسلة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة سلسلة جديدة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم السلسلة *</Label>
                <Input
                  value={newSerie.name}
                  onChange={(e) => setNewSerie({ ...newSerie, name: e.target.value })}
                  placeholder="أدخل اسم السلسلة"
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newSerie.description}
                  onChange={(e) => setNewSerie({ ...newSerie, description: e.target.value })}
                  placeholder="وصف مختصر للسلسلة"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>صورة السلسلة</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input type="file" accept="image/*" onChange={handleImageUpload} className="cursor-pointer" />
                  </div>
                  {imagePreview && (
                    <div className="relative w-24 h-16 border rounded overflow-hidden">
                      <Image src={imagePreview || "/placeholder.svg"} alt="Preview" fill className="object-cover" />
                      <button
                        onClick={() => {
                          setImagePreview(null)
                          setNewSerie({ ...newSerie, photo: null })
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
                onClick={handleAddSerie} 
                className="bg-gradient-to-r from-[#c7184e] to-[#a01440]"
                disabled={submitting}
              >
                {submitting ? 'جاري الإضافة...' : 'إضافة السلسلة'}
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
                <p className="text-sm font-medium text-gray-600">إجمالي السلاسل</p>
                <p className="text-3xl font-bold text-gray-900">{series.length}</p>
              </div>
              <Layers className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">السلاسل النشطة</p>
                <p className="text-3xl font-bold text-green-600">{series.filter(s => s.is_active).length}</p>
              </div>
              <Layers className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">متوسط الكتب لكل سلسلة</p>
                <p className="text-3xl font-bold text-[#c7184e]">8</p>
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
              placeholder="البحث في السلاسل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Series Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSeries.map((serie) => (
          <Card key={serie.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{serie.name}</CardTitle>
                <Badge variant={serie.is_active ? "default" : "secondary"}>
                  {serie.is_active ? "نشط" : "غير نشط"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {serie.photo && (
                <div className="relative w-full h-32 rounded overflow-hidden">
                  <Image src={serie.photo || "/placeholder.svg"} alt={serie.name} fill className="object-cover" />
                </div>
              )}
              <p className="text-gray-600 text-sm">{serie.description}</p>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <BookOpen className="w-4 h-4" />
                <span>عدد الكتب: غير محدد</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => openEditDialog(serie)}
                >
                  <Edit className="w-4 h-4 ml-1" />
                  تعديل
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteSerie(serie.id)}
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
      <Dialog open={!!editingSerie} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل السلسلة</DialogTitle>
          </DialogHeader>
          {editingSerie && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم السلسلة *</Label>
                <Input
                  value={newSerie.name}
                  onChange={(e) => setNewSerie({ ...newSerie, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newSerie.description}
                  onChange={(e) => setNewSerie({ ...newSerie, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label>صورة السلسلة</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input type="file" accept="image/*" onChange={handleImageUpload} className="cursor-pointer" />
                  </div>
                  {imagePreview && (
                    <div className="relative w-24 h-16 border rounded overflow-hidden">
                      <Image src={imagePreview || "/placeholder.svg"} alt="Preview" fill className="object-cover" />
                      <button
                        onClick={() => {
                          setImagePreview(null)
                          setNewSerie({ ...newSerie, photo: null })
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
              onClick={handleEditSerie} 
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
