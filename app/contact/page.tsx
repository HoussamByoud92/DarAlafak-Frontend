"use client"

import type React from "react"
import { useState } from "react"
import { Mail, Phone, MapPin, Clock, Send, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { contactApi } from "@/lib/api"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await contactApi.sendMessage({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
        type: "contact"
      })
      
      alert("تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.")
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      })
    } catch (error) {
      console.error("Error sending message:", error)
      alert("حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactInfo = [
    {
      icon: Phone,
      title: "الهاتف",
      details: ["+212 5 22 XX XX XX", "+212 6 XX XX XX XX"],
      description: "متاح من الاثنين إلى الجمعة",
    },
    {
      icon: Mail,
      title: "البريد الإلكتروني",
      details: ["info@daralnashr.ma", "support@daralnashr.ma"],
      description: "نرد خلال 24 ساعة",
    },
    {
      icon: MapPin,
      title: "العنوان",
      details: ["شارع محمد الخامس، الرباط", "المغرب 10000"],
      description: "مفتوح من 9 صباحاً إلى 6 مساءً",
    },
    {
      icon: Clock,
      title: "ساعات العمل",
      details: ["الاثنين - الجمعة: 9:00 - 18:00", "السبت: 9:00 - 13:00"],
      description: "مغلق يوم الأحد",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-[#c7184e] to-purple-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">تواصل معنا</h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            نحن هنا للإجابة على جميع استفساراتكم ومساعدتكم في العثور على الكتب المناسبة
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl text-gray-900 flex items-center gap-2">
                  <MessageCircle className="w-6 h-6 text-[#c7184e]" />
                  أرسل لنا رسالة
                </CardTitle>
                <p className="text-gray-600">املأ النموذج أدناه وسنتواصل معك في أقرب وقت ممكن</p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الأول *</label>
                      <Input
                        required
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        placeholder="أدخل اسمك الأول"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">اسم العائلة *</label>
                      <Input
                        required
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        placeholder="أدخل اسم العائلة"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني *</label>
                      <Input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="example@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">رقم الهاتف</label>
                      <Input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+212 6 XX XX XX XX"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">الموضوع *</label>
                    <Input
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="موضوع رسالتك"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">الرسالة *</label>
                    <Textarea
                      required
                      rows={6}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="اكتب رسالتك هنا..."
                      className="resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-[#c7184e] to-purple-600 hover:from-[#a01440] hover:to-purple-700 h-12"
                  >
                    {isSubmitting ? (
                      "جاري الإرسال..."
                    ) : (
                      <>
                        <Send className="w-5 h-5 ml-2" />
                        إرسال الرسالة
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">معلومات التواصل</h2>
              <p className="text-gray-600 mb-8">
                يمكنكم التواصل معنا من خلال الطرق التالية أو زيارتنا في مقرنا الرئيسي
              </p>
            </div>

            <div className="grid gap-6">
              {contactInfo.map((info, index) => {
                const IconComponent = info.icon
                return (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-[#c7184e] to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-2">{info.title}</h3>
                          <div className="space-y-1 mb-2">
                            {info.details.map((detail, idx) => (
                              <p key={idx} className="text-gray-700">
                                {detail}
                              </p>
                            ))}
                          </div>
                          <p className="text-sm text-gray-500">{info.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Additional Info */}
            <Card className="bg-gradient-to-r from-[#c7184e]/10 to-purple-100 border-none">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-3">خدمة العملاء</h3>
                <p className="text-gray-700 mb-4">فريق خدمة العملاء لدينا مستعد لمساعدتكم في:</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">استفسارات الطلبات</Badge>
                  <Badge variant="secondary">معلومات الكتب</Badge>
                  <Badge variant="secondary">الدعم التقني</Badge>
                  <Badge variant="secondary">الشكاوى والاقتراحات</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Map Section */}
        <div className="mt-16">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="text-2xl text-gray-900">موقعنا</CardTitle>
              <p className="text-gray-600">يمكنكم زيارتنا في مقرنا الرئيسي في الرباط</p>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-64 bg-gray-200 flex items-center justify-center">
                <p className="text-gray-500">خريطة الموقع</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}