"use client"

import { useState, useEffect } from "react"
import { Search, Plus, Edit, Hash, X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { keywordsApi } from "@/lib/api"
import { toast } from "sonner"

interface Keyword {
  id: number
  name: string
  slug: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface KeywordFormData {
  name: string
}

export default function AdminKeywordsPage() {
  const [keywords, setKeywords] = useState<Keyword[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingKeyword, setEditingKeyword] = useState<Keyword | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newKeyword, setNewKeyword] = useState<KeywordFormData>({
    name: "",
  })
  const [bulkKeywords, setBulkKeywords] = useState("")

  useEffect(() => {
    fetchKeywords()
  }, [])

  const fetchKeywords = async () => {
    try {
      setLoading(true)
      const response = await keywordsApi.getKeywords()
      setKeywords(response.data.data)
    } catch (error) {
      console.error('Error fetching keywords:', error)
      toast.error('فشل في تحميل الكلمات المفتاحية')
    } finally {
      setLoading(false)
    }
  }

  const filteredKeywords = keywords.filter((keyword) => keyword.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const handleAddKeyword = async () => {
    if (!newKeyword.name.trim()) {
      toast.error('الكلمة المفتاحية مطلوبة')
      return
    }

    try {
      setSubmitting(true)
      await keywordsApi.createKeyword(newKeyword)
      toast.success('تم إضافة الكلمة المفتاحية بنجاح')
      resetForm()
      setIsAddDialogOpen(false)
      fetchKeywords()
    } catch (error: any) {
      console.error('Error adding keyword:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء إضافة الكلمة المفتاحية')
    } finally {
      setSubmitting(false)
    }
  }

  const handleBulkAdd = async () => {
    if (!bulkKeywords.trim()) {
      toast.error('يرجى إدخال الكلمات المفتاحية')
      return
    }

    try {
      setSubmitting(true)
      const keywordsList = bulkKeywords
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k)

      // Add keywords one by one
      for (const keywordName of keywordsList) {
        try {
          await keywordsApi.createKeyword({ name: keywordName })
        } catch (error) {
          // Continue with other keywords if one fails
          console.error(`Failed to add keyword: ${keywordName}`, error)
        }
      }

      toast.success('تم إضافة الكلمات المفتاحية بنجاح')
      setBulkKeywords("")
      setIsAddDialogOpen(false)
      fetchKeywords()
    } catch (error: any) {
      console.error('Error adding bulk keywords:', error)
      toast.error('حدث خطأ أثناء إضافة الكلمات المفتاحية')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditKeyword = async () => {
    if (!editingKeyword || !newKeyword.name.trim()) {
      toast.error('الكلمة المفتاحية مطلوبة')
      return
    }

    try {
      setSubmitting(true)
      await keywordsApi.updateKeyword(editingKeyword.id, newKeyword)
      toast.success('تم تحديث الكلمة المفتاحية بنجاح')
      setEditingKeyword(null)
      resetForm()
      fetchKeywords()
    } catch (error: any) {
      console.error('Error updating keyword:', error)
      toast.error(error.response?.data?.message || 'حدث خطأ أثناء تحديث الكلمة المفتاحية')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteKeyword = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الكلمة المفتاحية؟")) return

    try {
      await keywordsApi.deleteKeyword(id)
      toast.success('تم حذف الكلمة المفتاحية بنجاح')
      fetchKeywords()
    } catch (error: any) {
      console.error('Error deleting keyword:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف الكلمة المفتاحية')
    }
  }

  const resetForm = () => {
    setNewKeyword({ name: "" })
    setBulkKeywords("")
  }

  const openEditDialog = (keyword: Keyword) => {
    setEditingKeyword(keyword)
    setNewKeyword({ name: keyword.name })
  }

  const closeEditDialog = () => {
    setEditingKeyword(null)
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
          <h1 className="text-3xl font-bold text-gray-900">إدارة الكلمات المفتاحية</h1>
          <p className="text-gray-600">إدارة الكلمات المفتاحية للكتب</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة كلمات مفتاحية
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>إضافة كلمات مفتاحية</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Single Keyword */}
              <div className="space-y-4">
                <h3 className="font-medium">إضافة كلمة واحدة</h3>
                <div className="space-y-2">
                  <Label>الكلمة المفتاحية</Label>
                  <Input
                    value={newKeyword.name}
                    onChange={(e) => setNewKeyword({ ...newKeyword, name: e.target.value })}
                    placeholder="أدخل الكلمة المفتاحية"
                  />
                </div>
                <Button 
                  onClick={handleAddKeyword} 
                  className="w-full bg-transparent" 
                  variant="outline"
                  disabled={submitting}
                >
                  {submitting ? 'جاري الإضافة...' : 'إضافة كلمة واحدة'}
                </Button>
              </div>

              <div className="border-t pt-4">
                {/* Bulk Keywords */}
                <div className="space-y-4">
                  <h3 className="font-medium">إضافة متعددة</h3>
                  <div className="space-y-2">
                    <Label>الكلمات المفتاحية (مفصولة بفواصل)</Label>
                    <textarea
                      value={bulkKeywords}
                      onChange={(e) => setBulkKeywords(e.target.value)}
                      placeholder="قانون، دستور، مغرب، أدب، تاريخ"
                      className="w-full p-2 border rounded-md resize-none"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500">أدخل الكلمات مفصولة بفواصل. سيتم تجاهل الكلمات المكررة.</p>
                  </div>
                  <Button 
                    onClick={handleBulkAdd} 
                    className="w-full bg-gradient-to-r from-[#c7184e] to-[#a01440]"
                    disabled={submitting}
                  >
                    {submitting ? 'جاري الإضافة...' : 'إضافة جميع الكلمات'}
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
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
                <p className="text-sm font-medium text-gray-600">إجمالي الكلمات المفتاحية</p>
                <p className="text-3xl font-bold text-gray-900">{keywords.length}</p>
              </div>
              <Hash className="w-8 h-8 text-[#c7184e]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">الكلمات النشطة</p>
                <p className="text-3xl font-bold text-green-600">{keywords.filter(k => k.is_active).length}</p>
              </div>
              <Hash className="w-8 h-8 text-green-600" />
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
              placeholder="البحث في الكلمات المفتاحية..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Keywords Grid */}
      <Card>
        <CardHeader>
          <CardTitle>الكلمات المفتاحية ({filteredKeywords.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {filteredKeywords.map((keyword) => (
              <div
                key={keyword.id}
                className="group flex items-center gap-2 bg-gray-100 hover:bg-gray-200 rounded-full px-3 py-1 transition-colors"
              >
                <Hash className="w-3 h-3 text-gray-500" />
                <span className="text-sm font-medium">{keyword.name}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditDialog(keyword)}
                    className="p-1 hover:bg-blue-100 rounded-full transition-colors"
                  >
                    <Edit className="w-3 h-3 text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDeleteKeyword(keyword.id)}
                    className="p-1 hover:bg-red-100 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-red-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {filteredKeywords.length === 0 && (
            <div className="text-center py-8 text-gray-500">لا توجد كلمات مفتاحية تطابق البحث</div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingKeyword} onOpenChange={() => closeEditDialog()}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>تعديل الكلمة المفتاحية</DialogTitle>
          </DialogHeader>
          {editingKeyword && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>الكلمة المفتاحية</Label>
                <Input
                  value={newKeyword.name}
                  onChange={(e) => setNewKeyword({ ...newKeyword, name: e.target.value })}
                />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={closeEditDialog}>
              إلغاء
            </Button>
            <Button 
              onClick={handleEditKeyword} 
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
