"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Trash2, Plus, Minus, ShoppingCart, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import Image from "next/image"
import { useCart } from "../contexts/CartContext"
import { useAuth } from "../contexts/AuthContext"
import { useRouter } from "next/navigation"
import { ordersApi } from "@/lib/api"
import { toast } from "sonner"

export default function CartPage() {
  const { t } = useTranslation()
  const { cartItems, updateQuantity, removeFromCart, clearCart, getTotalPrice } = useCart()
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [isOrdering, setIsOrdering] = useState(false)
  const [showPhoneModal, setShowPhoneModal] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState("")
  const [phoneError, setPhoneError] = useState("")

  const handleQuantityChange = (id: number, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(id)
    } else {
      updateQuantity(id, newQuantity)
    }
  }

  const handleWhatsAppOrder = async () => {
    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    // Check if we have phone number, if not show modal
    if (!user?.phone) {
      setShowPhoneModal(true)
      return
    }

    await createOrder(user.phone)
  }

  const createOrder = async (phone: string) => {
    setIsOrdering(true)

    try {
      // Prepare order data for API
      const orderData = {
        customer_name: user?.first_name || "Customer",
        customer_email: user?.email || "",
        customer_phone: phone,
        shipping_address: "سيتم التأكيد عبر واتساب",
        shipping_city: "سيتم التأكيد عبر واتساب",
        items: cartItems.map(item => ({
          book_id: item.book?.id || 0,
          quantity: item.quantity
        })),
        whatsapp_message: `طلب يحتوي على: ${cartItems.map(item => 
          `${item.book?.title || 'Unknown'} × ${item.quantity}`
        ).join(', ')}`,
        payment_method: "cash_on_delivery"
      }

      console.log("Sending order data:", orderData)

      // Create order in database
      const response = await ordersApi.createOrder(orderData)
      
      if (response.data) {
        // Get order number from response
        const orderNumber = response.data.data.order_number
        
        // Prepare WhatsApp message with order number
        const orderDetails = cartItems
          .map(
            (item) =>
              `• ${item.book?.title || 'Unknown Title'} X ${item.quantity} - ${Number(item.book?.price || 0) * item.quantity} DHs`
          )
          .join("\n")

        const totalPrice = getTotalPrice()
        
        // Custom WhatsApp message with order number
        const message = `مرحباً، أريد طلب الكتب التالية:\n\n${orderDetails}\n\nرقم الطلب: ${orderNumber}\nالمجموع الكلي: ${totalPrice.toFixed(2)} DHs\nرقم الهاتف: ${phone}\n\nشكراً لكم.`

        // Clear cart after successful order creation
        clearCart()
        
        // Show success message
        toast.success('تم إنشاء الطلب بنجاح، جاري التوجيه إلى واتساب...')
        
        // Redirect to WhatsApp with the custom message
        const whatsappUrl = `https://wa.me/212689898748?text=${encodeURIComponent(message)}`
        window.open(whatsappUrl, "_blank")
      }
    } catch (error: any) {
      console.error("Error creating order:", error)
      
      // Show specific error message from backend if available
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors
        Object.values(errors).forEach((errorMessages: any) => {
          errorMessages.forEach((message: string) => {
            toast.error(message)
          })
        })
      } else {
        toast.error(error.response?.data?.message || 'فشل في إنشاء الطلب')
      }
    } finally {
      setIsOrdering(false)
    }
  }

  const handlePhoneSubmit = () => {
    if (!phoneNumber.trim()) {
      setPhoneError("رقم الهاتف مطلوب")
      return
    }
    
    // Basic phone validation
    if (phoneNumber.trim().length < 8) {
      setPhoneError("رقم الهاتف يجب أن يكون صحيحًا")
      return
    }
    
    setPhoneError("")
    setShowPhoneModal(false)
    createOrder(phoneNumber.trim())
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <ShoppingCart className="w-24 h-24 text-gray-400 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">يجب تسجيل الدخول أولاً</h1>
          <p className="text-gray-600 mb-8">يرجى تسجيل الدخول للوصول إلى سلة التسوق</p>
          <Button onClick={() => router.push("/login")} className="bg-gradient-to-r from-blue-600 to-purple-600">
            تسجيل الدخول
          </Button>
        </div>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <ShoppingCart className="w-24 h-24 text-gray-400 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">سلة التسوق فارغة</h1>
          <p className="text-gray-600 mb-8">لم تقم بإضافة أي كتب إلى سلة التسوق بعد</p>
          <Button onClick={() => router.push("/livres")} className="bg-gradient-to-r from-blue-600 to-purple-600">
            تصفح الكتب
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Phone Modal */}
      {showPhoneModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4 text-right">رقم الهاتف مطلوب</h3>
            <p className="text-gray-600 mb-4 text-right">
              يرجى إدخال رقم هاتفك للتواصل بخصوص الطلب
            </p>
            <div className="mb-4">
              <Input
                type="tel"
                placeholder="رقم الهاتف"
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value)
                  setPhoneError("")
                }}
                className="text-right"
              />
              {phoneError && (
                <p className="text-red-500 text-sm mt-1 text-right">{phoneError}</p>
              )}
            </div>
            <div className="flex gap-2 justify-end">
              <Button 
                onClick={handlePhoneSubmit}
                className="bg-green-600 hover:bg-green-700"
              >
                تأكيد الطلب
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowPhoneModal(false)
                  setPhoneNumber("")
                  setPhoneError("")
                }}
              >
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">سلة التسوق</h1>
        <p className="text-gray-600">مراجعة الكتب المختارة قبل إتمام الطلب</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-28 flex-shrink-0">
                    <Image
                      src={
                        item.book?.front_image?.startsWith("http")
                          ? item.book.front_image
                          : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/"}${item.book?.front_image}`
                      }
                      alt={item.book?.title || "Book Image"}
                      fill
                      className="object-cover rounded-lg"
                      sizes="80px"
                      priority={false}
                      onError={(e) => {
                        console.error("Image failed to load:", item.book?.front_image);
                        e.currentTarget.src = "/placeholder.svg";
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">
                      {item.book?.title || "Unknown Title"}
                    </h3>
                    
                    <p className="text-xl font-bold text-green-600">
                      {Number(item.book?.price || 0).toFixed(2)} DHs
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 bg-transparent"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 bg-transparent"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>

                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 bg-transparent"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>ملخص الطلب</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="truncate ml-2">
                      {item.book?.title || "Unknown Title"} × {item.quantity}
                    </span>
                    <span className="font-medium">
                      {(Number(item.book?.price || 0) * item.quantity).toFixed(2)} DHs
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="flex justify-between items-center text-lg font-bold">
                <span>المجموع الكلي</span>
                <span className="text-green-600">{getTotalPrice().toFixed(2)} DHs</span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                onClick={handleWhatsAppOrder}
                disabled={isOrdering}
              >
                <MessageCircle className="w-5 h-5 ml-2" />
                {isOrdering ? "جاري الطلب..." : "طلب عبر واتساب"}
              </Button>

              <Button variant="outline" className="w-full bg-transparent" onClick={clearCart}>
                إفراغ السلة
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}