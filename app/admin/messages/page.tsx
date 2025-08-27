"use client"

import { useState, useEffect } from "react"
import { Search, Eye, Reply, Trash2, Mail, MailOpen, Star, Archive, Download, MessageCircle, Phone } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { contactApi } from "@/lib/api"
import { toast } from "sonner"

interface ContactMessage {
  id: number
  first_name: string
  last_name: string
  email: string
  phone?: string
  subject?: string
  message: string
  is_read: boolean
  replied_at?: string
  reply_message?: string
  created_at: string
  type: string
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null)
  const [replyText, setReplyText] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const response = await contactApi.getMessages()
      setMessages(response.data.data)
    } catch (error) {
      console.error('Error fetching messages:', error)
      toast.error('فشل في تحميل الرسائل')
    } finally {
      setLoading(false)
    }
  }

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.message.toLowerCase().includes(searchTerm.toLowerCase())
    
    let matchesStatus = true
    if (statusFilter === "unread") {
      matchesStatus = !message.is_read
    } else if (statusFilter === "read") {
      matchesStatus = message.is_read && !message.replied_at
    } else if (statusFilter === "replied") {
      matchesStatus = !!message.replied_at
    }
    
    let matchesType = true
    if (typeFilter !== "all") {
      matchesType = message.type === typeFilter
    }
    
    return matchesSearch && matchesStatus && matchesType
  })

    const handleReply = async (messageId: number) => {
    if (!replyText.trim()) {
      toast.error('يرجى كتابة الرد')
      return
    }

    try {
      setSubmitting(true)
      await contactApi.updateMessage(messageId, { reply_message: replyText })
      toast.success('تم إرسال الرد بنجاح')
      setReplyText("")
      fetchMessages()
    } catch (error: any) {
      console.error('Error sending reply:', error)
      toast.error(error.response?.data?.message || 'فشل في إرسال الرد')
    } finally {
      setSubmitting(false)
    }
  }

  // Add this function for WhatsApp message
  const sendWhatsAppMessage = (phone: string, message: string) => {
    if (!phone) {
      toast.error('لا يوجد رقم هاتف لهذه الرسالة')
      return
    }
    
    // Clean phone number
    const cleanPhone = phone.replace(/\D/g, '')
    const encodedMessage = encodeURIComponent(message)
    window.open(`https://wa.me/${cleanPhone}?text=${encodedMessage}`, '_blank')
  }

  const markAsRead = async (messageId: number) => {
    try {
      await contactApi.markAsRead(messageId)
      fetchMessages()
    } catch (error: any) {
      console.error('Error marking as read:', error)
      toast.error('فشل في تحديث حالة الرسالة')
    }
  }

  const deleteMessage = async (messageId: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الرسالة؟")) return

    try {
      await contactApi.deleteMessage(messageId)
      toast.success('تم حذف الرسالة بنجاح')
      fetchMessages()
    } catch (error: any) {
      console.error('Error deleting message:', error)
      toast.error(error.response?.data?.message || 'فشل في حذف الرسالة')
    }
  }

  const exportMessages = async () => {
    try {
      setExporting(true)
      const params: any = {}
      if (typeFilter !== "all") params.type = typeFilter
      if (statusFilter !== "all") {
        if (statusFilter === "unread") params.is_read = false
        else if (statusFilter === "read") params.is_read = true
        else if (statusFilter === "replied") params.replied = true
      }

      // Add search term to params if it exists
      if (searchTerm) params.search = searchTerm

      const response = await contactApi.exportMessages(params)
      
      // The response should be a blob since we set responseType: 'blob'
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      
      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `messages_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('تم تصدير البيانات بنجاح');
    } catch (error: any) {
      console.error('Error exporting messages:', error);
      if (error.response?.status === 500) {
        toast.error('خطأ في الخادم أثناء التصدير. يرجى المحاولة مرة أخرى.');
      } else {
        toast.error('فشل في تصدير البيانات');
      }
    } finally {
      setExporting(false);
    }
  }

  const getStatusColor = (message: ContactMessage) => {
    if (message.replied_at) return "bg-green-100 text-green-800"
    if (message.is_read) return "bg-blue-100 text-blue-800"
    return "bg-red-100 text-red-800"
  }

  const getStatusText = (message: ContactMessage) => {
    if (message.replied_at) return "تم الرد"
    if (message.is_read) return "مقروء"
    return "غير مقروء"
  }

  const getTypeText = (message: ContactMessage) => {
    return message.type === "newsletter" ? "نشرة إخبارية" : "اتصال"
  }

  const getTypeColor = (message: ContactMessage) => {
    return message.type === "newsletter" ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-800"
  }

  const openWhatsApp = (phone: string) => {
    if (!phone) {
      toast.error('لا يوجد رقم هاتف لهذا الرسالة')
      return
    }
    
    // Clean phone number
    const cleanPhone = phone.replace(/\D/g, '')
    window.open(`https://wa.me/${cleanPhone}`, '_blank')
  }

  const openEmail = (email: string) => {
    window.open(`mailto:${email}`, '_blank')
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الرسائل</h1>
          <p className="text-gray-600">متابعة والرد على رسائل العملاء</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={exportMessages}
            disabled={exporting || filteredMessages.length === 0}
          >
            <Download className="w-4 h-4 ml-2" />
            {exporting ? "جاري التصدير..." : "تصدير المحدد"}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">غير مقروء</p>
                <p className="text-3xl font-bold text-red-600">
                  {messages.filter((m) => !m.is_read).length}
                </p>
              </div>
              <Mail className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">مقروء</p>
                <p className="text-3xl font-bold text-blue-600">{messages.filter((m) => m.is_read && !m.replied_at).length}</p>
              </div>
              <MailOpen className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">تم الرد</p>
                <p className="text-3xl font-bold text-green-600">
                  {messages.filter((m) => m.replied_at).length}
                </p>
              </div>
              <Reply className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">المجموع</p>
                <p className="text-3xl font-bold text-gray-900">{messages.length}</p>
              </div>
              <MessageCircle className="w-8 h-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <Input
                placeholder="بحث في الرسائل..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-right"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="حالة الرسالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="unread">غير مقروء</SelectItem>
                <SelectItem value="read">مقروء</SelectItem>
                <SelectItem value="replied">تم الرد</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="نوع الرسالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأنواع</SelectItem>
                <SelectItem value="contact">اتصال</SelectItem>
                <SelectItem value="newsletter">نشرة إخبارية</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Messages List */}
      <Card>
        <CardHeader>
          <CardTitle>الرسائل ({filteredMessages.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredMessages.length === 0 ? (
              <div className="text-center py-12 text-gray-500">لا توجد رسائل</div>
            ) : (
              filteredMessages.map((message) => (
                <div
                  key={message.id}
                  className={`p-4 border rounded-lg ${!message.is_read ? 'bg-blue-50 border-blue-200' : 'bg-white'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">
                          {message.first_name} {message.last_name}
                        </h3>
                        <Badge className={getStatusColor(message)}>{getStatusText(message)}</Badge>
                        <Badge className={getTypeColor(message)}>{getTypeText(message)}</Badge>
                      </div>
                      <p className="text-gray-600 mb-1">{message.email}</p>
                      {message.phone && <p className="text-gray-600 mb-2">{message.phone}</p>}
                      {message.subject && (
                        <p className="font-medium text-gray-900 mb-2">{message.subject}</p>
                      )}
                      <p className="text-gray-700 line-clamp-2 mb-3">{message.message}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(message.created_at).toLocaleString('ar-SA')}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedMessage(message)
                              if (!message.is_read) markAsRead(message.id)
                            }}
                          >
                            <Eye className="w-4 h-4 ml-2" />
                            عرض
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>تفاصيل الرسالة</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-gray-600">الاسم</p>
                                <p className="font-medium">
                                  {message.first_name} {message.last_name}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-600">البريد الإلكتروني</p>
                                <p className="font-medium">{message.email}</p>
                              </div>
                              {message.phone && (
                                <div>
                                  <p className="text-sm text-gray-600">رقم الهاتف</p>
                                  <p className="font-medium">{message.phone}</p>
                                </div>
                              )}
                              {message.subject && (
                                <div>
                                  <p className="text-sm text-gray-600">الموضوع</p>
                                  <p className="font-medium">{message.subject}</p>
                                </div>
                              )}
                              <div>
                                <p className="text-sm text-gray-600">الحالة</p>
                                <Badge className={getStatusColor(message)}>{getStatusText(message)}</Badge>
                              </div>
                              <div>
                                <p className="text-sm text-gray-600">النوع</p>
                                <Badge className={getTypeColor(message)}>{getTypeText(message)}</Badge>
                              </div>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">الرسالة</p>
                              <p className="text-gray-900 whitespace-pre-wrap">{message.message}</p>
                            </div>
                            {message.reply_message && (
                              <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-sm text-gray-600">الرد</p>
                                <p className="text-gray-900 whitespace-pre-wrap">{message.reply_message}</p>
                                {message.replied_at && (
                                  <p className="text-xs text-gray-500 mt-2">
                                    بتاريخ: {new Date(message.replied_at).toLocaleString('ar-SA')}
                                  </p>
                                )}
                              </div>
                            )}
                            <div className="flex gap-2 pt-4">
                              <Button
                                variant="outline"
                                onClick={() => openWhatsApp(message.phone || '')}
                                disabled={!message.phone}
                              >
                                <Phone className="w-4 h-4 ml-2" />
                                واتساب
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => openEmail(message.email)}
                              >
                                <Mail className="w-4 h-4 ml-2" />
                                بريد إلكتروني
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Reply className="w-4 h-4 ml-2" />
                            رد
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>الرد على الرسالة</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Textarea
                              placeholder="اكتب ردك هنا..."
                              rows={6}
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              className="text-right"
                            />
                            <Button
                              onClick={() => handleReply(message.id)}
                              disabled={submitting}
                              className="w-full"
                            >
                              {submitting ? "جاري الإرسال..." : "إرسال الرد"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteMessage(message.id)}
                      >
                        <Trash2 className="w-4 h-4 ml-2" />
                        حذف
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}