"use client"

import { BookOpen, Users, ShoppingCart, MessageSquare, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default function AdminDashboard() {
  const stats = [
    {
      title: "إجمالي الكتب",
      value: "1,234",
      change: "+12%",
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "المؤلفون",
      value: "156",
      change: "+5%",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "الطلبات",
      value: "89",
      change: "+23%",
      icon: ShoppingCart,
      color: "text-[#c7184e]",
      bgColor: "bg-[#c7184e]/10",
    },
    {
      title: "الرسائل",
      value: "45",
      change: "+8%",
      icon: MessageSquare,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ]

  const recentOrders = [
    {
      id: "ORD-001",
      customer: "أحمد محمد",
      books: 3,
      total: "125.00",
      status: "pending",
      date: "2024-01-15",
    },
    {
      id: "ORD-002",
      customer: "فاطمة علي",
      books: 1,
      total: "45.00",
      status: "completed",
      date: "2024-01-14",
    },
    {
      id: "ORD-003",
      customer: "محمد حسن",
      books: 2,
      total: "78.00",
      status: "processing",
      date: "2024-01-14",
    },
  ]

  const recentMessages = [
    {
      id: 1,
      name: "سارة أحمد",
      email: "sara@example.com",
      subject: "استفسار عن كتاب",
      date: "2024-01-15",
      status: "unread",
    },
    {
      id: 2,
      name: "عمر خالد",
      email: "omar@example.com",
      subject: "طلب تعاون",
      date: "2024-01-14",
      status: "read",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "processing":
        return "bg-blue-100 text-blue-800"
      case "unread":
        return "bg-red-100 text-red-800"
      case "read":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "في الانتظار"
      case "completed":
        return "مكتمل"
      case "processing":
        return "قيد المعالجة"
      case "unread":
        return "غير مقروء"
      case "read":
        return "مقروء"
      default:
        return status
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    <p className="text-sm text-green-600 mt-1">{stat.change} من الشهر الماضي</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold">الطلبات الأخيرة</CardTitle>
            <Button variant="outline" size="sm">
              عرض الكل
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{order.customer}</p>
                    <p className="text-sm text-gray-600">
                      {order.books} كتاب - {order.date}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-gray-900">{order.total} د.ج</p>
                    <Badge className={getStatusColor(order.status)}>{getStatusText(order.status)}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Messages */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold">الرسائل الأخيرة</CardTitle>
            <Button variant="outline" size="sm">
              عرض الكل
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMessages.map((message) => (
                <div key={message.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{message.name}</p>
                    <p className="text-sm text-gray-600">{message.subject}</p>
                    <p className="text-xs text-gray-500">{message.date}</p>
                  </div>
                  <Badge className={getStatusColor(message.status)}>{getStatusText(message.status)}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold">إجراءات سريعة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="h-20 bg-gradient-to-r from-[#c7184e] to-purple-600 hover:from-[#a01440] hover:to-purple-700">
              <div className="text-center">
                <BookOpen className="w-6 h-6 mx-auto mb-2" />
                <span>إضافة كتاب جديد</span>
              </div>
            </Button>
            <Button variant="outline" className="h-20 bg-transparent">
              <div className="text-center">
                <Users className="w-6 h-6 mx-auto mb-2" />
                <span>إضافة مؤلف</span>
              </div>
            </Button>
            <Button variant="outline" className="h-20 bg-transparent">
              <div className="text-center">
                <FileText className="w-6 h-6 mx-auto mb-2" />
                <span>كتابة مقال</span>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
