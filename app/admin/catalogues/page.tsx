"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, FileText, Download, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { cataloguesApi } from "@/lib/api"
import { toast } from "sonner"

interface Catalogue {
  id: number
  name: string
  slug: string
  file_path: string
  file_size?: number
  file_type?: string
  description?: string
  is_active: boolean
  download_count: number
  created_at: string
  updated_at: string
}

interface CatalogueFormData {
  name: string
  file: File | null
  description: string
}

export default function AdminCataloguesPage() {
  const [catalogues, setCatalogues] = useState<Catalogue[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCatalogue, setEditingCatalogue] = useState<Catalogue | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newCatalogue, setNewCatalogue] = useState<CatalogueFormData>({
    name: "",
    file: null,
    description: "",
  })
  const [filePreview, setFilePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchCatalogues()
  }, [])

  const fetchCatalogues = async () => {
    try {
      setLoading(true)
      const response = await cataloguesApi.getCatalogues()
      setCatalogues(response.data.data)
    } catch (error) {
      console.error('Error fetching catalogues:', error)
      toast.error('فشل في تحميل الكتالوجات')
    } finally {
      setLoading(false)
    }
  }

  const filteredCatalogues = catalogues.filter((catalogue) =>
    catalogue.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const fileName = file.name
      setFilePreview(fileName)
      setNewCatalogue({ ...newCatalogue, file })
    }
  }

  const handleAddCatalogue = async () => {
    if (!newCatalogue.name.trim() || !newCatalogue.file) {
      toast.error('اسم الكتالوج والملف مطلوبان')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newCatalogue.name)
      formData.append('description', newCatalogue.description)
      formData.append('file', newCatalogue.file)

      await cataloguesApi.createCatalogue(formData)
      toast.success('تم إضافة الكتالوج بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchCatalogues()
    } catch (error: any) {
      console.error('Error adding catalogue:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة الكتالوج')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditCatalogue = async () => {
    if (!editingCatalogue || !newCatalogue.name.trim()) {
      toast.error('اسم الكتالوج مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newCatalogue.name)
      formData.append('description', newCatalogue.description)
      if (newCatalogue.file) {
        formData.append('file', newCatalogue.file)
      }

      await cataloguesApi.updateCatalogue(editingCatalogue.id, formData)
      toast.success('تم تحديث الكتالوج بنجاح')
      setEditingCatalogue(null)
      resetForm()
      fetchCatalogues()
    } catch (error: any) {
      console.error('Error updating catalogue:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث الكتالوج')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteCatalogue = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الكتالوج؟")) return

    try {
      await cataloguesApi.deleteCatalogue(id)
      toast.success('تم حذف الكتالوج بنجاح')
      fetchCatalogues()
    } catch (error: any) {
      console.error('Error deleting catalogue:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف الكتالوج')
    }
  }

  const handleDownload = async (catalogue: Catalogue) => {
    try {
      const response = await cataloguesApi.downloadCatalogue(catalogue.id)
      
      // Create blob and download
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${catalogue.name}.${catalogue.file_type?.split('/')[1] || 'pdf'}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast.success('تم تحميل الكتالوج بنجاح')
    } catch (error: any) {
      console.error('Error downloading catalogue:', error)
      toast.error('فشل في تحميل الكتالوج')
    }
  }

  const resetForm = () => {
    setNewCatalogue({
      name: "",
      file: null,
      description: "",
    })
    setFilePreview(null)
  }

  const openEditDialog = (catalogue: Catalogue) => {
    setEditingCatalogue(catalogue)
    setNewCatalogue({
      name: catalogue.name,
      file: null,
      description: catalogue.description || "",
    })
    setFilePreview(catalogue.file_path?.split("/").pop() || null)
  }

  const closeEditDialog = () => {
    setEditingCatalogue(null)
    resetForm()
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'غير محدد'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الكتالوجات</h1>
          <p className="text-gray-600">إدارة كتالوجات الكتب والمنشورات</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة كتالوج جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>إضافة كتالوج جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الكتالوج *</Label>
                <Input
                  value={newCatalogue.name}
                  onChange={(e) => setNewCatalogue({ ...newCatalogue, name: e.target.value })}
                  placeholder="أدخل اسم الكتالوج"
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Input
                  value={newCatalogue.description}
                  onChange={(e) => setNewCatalogue({ ...newCatalogue, description: e.target.value })}
                  placeholder="وصف مختصر للكتالوج"
                />
              </div>
              <div className="space-y-2">
                <Label>ملف الكتالوج *</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="cursor-pointer"
                    />
                  </div>
                  {filePreview && (
                    <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded">
                      <FileText className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-700">{filePreview}</span>
                      <button
                        onClick={() => {
                          setFilePreview(null)
                          setNewCatalogue({ ...newCatalogue, file: null })
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500">الملفات المدعومة: PDF, DOC, DOCX</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button 
                onClick={handleAddCatalogue} 
                className="bg-gradient-to-r from-[#c7184e] to-[#a01440]"
                disabled={submitting}
              >
                {submitting ? 'جاري الإضافة...' : 'إضافة الكتالوج'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي الكتالوجات</p>
                <p className="text-3xl font-bold text-gray-900">{catalogues.length}</p>
              </div>
              <FileText className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">الكتالوجات النشطة</p>
                <p className="text-3xl font-bold text-green-600">{catalogues.filter(c => c.is_active).length}</p>
              </div>
              <FileText className="w-8 h-8 text-green-600" />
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
              placeholder="البحث في الكتالوجات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Catalogues List */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الكتالوجات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {filteredCatalogues.map((catalogue) => (
              <div
                key={catalogue.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-[#c7184e] to-purple-600 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{catalogue.name}</h3>
                    <p className="text-sm text-gray-600">{catalogue.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                      <span>الحجم: {formatFileSize(catalogue.file_size)}</span>
                      <span>التحميلات: {catalogue.download_count}</span>
                      <span>تاريخ الإضافة: {new Date(catalogue.created_at).toLocaleDateString("ar-MA")}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={catalogue.is_active ? "default" : "secondary"}>
                    {catalogue.is_active ? "نشط" : "غير نشط"}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(catalogue)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(catalogue)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteCatalogue(catalogue.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingCatalogue} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>تعديل الكتالوج</DialogTitle>
          </DialogHeader>
          {editingCatalogue && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الكتالوج *</Label>
                <Input
                  value={newCatalogue.name}
                  onChange={(e) => setNewCatalogue({ ...newCatalogue, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Input
                  value={newCatalogue.description}
                  onChange={(e) => setNewCatalogue({ ...newCatalogue, description: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>ملف الكتالوج</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="cursor-pointer"
                    />
                  </div>
                  {filePreview && (
                    <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded">
                      <FileText className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-700">{filePreview}</span>
                      <button
                        onClick={() => {
                          setFilePreview(null)
                          setNewCatalogue({ ...newCatalogue, file: null })
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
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
              onClick={handleEditCatalogue} 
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
