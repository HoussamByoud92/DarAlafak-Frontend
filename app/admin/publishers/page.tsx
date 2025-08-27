"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Trash2, Building, BookOpen, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { publishersApi } from "@/lib/api"
import { toast } from "sonner"

interface Publisher {
  id: number
  name: string
  slug: string
  logo?: string
  description?: string
  website?: string
  email?: string
  phone?: string
  address?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface PublisherFormData {
  name: string
  logo: File | null
  description: string
  website: string
  email: string
  phone: string
  address: string
}

export default function AdminPublishersPage() {
  const [publishers, setPublishers] = useState<Publisher[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingPublisher, setEditingPublisher] = useState<Publisher | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newPublisher, setNewPublisher] = useState<PublisherFormData>({
    name: "",
    logo: null,
    description: "",
    website: "",
    email: "",
    phone: "",
    address: "",
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchPublishers()
  }, [])

  const fetchPublishers = async () => {
    try {
      setLoading(true)
      const response = await publishersApi.getPublishers()
      setPublishers(response.data.data)
    } catch (error) {
      console.error('Error fetching publishers:', error)
      toast.error('فشل في تحميل دور النشر')
    } finally {
      setLoading(false)
    }
  }

  const filteredPublishers = publishers.filter(
    (publisher) =>
      publisher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      publisher.description?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImagePreview(URL.createObjectURL(file))
      setNewPublisher({ ...newPublisher, logo: file })
    }
  }

  const handleAddPublisher = async () => {
    if (!newPublisher.name.trim()) {
      toast.error('اسم دار النشر مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newPublisher.name)
      formData.append('description', newPublisher.description)
      formData.append('website', newPublisher.website)
      formData.append('email', newPublisher.email)
      formData.append('phone', newPublisher.phone)
      formData.append('address', newPublisher.address)
      if (newPublisher.logo) {
        formData.append('logo', newPublisher.logo)
      }

      await publishersApi.createPublisher(formData)
      toast.success('تم إضافة دار النشر بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchPublishers()
    } catch (error: any) {
      console.error('Error adding publisher:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة دار النشر')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditPublisher = async () => {
    if (!editingPublisher || !newPublisher.name.trim()) {
      toast.error('اسم دار النشر مطلوب')
      return
    }

    try {
      setSubmitting(true)
      const formData = new FormData()
      formData.append('name', newPublisher.name)
      formData.append('description', newPublisher.description)
      formData.append('website', newPublisher.website)
      formData.append('email', newPublisher.email)
      formData.append('phone', newPublisher.phone)
      formData.append('address', newPublisher.address)
      if (newPublisher.logo instanceof File) {
        formData.append('logo', newPublisher.logo)
      }

      await publishersApi.updatePublisher(editingPublisher.id, formData)
      toast.success('تم تحديث دار النشر بنجاح')
      setEditingPublisher(null)
      resetForm()
      fetchPublishers()
    } catch (error: any) {
      console.error('Error updating publisher:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث دار النشر')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeletePublisher = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف دار النشر هذه؟")) return

    try {
      await publishersApi.deletePublisher(id)
      toast.success('تم حذف دار النشر بنجاح')
      fetchPublishers()
    } catch (error: any) {
      console.error('Error deleting publisher:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف دار النشر')
    }
  }

  const resetForm = () => {
    setNewPublisher({
      name: "",
      logo: null,
      description: "",
      website: "",
      email: "",
      phone: "",
      address: "",
    })
    setImagePreview(null)
  }

  const openEditDialog = (publisher: Publisher) => {
    setEditingPublisher(publisher)
    setNewPublisher({
      name: publisher.name,
      logo: null,
      description: publisher.description || "",
      website: publisher.website || "",
      email: publisher.email || "",
      phone: publisher.phone || "",
      address: publisher.address || "",
    })
    setImagePreview(publisher.logo || null)
  }

  const closeEditDialog = () => {
    setEditingPublisher(null)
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
          <h1 className="text-3xl font-bold text-gray-900">إدارة دور النشر</h1>
          <p className="text-gray-600">إدارة دور النشر والمطابع</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة دار نشر جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة دار نشر جديدة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم دار النشر *</Label>
                <Input
                  value={newPublisher.name}
                  onChange={(e) => setNewPublisher({ ...newPublisher, name: e.target.value })}
                  placeholder="أدخل اسم دار النشر"
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newPublisher.description}
                  onChange={(e) => setNewPublisher({ ...newPublisher, description: e.target.value })}
                  placeholder="وصف مختصر لدار النشر"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الموقع الإلكتروني</Label>
                  <Input
                    type="url"
                    value={newPublisher.website}
                    onChange={(e) => setNewPublisher({ ...newPublisher, website: e.target.value })}
                    placeholder="https://example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>البريد الإلكتروني</Label>
                  <Input
                    type="email"
                    value={newPublisher.email}
                    onChange={(e) => setNewPublisher({ ...newPublisher, email: e.target.value })}
                    placeholder="info@publisher.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>رقم الهاتف</Label>
                <Input
                  value={newPublisher.phone}
                  onChange={(e) => setNewPublisher({ ...newPublisher, phone: e.target.value })}
                  placeholder="+212 5 XX XX XX XX"
                />
              </div>
              <div className="space-y-2">
                <Label>العنوان</Label>
                <Textarea
                  value={newPublisher.address}
                  onChange={(e) => setNewPublisher({ ...newPublisher, address: e.target.value })}
                  placeholder="العنوان الكامل لدار النشر"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>شعار دار النشر</Label>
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
                          setNewPublisher({ ...newPublisher, logo: null })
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
                onClick={handleAddPublisher} 
                className="bg-gradient-to-r from-[#c7184e] to-[#a01440]"
                disabled={submitting}
              >
                {submitting ? 'جاري الإضافة...' : 'إضافة دار النشر'}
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
                <p className="text-sm font-medium text-gray-600">إجمالي دور النشر</p>
                <p className="text-3xl font-bold text-gray-900">{publishers.length}</p>
              </div>
              <Building className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">دور النشر النشطة</p>
                <p className="text-3xl font-bold text-green-600">{publishers.filter(p => p.is_active).length}</p>
              </div>
              <Building className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">متوسط الكتب لكل دار</p>
                <p className="text-3xl font-bold text-[#c7184e]">25</p>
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
              placeholder="البحث في دور النشر..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Publishers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPublishers.map((publisher) => (
          <Card key={publisher.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {publisher.logo && (
                    <div className="w-8 h-8 relative">
                      <Image
                        src={publisher.logo || "/placeholder.svg"}
                        alt={publisher.name}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                  )}
                  <CardTitle className="text-lg">{publisher.name}</CardTitle>
                </div>
                <Badge variant={publisher.is_active ? "default" : "secondary"}>
                  {publisher.is_active ? "نشط" : "غير نشط"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 text-sm">{publisher.description}</p>

              {publisher.website && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>الموقع:</span>
                  <a href={publisher.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {publisher.website}
                  </a>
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
                  onClick={() => openEditDialog(publisher)}
                >
                  <Edit className="w-4 h-4 ml-1" />
                  تعديل
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeletePublisher(publisher.id)}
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
      <Dialog open={!!editingPublisher} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل دار النشر</DialogTitle>
          </DialogHeader>
          {editingPublisher && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>اسم دار النشر *</Label>
                <Input
                  value={newPublisher.name}
                  onChange={(e) => setNewPublisher({ ...newPublisher, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={newPublisher.description}
                  onChange={(e) => setNewPublisher({ ...newPublisher, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الموقع الإلكتروني</Label>
                  <Input
                    type="url"
                    value={newPublisher.website}
                    onChange={(e) => setNewPublisher({ ...newPublisher, website: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>البريد الإلكتروني</Label>
                  <Input
                    type="email"
                    value={newPublisher.email}
                    onChange={(e) => setNewPublisher({ ...newPublisher, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>رقم الهاتف</Label>
                <Input
                  value={newPublisher.phone}
                  onChange={(e) => setNewPublisher({ ...newPublisher, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>العنوان</Label>
                <Textarea
                  value={newPublisher.address}
                  onChange={(e) => setNewPublisher({ ...newPublisher, address: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label>شعار دار النشر</Label>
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
                          setNewPublisher({ ...newPublisher, logo: null })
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
              onClick={handleEditPublisher} 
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
