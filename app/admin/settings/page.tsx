"use client"

import { useState } from "react"
import { Save, Upload, Globe, Phone, Palette, Shield, Bell, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    // General Settings
    siteName: "دار الآفاق المغربية",
    siteDescription: "دار نشر متخصصة في الكتب القانونية والأكاديمية",
    siteUrl: "https://daralafaq.ma",
    language: "ar",
    timezone: "Africa/Casablanca",

    // Contact Information
    email: "daralafak@gmail.com",
    phone: "(+212) 5-22-83-33-99",
    address: "الدار البيضاء، المملكة المغربية",

    // Social Media
    facebook: "https://facebook.com/daralafaq",
    twitter: "https://twitter.com/daralafaq",
    instagram: "https://instagram.com/daralafaq",

    // Appearance
    primaryColor: "#c7184e",
    secondaryColor: "#a01440",
    logo: "/logo.png",

    // Notifications
    emailNotifications: true,
    orderNotifications: true,
    messageNotifications: true,

    // Security
    twoFactorAuth: false,
    sessionTimeout: "30",

    // Business
    currency: "MAD",
    taxRate: "20",
    shippingFee: "50",
  })

  const handleSave = () => {
    console.log("Saving settings:", settings)
    // TODO: Implement API call to save settings
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setSettings((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إعدادات النظام</h1>
          <p className="text-gray-600">إدارة إعدادات الموقع والنظام</p>
        </div>
        <Button onClick={handleSave} className="bg-gradient-to-r from-[#c7184e] to-[#a01440]">
          <Save className="w-4 h-4 ml-2" />
          حفظ التغييرات
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general">عام</TabsTrigger>
          <TabsTrigger value="contact">الاتصال</TabsTrigger>
          <TabsTrigger value="appearance">المظهر</TabsTrigger>
          <TabsTrigger value="notifications">الإشعارات</TabsTrigger>
          <TabsTrigger value="security">الأمان</TabsTrigger>
          <TabsTrigger value="business">الأعمال</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#c7184e]" />
                الإعدادات العامة
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>اسم الموقع</Label>
                  <Input value={settings.siteName} onChange={(e) => handleInputChange("siteName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>رابط الموقع</Label>
                  <Input value={settings.siteUrl} onChange={(e) => handleInputChange("siteUrl", e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>وصف الموقع</Label>
                <Textarea
                  value={settings.siteDescription}
                  onChange={(e) => handleInputChange("siteDescription", e.target.value)}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>اللغة الافت��اضية</Label>
                  <Select value={settings.language} onValueChange={(value) => handleInputChange("language", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ar">العربية</SelectItem>
                      <SelectItem value="fr">الفرنسية</SelectItem>
                      <SelectItem value="en">الإنجليزية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>المنطقة الزمنية</Label>
                  <Select value={settings.timezone} onValueChange={(value) => handleInputChange("timezone", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Casablanca">الدار البيضاء</SelectItem>
                      <SelectItem value="Africa/Cairo">القاهرة</SelectItem>
                      <SelectItem value="Asia/Dubai">دبي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Settings */}
        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-[#c7184e]" />
                معلومات الاتصال
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>البريد الإلكتروني</Label>
                  <Input
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>رقم الهاتف</Label>
                  <Input value={settings.phone} onChange={(e) => handleInputChange("phone", e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>العنوان</Label>
                <Textarea
                  value={settings.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">وسائل التواصل الاجتماعي</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>فيسبوك</Label>
                    <Input value={settings.facebook} onChange={(e) => handleInputChange("facebook", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>تويتر</Label>
                    <Input value={settings.twitter} onChange={(e) => handleInputChange("twitter", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>إنستغرام</Label>
                    <Input
                      value={settings.instagram}
                      onChange={(e) => handleInputChange("instagram", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#c7184e]" />
                إعدادات المظهر
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>اللون الأساسي</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => handleInputChange("primaryColor", e.target.value)}
                      className="w-12 h-10 rounded border"
                    />
                    <Input
                      value={settings.primaryColor}
                      onChange={(e) => handleInputChange("primaryColor", e.target.value)}
                      placeholder="#c7184e"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>اللون الثانوي</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={settings.secondaryColor}
                      onChange={(e) => handleInputChange("secondaryColor", e.target.value)}
                      className="w-12 h-10 rounded border"
                    />
                    <Input
                      value={settings.secondaryColor}
                      onChange={(e) => handleInputChange("secondaryColor", e.target.value)}
                      placeholder="#a01440"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>شعار الموقع</Label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 border rounded-lg flex items-center justify-center bg-gray-50">
                    <img src={settings.logo || "/placeholder.svg"} alt="Logo" className="w-12 h-12 object-contain" />
                  </div>
                  <Button variant="outline">
                    <Upload className="w-4 h-4 ml-2" />
                    رفع شعار جديد
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#c7184e]" />
                إعدادات الإشعارات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>إشعارات البريد الإلكتروني</Label>
                    <p className="text-sm text-gray-600">تلقي إشعارات عبر البريد الإلكتروني</p>
                  </div>
                  <Switch
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => handleInputChange("emailNotifications", checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>إشعارات الطلبات</Label>
                    <p className="text-sm text-gray-600">تلقي إشعارات عند وصول طلبات جديدة</p>
                  </div>
                  <Switch
                    checked={settings.orderNotifications}
                    onCheckedChange={(checked) => handleInputChange("orderNotifications", checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>إشعارات الرسائل</Label>
                    <p className="text-sm text-gray-600">تلقي إشعارات عند وصول رسائل جديدة</p>
                  </div>
                  <Switch
                    checked={settings.messageNotifications}
                    onCheckedChange={(checked) => handleInputChange("messageNotifications", checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#c7184e]" />
                إعدادات الأمان
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>المصادقة الثنائية</Label>
                    <p className="text-sm text-gray-600">تفعيل المصادقة الثنائية لحماية إضافية</p>
                  </div>
                  <Switch
                    checked={settings.twoFactorAuth}
                    onCheckedChange={(checked) => handleInputChange("twoFactorAuth", checked)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>مهلة انتهاء الجلسة (بالدقائق)</Label>
                  <Input
                    type="number"
                    value={settings.sessionTimeout}
                    onChange={(e) => handleInputChange("sessionTimeout", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Settings */}
        <TabsContent value="business">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#c7184e]" />
                إعدادات الأعمال
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label>العملة</Label>
                  <Select value={settings.currency} onValueChange={(value) => handleInputChange("currency", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MAD">درهم مغربي (MAD)</SelectItem>
                      <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                      <SelectItem value="EUR">يورو (EUR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>معدل الضريبة (%)</Label>
                  <Input
                    type="number"
                    value={settings.taxRate}
                    onChange={(e) => handleInputChange("taxRate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>رسوم الشحن (د.م)</Label>
                  <Input
                    type="number"
                    value={settings.shippingFee}
                    onChange={(e) => handleInputChange("shippingFee", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
