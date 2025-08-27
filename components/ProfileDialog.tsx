// components/ProfileDialog.tsx
"use client"

import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/app/contexts/AuthContext"
import { authApi } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

interface ProfileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialTab?: string
}

interface Order {
  id: number
  order_number: string
  status: string
  total_amount: number
  created_at: string
  items: OrderItem[]
}

interface OrderItem {
  id: number
  quantity: number
  unit_price: number
  total_price: number
  book: {
    id: number
    title: string
    slug: string
  }
}

interface FormData {
  first_name: string
  last_name: string
  email: string
  phone: string
  address: string
  city: string
  postal_code: string
  country: string
}

export default function ProfileDialog({ open, onOpenChange, initialTab = "profile" }: ProfileDialogProps) {
  const { t } = useTranslation()
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState(initialTab)
  const [isLoading, setIsLoading] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [formData, setFormData] = useState<FormData>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
    country: "",
  })

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        postal_code: user.postal_code || "",
        country: user.country || "",
      })
    }
  }, [user])

  useEffect(() => {
    if (open && activeTab === "orders") {
      fetchOrders()
    }
  }, [open, activeTab])

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      const response = await authApi.getUserOrders()
      setOrders(response.data.data)
    } catch (error) {
      console.error("Failed to fetch orders:", error)
      toast({
        title: t("errors.fetch_orders", "Failed to fetch orders"),
        description: t("errors.try_again", "Please try again later"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      await authApi.updateProfile(formData)
      await refreshUser()
      toast({
        title: t("profile.updated", "Profile Updated"),
        description: t("profile.updated_success", "Your profile has been updated successfully"),
      })
      onOpenChange(false)
    } catch (error: any) {
      console.error("Failed to update profile:", error)
      toast({
        title: t("errors.update_failed", "Update Failed"),
        description: error.response?.data?.message || t("errors.try_again", "Please try again later"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const formatCurrency = (amount: number, currency = "MAD") => {
    return new Intl.NumberFormat('ar-MA', {
      style: 'currency',
      currency: currency,
    }).format(amount)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{t("profile.my_account", "My Account")}</DialogTitle>
          <DialogDescription>
            {t("profile.manage_account", "Manage your account and view your orders")}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">{t("profile.profile", "Profile")}</TabsTrigger>
            <TabsTrigger value="orders">{t("profile.orders", "Orders")}</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">{t("profile.first_name", "First Name")}</Label>
                  <Input
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">{t("profile.last_name", "Last Name")}</Label>
                  <Input
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t("profile.email", "Email")}</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">{t("profile.phone", "Phone")}</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">{t("profile.address", "Address")}</Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">{t("profile.city", "City")}</Label>
                  <Input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postal_code">{t("profile.postal_code", "Postal Code")}</Label>
                  <Input
                    id="postal_code"
                    name="postal_code"
                    value={formData.postal_code}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">{t("profile.country", "Country")}</Label>
                <Input
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  {t("buttons.cancel", "Cancel")}
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? t("buttons.saving", "Saving...") : t("buttons.save_changes", "Save Changes")}
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="orders">
            <div className="mt-4">
              {isLoading ? (
                <div className="text-center py-4">
                  <p>{t("profile.loading_orders", "Loading orders...")}</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-4">
                  <p>{t("profile.no_orders", "You don't have any previous orders")}</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {orders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{t("profile.order", "Order")} #{order.order_number}</h4>
                          <p className="text-sm text-gray-500">
                            {formatDate(order.created_at)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(order.total_amount)}</p>
                          <p className={`text-xs capitalize ${
                            order.status === 'delivered' ? 'text-green-600' : 
                            order.status === 'cancelled' ? 'text-red-600' : 
                            'text-blue-600'
                          }`}>
                            {t(`orders.status.${order.status}`, order.status)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-2 pt-2 border-t">
                        <p className="text-sm">
                          {order.items.length} {t("profile.items", "items")}
                        </p>
                        <Button 
                          variant="link" 
                          className="p-0 h-auto text-xs"
                          onClick={() => window.location.href = `/orders/${order.id}`}
                        >
                          {t("profile.view_details", "View details")}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}