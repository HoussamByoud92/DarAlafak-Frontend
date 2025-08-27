"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, Package } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { physicalFormatsApi } from "@/lib/api"
import { toast } from "sonner"

interface PhysicalFormat {
  id: number
  name: string
  slug: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface PhysicalFormatFormData {
  name: string
  description: string
}

export default function AdminPhysicalFormatsPage() {
  const [formats, setFormats] = useState<PhysicalFormat[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingFormat, setEditingFormat] = useState<PhysicalFormat | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newFormat, setNewFormat] = useState<PhysicalFormatFormData>({
    name: "",
    description: "",
  })

  useEffect(() => {
    fetchFormats()
  }, [])

  const fetchFormats = async () => {
    try {
      setLoading(true)
      const response = await physicalFormatsApi.getPhysicalFormats()
      setFormats(response.data.data)
    } catch (error) {
      console.error('Error fetching formats:', error)
      toast.error('فشل في تحميل التنسيقات المادية')
    } finally {
      setLoading(false)
    }
  }

  const filteredFormats = formats.filter(
    (format) =>
      format.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      format.description?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddFormat = async () => {
    if (!newFormat.name.trim()) {
      toast.error('اسم التنسيق مطلوب')
      return
    }

    try {
      setSubmitting(true)
      await physicalFormatsApi.createPhysicalFormat(newFormat)
      toast.success('تم إضافة التنسيق بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchFormats()
    } catch (error: any) {
      console.error('Error adding format:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة التنسيق')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditFormat = async () => {
    if (!editingFormat || !newFormat.name.trim()) {
      toast.error('اسم التنسيق مطلوب')
      return
    }

    try {
      setSubmitting(true)
      await physicalFormatsApi.updatePhysicalFormat(editingFormat.id, newFormat)
      toast.success('تم تحديث التنسيق بنجاح')
      setEditingFormat(null)
      resetForm()
      fetchFormats()
    } catch (error: any) {
      console.error('Error updating format:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث التنسيق')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteFormat = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا التنسيق؟")) return

    try {
      await physicalFormatsApi.deletePhysicalFormat(id)
      toast.success('تم حذف التنسيق بنجاح')
      fetchFormats()
    } catch (error: any) {
      console.error('Error deleting format:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف التنسيق')
    }
  }

  const resetForm = () => {
    setNewFormat({
      name: "",
      description: "",
    })
  }

  const openEditDialog = (format: PhysicalFormat) => {
    setEditingFormat(format)
    setNewFormat({
      name: format.name,
      description: format.description || "",
    })
  }

  const closeEditDialog = () => {
    setEditingFormat(null)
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
          <h1 className="text-3xl font-bold text-gray-900">إدارة التنسيقات المادية</h1>
          <p className="text-gray-600">إدارة أنواع وتنسيقات الكتب المادية</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة تنسيق جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>إضافة تنسيق جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم التنسيق *</Label>
                <Input
                  value={newFormat.name}
                  onChange={(e) => setNewFormat({ ...newFormat, name: e.target.value })}
                  placeholder="أدخل اسم التنسيق"
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newFormat.description}
                  onChange={(e) => setNewFormat({ ...newFormat, description: e.target.value })}
                  placeholder="وصف مختصر للتنسيق"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button 
                onClick={handleAddFormat} 
                className="bg-gradient-to-r from-[#c7184e] to-[#a01440]"
                disabled={submitting}
              >
                {submitting ? 'جاري الإضافة...' : 'إضافة التنسيق'}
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
                <p className="text-sm font-medium text-gray-600">إجمالي التنسيقات</p>
                <p className="text-3xl font-bold text-gray-900">{formats.length}</p>
              </div>
              <Package className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">التنسيقات النشطة</p>
                <p className="text-3xl font-bold text-green-600">{formats.filter(f => f.is_active).length}</p>
              </div>
              <Package className="w-8 h-8 text-green-600" />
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
              placeholder="البحث في التنسيقات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Formats List */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة التنسيقات المادية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {filteredFormats.map((format) => (
              <div key={format.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#c7184e] to-purple-600 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{format.name}</h3>
                    <p className="text-sm text-gray-600">{format.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      تاريخ الإضافة: {new Date(format.created_at).toLocaleDateString("ar-MA")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={format.is_active ? "default" : "secondary"}>
                    {format.is_active ? "نشط" : "غير نشط"}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(format)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteFormat(format.id)}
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
      <Dialog open={!!editingFormat} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>تعديل التنسيق</DialogTitle>
          </DialogHeader>
          {editingFormat && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم التنسيق *</Label>
                <Input
                  value={newFormat.name}
                  onChange={(e) => setNewFormat({ ...newFormat, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newFormat.description}
                  onChange={(e) => setNewFormat({ ...newFormat, description: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={closeEditDialog}>
              إلغاء
            </Button>
            <Button 
              onClick={handleEditFormat} 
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
