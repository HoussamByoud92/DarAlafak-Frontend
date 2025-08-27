// Header.jsx (updated)
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"
import {
  Phone,
  Mail,
  Facebook,
  Twitter,
  Instagram,
  Globe,
  Menu,
  ShoppingCart,
  User,
  BookOpen,
  Users,
  FileText,
  MessageCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/app/contexts/CartContext"
import { useAuth } from "@/app/contexts/AuthContext"
import ProfileDialog from "@/components/ProfileDialog" // Add this import

export default function Header() {
  const { t, i18n } = useTranslation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false) // Add this state
  const { cartItems } = useCart()
  const { user, isAuthenticated, logout } = useAuth()

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
  }

  const navigation = [
    { name: t("nav.home", "الرئيسية"), href: "/", icon: BookOpen },
    { name: t("nav.books", "الكتب"), href: "/livres", icon: BookOpen },
    { name: t("nav.authors", "المؤلفون"), href: "/auteurs", icon: Users },
    { name: t("nav.blog", "المدونة"), href: "/blog", icon: FileText },
    { name: t("nav.about", "من نحن"), href: "/about", icon: MessageCircle },
  ]

  const cartItemsCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  return (
    <>
      <header className="bg-white shadow-lg sticky top-0 z-50">
        {/* Top Bar */}
        <div className="bg-gray-900 text-white py-2">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between text-sm">
              {/* Contact Info */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>(+212) 5-22-83-33-99</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>daralafak@gmail.com</span>
                </div>
              </div>

              {/* Social Media & Language */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Facebook className="w-4 h-4 hover:text-[#c7184e] cursor-pointer transition-colors" />
                  <Twitter className="w-4 h-4 hover:text-[#c7184e] cursor-pointer transition-colors" />
                  <Instagram className="w-4 h-4 hover:text-[#c7184e] cursor-pointer transition-colors" />
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-white hover:text-gray-300">
                      <Globe className="w-4 h-4 ml-1" />
                      {i18n.language === "ar" ? "العربية" : "Français"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => changeLanguage("ar")}>العربية</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage("fr")}>Français</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 order-1">
              <div className="relative w-12 h-12">
                <Image src="./logo.png" alt="دار الآفاق المغربية" fill className="object-contain" />
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8 order-2">
              {navigation.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="flex items-center gap-2 text-gray-700 hover:text-[#c7184e] transition-colors font-medium"
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4 order-3">
              {/* Contact Button */}
              <Link href="/contact">
                <Button
                  variant="outline"
                  className="hidden md:flex bg-transparent border-[#c7184e] text-[#c7184e] hover:bg-[#c7184e] hover:text-white"
                >
                  <MessageCircle className="w-4 h-4 ml-2" />
                  {t("buttons.contact", "اتصل بنا")}
                </Button>
              </Link>

              {/* Cart */}
              <Link href="/panier">
                <Button
                  variant="outline"
                  size="icon"
                  className="relative bg-transparent border-[#c7184e] text-[#c7184e] hover:bg-[#c7184e] hover:text-white"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartItemsCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-[#c7184e] text-white">
                      {cartItemsCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* Auth */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-[#c7184e] text-[#c7184e] hover:bg-[#c7184e] hover:text-white bg-transparent"
                    >
                      <User className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>
                      <span className="font-medium">
                        {user?.first_name} {user?.last_name}
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsProfileDialogOpen(true)}>
                      {t("auth.profile", "الملف الشخصي")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => window.location.href = '/orders'}>
                      {t("auth.orders", "طلباتي")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={logout} className="text-red-600">
                      {t("auth.logout", "تسجيل الخروج")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Link href="/login">
                    <Button variant="ghost" size="sm" className="text-[#c7184e] hover:bg-[#c7184e]/10">
                      {t("auth.login", "تسجيل الدخول")}
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139] text-white"
                    >
                      {t("auth.register", "إنشاء حساب")}
                    </Button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu */}
              <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="lg:hidden bg-transparent border-[#c7184e] text-[#c7184e] hover:bg-[#c7184e] hover:text-white"
                  >
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <div className="flex flex-col gap-6 mt-6">
                    {navigation.map((item) => {
                      const Icon = item.icon
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          className="flex items-center gap-3 text-lg font-medium text-gray-700 hover:text-[#c7184e] transition-colors"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <Icon className="w-5 h-5" />
                          {item.name}
                        </Link>
                      )
                    })}

                    <div className="border-t pt-6 mt-6">
                      {!isAuthenticated ? (
                        <div className="flex flex-col gap-3">
                          <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                            <Button
                              variant="outline"
                              className="w-full bg-transparent border-[#c7184e] text-[#c7184e] hover:bg-[#c7184e] hover:text-white"
                            >
                              {t("auth.login", "تسجيل الدخول")}
                            </Button>
                          </Link>
                          <Link href="/signup" onClick={() => setIsMenuOpen(false)}>
                            <Button className="w-full bg-gradient-to-r from-[#c7184e] to-[#a01440] hover:from-[#a01440] hover:to-[#8b1139] text-white">
                              {t("auth.register", "إنشاء حساب")}
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          <p className="font-medium text-gray-900">
                            {user?.first_name} {user?.last_name}
                          </p>
                          <Button 
                            variant="outline" 
                            className="w-full bg-transparent"
                            onClick={() => {
                              setIsProfileDialogOpen(true)
                              setIsMenuOpen(false)
                            }}
                          >
                            {t("auth.profile", "الملف الشخصي")}
                          </Button>
                          <Button 
                            variant="outline" 
                            className="w-full bg-transparent"
                            onClick={() => {
                              window.location.href = '/orders'
                              setIsMenuOpen(false)
                            }}
                          >
                            {t("auth.orders", "طلباتي")}
                          </Button>
                          <Button onClick={logout} className="w-full bg-red-500 hover:bg-red-600 text-white">
                            {t("auth.logout", "تسجيل الخروج")}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Profile Dialog */}
      <ProfileDialog 
        open={isProfileDialogOpen} 
        onOpenChange={setIsProfileDialogOpen} 
      />
    </>
  )
}