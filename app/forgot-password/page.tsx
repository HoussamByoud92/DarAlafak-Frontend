"use client"

import type React from "react"

import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Mail, ArrowLeft, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setIsLoading(false)
    setIsSuccess(true)
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              {t("forgotPassword.success.title", "تم إرسال الرابط")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              {t("forgotPassword.success.message", "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني")}
            </p>
            <p className="text-sm text-gray-500">
              {t("forgotPassword.success.checkEmail", "يرجى التحقق من صندوق الوارد وصندوق الرسائل غير المرغوب فيها")}
            </p>
            <div className="space-y-3 pt-4">
              <Button
                asChild
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
              >
                <Link href="/login">{t("forgotPassword.backToLogin", "العودة إلى تسجيل الدخول")}</Link>
              </Button>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <Link href="/">{t("forgotPassword.backToHome", "العودة إلى الصفحة الرئيسية")}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
            <Mail className="w-8 h-8 text-orange-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            {t("forgotPassword.title", "نسيت كلمة المرور؟")}
          </CardTitle>
          <p className="text-gray-600 mt-2">
            {t("forgotPassword.subtitle", "أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور")}
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                type="email"
                placeholder={t("forgotPassword.emailPlaceholder", "البريد الإلكتروني")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-right"
                required
                disabled={isLoading}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {t("forgotPassword.sending", "جاري الإرسال...")}
                </div>
              ) : (
                <>
                  <Mail className="w-4 h-4 ml-2" />
                  {t("forgotPassword.sendLink", "إرسال رابط إعادة التعيين")}
                </>
              )}
            </Button>
          </form>
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="inline-flex items-center text-sm text-orange-600 hover:text-orange-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 ml-1" />
              {t("forgotPassword.backToLogin", "العودة إلى تسجيل الدخول")}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
