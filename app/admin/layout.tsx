"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, Users, ShoppingCart, MessageSquare, FileText, Settings, BarChart3, Menu, X, Home, Tag, Building, Layers, Package, Hash, FolderOpen } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import { useAuth } from "../contexts/AuthContext"

const sidebarItems = [
  {
    title: "لوحة التحكم",
    href: "/admin",
    icon: Home,
  },
  {
    title: "الكتب",
    href: "/admin/books",
    icon: BookOpen,
  },
  {
    title: "المؤلفون",
    href: "/admin/authors",
    icon: Users,
  },
  {
    title: "الفئات",
    href: "/admin/categories",
    icon: Tag,
  },
  {
    title: "دور النشر",
    href: "/admin/publishers",
    icon: Building,
  },
  {
    title: "السلاسل",
    href: "/admin/series",
    icon: Layers,
  },
  {
    title: "التنسيقات المادية",
    href: "/admin/physical-formats",
    icon: Package,
  },
  {
    title: "الكلمات المفتاحية",
    href: "/admin/keywords",
    icon: Hash,
  },
  {
    title: "الكتالوجات",
    href: "/admin/catalogues",
    icon: FolderOpen,
  },
  {
    title: "الطلبات",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    title: "الرسائل",
    href: "/admin/messages",
    icon: MessageSquare,
  },
  {
    title: "المدونة",
    href: "/admin/blog",
    icon: FileText,
  },
  {
    title: "التحليلات",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    title: "الإعدادات",
    href: "/admin/settings",
    icon: Settings,
  },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <ProtectedRoute requireAdmin>
      <div className="min-h-screen bg-gray-100 flex">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={`fixed inset-y-0 right-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
            sidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between h-16 px-6 border-b">
              <h1 className="text-xl font-bold text-gray-900">لوحة التحكم</h1>
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <nav className="flex-1 mt-6 overflow-y-auto">
              <div className="px-3">
                {sidebarItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center px-3 py-2 mb-1 text-sm font-medium rounded-lg transition-colors ${
                        isActive
                          ? "bg-[#c7184e] text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon className="w-5 h-5 ml-3" />
                      {item.title}
                    </Link>
                  )
                })}
              </div>
            </nav>

            {/* User info */}
            <div className="p-4 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-[#c7184e] rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user?.first_name?.[0] || user?.username?.[0] || "A"}
                    </span>
                  </div>
                  <div className="mr-3">
                    <p className="text-sm font-medium text-gray-900">
                      {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-gray-500">{user?.email}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={logout}>
                  خروج
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar for mobile */}
          <div className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-6 lg:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">لوحة التحكم</h1>
          </div>

          {/* Page content */}
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
