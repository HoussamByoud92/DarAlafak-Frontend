"use client"

import { useState, useEffect } from "react"
import { Search, Eye, Edit, Trash2, Download, FileText } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ordersApi } from "@/lib/api"
import { toast } from "sonner"

interface Order {
  id: number
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string
  status: string
  payment_status: string
  total_amount: number | string
  created_at: string
  items: Array<{
    id: number
    book: {
      title: string
      price: number
    }
    quantity: number
    unit_price: number
    total_price: number
  }>
  shipping_address: string
  shipping_city: string
  notes?: string
  whatsapp_message?: string
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [exportLoading, setExportLoading] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await ordersApi.getOrders()
      // Ensure total_amount is converted to number
      const ordersWithNumbers = response.data.data.map((order: any) => ({
        ...order,
        total_amount: typeof order.total_amount === 'string' 
          ? parseFloat(order.total_amount) 
          : order.total_amount,
        items: order.items.map((item: any) => ({
          ...item,
          total_price: typeof item.total_price === 'string' 
            ? parseFloat(item.total_price) 
            : item.total_price,
          unit_price: typeof item.unit_price === 'string' 
            ? parseFloat(item.unit_price) 
            : item.unit_price
        }))
      }))
      setOrders(ordersWithNumbers)
    } catch (error) {
      console.error('Error fetching orders:', error)
      toast.error('فشل في تحميل الطلبات')
    } finally {
      setLoading(false)
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customer_email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "processing":
        return "bg-blue-100 text-blue-800"
      case "shipped":
        return "bg-purple-100 text-purple-800"
      case "delivered":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "في الانتظار"
      case "processing":
        return "قيد المعالجة"
      case "shipped":
        return "تم الشحن"
      case "delivered":
        return "تم التسليم"
      case "cancelled":
        return "ملغي"
      default:
        return status
    }
  }

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      await ordersApi.updateOrderStatus(orderId, { status: newStatus })
      toast.success('تم تحديث حالة الطلب بنجاح')
      fetchOrders()
    } catch (error: any) {
      console.error('Error updating order status:', error)
      toast.error(error.response?.data?.message || 'فشل في تحديث حالة الطلب')
    }
  }

  const exportOrderToPDF = (order: Order) => {
    // Ensure total_amount is a number for formatting
    const totalAmount = typeof order.total_amount === 'string' 
      ? parseFloat(order.total_amount) 
      : order.total_amount

    // Create PDF content
    const pdfContent = `
      دار الآفاق المغربية
      تفاصيل الطلب رقم: ${order.order_number}
      
      معلومات العميل:
      الاسم: ${order.customer_name}
      البريد الإلكتروني: ${order.customer_email}
      الهاتف: ${order.customer_phone}
      
      تاريخ الطلب: ${new Date(order.created_at).toLocaleDateString("ar-MA")}
      حالة الطلب: ${getStatusText(order.status)}
      
      الكتب المطلوبة:
      ${order.items
        .map(
          (item, index) =>
            `${index + 1}. ${item.book.title}
           الكمية: ${item.quantity} - السعر: ${item.total_price.toFixed(2)} د.م`,
        )
        .join("\n")}
      
      المجموع الكلي: ${totalAmount.toFixed(2)} د.م
      
      العنوان: ${order.shipping_address}, ${order.shipping_city}
      
      ${order.notes ? `ملاحظات: ${order.notes}` : ''}
      ${order.whatsapp_message ? `رسالة العميل: ${order.whatsapp_message}` : ''}
    `

    // Create and download PDF (simplified version)
    const element = document.createElement("a")
    const file = new Blob([pdfContent], { type: "text/plain;charset=utf-8" })
    element.href = URL.createObjectURL(file)
    element.download = `order-${order.order_number}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)

    toast.success('تم تصدير الطلب بنجاح')
  }

  const exportAllOrdersToPDF = async () => {
    setExportLoading(true)
    try {
      // Get all orders without pagination
      const response = await ordersApi.getOrders({ per_page: 1000 })
      const allOrders = response.data.data

      // Create PDF content
      const pdfContent = `
        دار الآفاق المغربية
        تقرير جميع الطلبات
        تاريخ التقرير: ${new Date().toLocaleDateString("ar-MA")}
        عدد الطلبات: ${allOrders.length}
        
        ${allOrders.map((order: any, index: number) => {
          const totalAmount = typeof order.total_amount === 'string' 
            ? parseFloat(order.total_amount) 
            : order.total_amount

          return `
          الطلب ${index + 1}:
          رقم الطلب: ${order.order_number}
          العميل: ${order.customer_name}
          البريد: ${order.customer_email}
          الهاتف: ${order.customer_phone}
          التاريخ: ${new Date(order.created_at).toLocaleDateString("ar-MA")}
          الحالة: ${getStatusText(order.status)}
          المبلغ: ${totalAmount.toFixed(2)} د.م
          العنوان: ${order.shipping_address}, ${order.shipping_city}
          ${order.notes ? `ملاحظات: ${order.notes}` : ''}
          ${order.whatsapp_message ? `رسالة واتساب: ${order.whatsapp_message}` : ''}
          ــــــــــــــــــــــــــــــــــــــــــ
          `
        }).join("\n")}
        
        الإجمالي العام: ${allOrders.reduce((total: number, order: any) => {
          const amount = typeof order.total_amount === 'string' 
            ? parseFloat(order.total_amount) 
            : order.total_amount
          return total + amount
        }, 0).toFixed(2)} د.م
      `

      // Create and download PDF
      const element = document.createElement("a")
      const file = new Blob([pdfContent], { type: "text/plain;charset=utf-8" })
      element.href = URL.createObjectURL(file)
      element.download = `all-orders-report-${new Date().toISOString().split('T')[0]}.txt`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)

      toast.success('تم تصدير تقرير جميع الطلبات بنجاح')
    } catch (error) {
      console.error('Error exporting orders:', error)
      toast.error('فشل في تصدير التقرير')
    } finally {
      setExportLoading(false)
    }
  }

  const exportFilteredOrdersToPDF = () => {
    setExportLoading(true)
    try {
      // Create PDF content for filtered orders
      const pdfContent = `
        دار الآفاق المغربية
        تقرير الطلبات المصفاة
        تاريخ التقرير: ${new Date().toLocaleDateString("ar-MA")}
        عدد الطلبات: ${filteredOrders.length}
        ${statusFilter !== 'all' ? `الحالة: ${getStatusText(statusFilter)}` : ''}
        ${searchTerm ? `كلمة البحث: ${searchTerm}` : ''}
        
        ${filteredOrders.map((order, index) => {
          const totalAmount = typeof order.total_amount === 'string' 
            ? parseFloat(order.total_amount) 
            : order.total_amount

          return `
          الطلب ${index + 1}:
          رقم الطلب: ${order.order_number}
          العميل: ${order.customer_name}
          البريد: ${order.customer_email}
          الهاتف: ${order.customer_phone}
          التاريخ: ${new Date(order.created_at).toLocaleDateString("ar-MA")}
          الحالة: ${getStatusText(order.status)}
          المبلغ: ${totalAmount.toFixed(2)} د.م
          العنوان: ${order.shipping_address}, ${order.shipping_city}
          ${order.notes ? `ملاحظات: ${order.notes}` : ''}
          ${order.whatsapp_message ? `رسالة واتساب: ${order.whatsapp_message}` : ''}
          ــــــــــــــــــــــــــــــــــــــــــ
          `
        }).join("\n")}
        
        الإجمالي: ${filteredOrders.reduce((total, order) => {
          const amount = typeof order.total_amount === 'string' 
            ? parseFloat(order.total_amount) 
            : order.total_amount
          return total + amount
        }, 0).toFixed(2)} د.م
      `

      // Create and download PDF
      const element = document.createElement("a")
      const file = new Blob([pdfContent], { type: "text/plain;charset=utf-8" })
      element.href = URL.createObjectURL(file)
      element.download = `filtered-orders-report-${new Date().toISOString().split('T')[0]}.txt`
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)

      toast.success('تم تصدير تقرير الطلبات المصفاة بنجاح')
    } catch (error) {
      console.error('Error exporting filtered orders:', error)
      toast.error('فشل في تصدير التقرير')
    } finally {
      setExportLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">جاري التحميل...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الطلبات</h1>
          <p className="text-gray-600">متابعة وإدارة طلبات العملاء</p>
        </div>
        <Button 
          variant="outline" 
          onClick={exportFilteredOrdersToPDF}
          disabled={exportLoading}
        >
          <Download className="w-4 h-4 ml-2" />
          {exportLoading ? "جاري التصدير..." : "تصدير التقرير"}
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="البحث في الطلبات..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="جميع الحالات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="pending">في الانتظار</SelectItem>
                <SelectItem value="processing">قيد المعالجة</SelectItem>
                <SelectItem value="shipped">تم الشحن</SelectItem>
                <SelectItem value="delivered">تم التسليم</SelectItem>
                <SelectItem value="cancelled">ملغي</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الطلبات ({filteredOrders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              // Ensure total_amount is a number for display
              const totalAmount = typeof order.total_amount === 'string' 
                ? parseFloat(order.total_amount) 
                : order.total_amount
              
              return (
                <div key={order.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">طلب رقم: {order.order_number}</h3>
                      <p className="text-sm text-gray-600">{new Date(order.created_at).toLocaleDateString("ar-MA")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(order.status)}>{getStatusText(order.status)}</Badge>
                      <span className="font-bold text-lg">{totalAmount.toFixed(2)} د.م</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">معلومات العميل</h4>
                      <p className="text-sm text-gray-600">{order.customer_name}</p>
                      <p className="text-sm text-gray-600">{order.customer_email}</p>
                      <p className="text-sm text-gray-600">{order.customer_phone}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">الكتب المطلوبة</h4>
                      {order.items.map((item, index) => (
                        <p key={index} className="text-sm text-gray-600">
                          {item.book.title} × {item.quantity} - {item.total_price.toFixed(2)} د.م
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Select value={order.status} onValueChange={(value) => updateOrderStatus(order.id, value)}>
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">في الانتظار</SelectItem>
                          <SelectItem value="processing">قيد المعالجة</SelectItem>
                          <SelectItem value="shipped">تم الشحن</SelectItem>
                          <SelectItem value="delivered">تم التسليم</SelectItem>
                          <SelectItem value="cancelled">ملغي</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportOrderToPDF(order)}
                        className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                      >
                        <FileText className="w-4 h-4 ml-1" />
                        تصدير PDF
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                            <Eye className="w-4 h-4 ml-1" />
                            عرض التفاصيل
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>تفاصيل الطلب {selectedOrder?.order_number}</DialogTitle>
                          </DialogHeader>
                          {selectedOrder && (
                            <OrderDetailsModal order={selectedOrder} getStatusText={getStatusText} />
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Separate component for order details modal
function OrderDetailsModal({ order, getStatusText }: { order: Order; getStatusText: (status: string) => string }) {
  // Convert string amounts to numbers for display
  const orderWithNumbers = {
    ...order,
    total_amount: typeof order.total_amount === 'string' 
      ? parseFloat(order.total_amount) 
      : order.total_amount,
    items: order.items.map((item: any) => ({
      ...item,
      total_price: typeof item.total_price === 'string' 
        ? parseFloat(item.total_price) 
        : item.total_price
    }))
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="font-semibold mb-2">معلومات العميل</h4>
          <p>
            <strong>الاسم:</strong> {orderWithNumbers.customer_name}
          </p>
          <p>
            <strong>البريد:</strong> {orderWithNumbers.customer_email}
          </p>
          <p>
            <strong>الهاتف:</strong> {orderWithNumbers.customer_phone}
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-2">معلومات الطلب</h4>
          <p>
            <strong>رقم الطلب:</strong> {orderWithNumbers.order_number}
          </p>
          <p>
            <strong>التاريخ:</strong> {new Date(orderWithNumbers.created_at).toLocaleDateString("ar-MA")}
          </p>
          <p>
            <strong>الحالة:</strong> {getStatusText(orderWithNumbers.status)}
          </p>
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-2">الكتب المطلوبة</h4>
        <div className="space-y-2">
          {orderWithNumbers.items.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
              <div>
                <p className="font-medium">{item.book.title}</p>
              </div>
              <div className="text-right">
                <p>الكمية: {item.quantity}</p>
                <p className="font-bold">{item.total_price.toFixed(2)} د.م</p>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t pt-2 mt-2">
          <p className="text-right font-bold text-lg">
            المجموع الكلي: {orderWithNumbers.total_amount.toFixed(2)} د.م
          </p>
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-2">عنوان الشحن</h4>
        <p className="bg-gray-50 p-3 rounded text-sm">
          {orderWithNumbers.shipping_address}, {orderWithNumbers.shipping_city}
        </p>
      </div>

      {orderWithNumbers.whatsapp_message && (
        <div>
          <h4 className="font-semibold mb-2">رسالة واتساب</h4>
          <div className="bg-gray-50 p-3 rounded text-sm">{orderWithNumbers.whatsapp_message}</div>
        </div>
      )}

      {orderWithNumbers.notes && (
        <div>
          <h4 className="font-semibold mb-2">ملاحظات</h4>
          <div className="bg-gray-50 p-3 rounded text-sm">{orderWithNumbers.notes}</div>
        </div>
      )}
    </div>
  )
}