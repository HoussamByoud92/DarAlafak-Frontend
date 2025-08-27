"use client"

import { TrendingUp, TrendingDown, Users, BookOpen, ShoppingCart, Eye, DollarSign, Calendar } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

export default function AdminAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("30d")

  // Mock data
  const stats = [
    {
      title: "إجمالي المبيعات",
      value: "45,230 د.م",
      change: "+12.5%",
      trend: "up",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "الطلبات الجديدة",
      value: "156",
      change: "+8.2%",
      trend: "up",
      icon: ShoppingCart,
      color: "text-[#c7184e]",
      bgColor: "bg-[#c7184e]/10",
    },
    {
      title: "الزوار الجدد",
      value: "2,847",
      change: "-3.1%",
      trend: "down",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "مشاهدات الصفحات",
      value: "12,459",
      change: "+15.3%",
      trend: "up",
      icon: Eye,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ]

  const topBooks = [
    { title: "القانون الدستوري المغربي", sales: 89, revenue: "10,680 د.م" },
    { title: "قانون الأسرة المغربي", sales: 76, revenue: "7,220 د.م" },
    { title: "القانون التجاري", sales: 65, revenue: "9,750 د.م" },
    { title: "القانون الجنائي", sales: 54, revenue: "5,940 د.م" },
    { title: "القانون الإداري", sales: 43, revenue: "5,160 د.م" },
  ]

  const recentActivity = [
    { type: "order", message: "طلب جديد من أحمد محمد", time: "منذ 5 دقائق" },
    { type: "user", message: "مستخدم جديد: فاطمة علي", time: "منذ 15 دقيقة" },
    { type: "book", message: "تم إضافة كتاب جديد", time: "منذ 30 دقيقة" },
    { type: "message", message: "رسالة جديدة من عميل", time: "منذ ساعة" },
    { type: "order", message: "تم إكمال طلب #ORD-123", time: "منذ ساعتين" },
  ]

  const monthlyData = [
    { month: "يناير", sales: 12500, orders: 45, visitors: 1200 },
    { month: "فبراير", sales: 15200, orders: 52, visitors: 1450 },
    { month: "مارس", sales: 18900, orders: 67, visitors: 1680 },
    { month: "أبريل", sales: 22100, orders: 78, visitors: 1920 },
    { month: "مايو", sales: 19800, orders: 71, visitors: 1750 },
    { month: "يونيو", sales: 25400, orders: 89, visitors: 2100 },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">الإحصائيات والتحليلات</h1>
          <p className="text-gray-600">نظرة شاملة على أداء المتجر</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">آخر 7 أيام</SelectItem>
            <SelectItem value="30d">آخر 30 يوم</SelectItem>
            <SelectItem value="90d">آخر 3 أشهر</SelectItem>
            <SelectItem value="1y">آخر سنة</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          const TrendIcon = stat.trend === "up" ? TrendingUp : TrendingDown
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendIcon className={`w-4 h-4 ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`} />
                      <span className={`text-sm ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                        {stat.change}
                      </span>
                      <span className="text-sm text-gray-500">من الشهر الماضي</span>
                    </div>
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
        {/* Top Books */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#c7184e]" />
              أفضل الكتب مبيعاً
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topBooks.map((book, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#c7184e] text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{book.title}</p>
                      <p className="text-sm text-gray-600">{book.sales} مبيعة</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#c7184e]">{book.revenue}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#c7184e]" />
              النشاط الأخير
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-2 h-2 bg-[#c7184e] rounded-full mt-2" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Performance */}
      <Card>
        <CardHeader>
          <CardTitle>الأداء الشهري</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {monthlyData.map((month, index) => (
              <div key={index} className="grid grid-cols-4 gap-4 p-4 border rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-600">الشهر</p>
                  <p className="text-lg font-bold text-gray-900">{month.month}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">المبيعات</p>
                  <p className="text-lg font-bold text-green-600">{month.sales.toLocaleString()} د.م</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">الطلبات</p>
                  <p className="text-lg font-bold text-[#c7184e]">{month.orders}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">الزوار</p>
                  <p className="text-lg font-bold text-blue-600">{month.visitors.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
