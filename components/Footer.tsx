"use client"

import { useTranslation } from "react-i18next"
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function Footer() {
  const { t } = useTranslation()

  const navigation = [
    { name: t("nav.home", "الرئيسية"), href: "/" },
    { name: t("nav.books", "الكتب"), href: "/livres" },
    { name: t("nav.authors", "المؤلفون"), href: "/auteurs" },
    { name: t("nav.blog", "المدونة"), href: "/blog" },
    { name: t("nav.about", "من نحن"), href: "/about" },
    { name: t("nav.contact", "اتصل بنا"), href: "/contact" },
  ]

  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Youtube, href: "#", label: "YouTube" },
  ]

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <Image src="/logo.png" alt="دار الآفاق المغربية" fill className="object-contain" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{t("brand.name", "دار الآفاق المغربية")}</h3>
                <p className="text-sm text-gray-400">{t("brand.tagline", "للنشر والتوزيع")}</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              {t(
                "footer.description",
                "تأسست عام 1990، دار الآفاق المغربية واحدة من أبرز المؤسسات المتخصصة في النشر والتوزيع في العالم العربي، نعمل على نشر المعرفة القانونية ودعم المؤلفين.",
              )}
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">{t("footer.navigation", "التنقل")}</h4>
            <ul className="space-y-2">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-gray-400 hover:text-white transition-colors text-sm">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">{t("footer.contact", "معلومات الاتصال")}</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-[#c7184e]" />
                <a href="tel:+212522833399" className="text-gray-400 hover:text-white transition-colors">
                  (+212) 5-22-83-33-99
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-[#c7184e]" />
                <a href="mailto:daralafak@gmail.com" className="text-gray-400 hover:text-white transition-colors">
                  daralafak@gmail.com
                </a>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-4 h-4 text-[#c7184e] mt-0.5" />
                <span className="text-gray-400">{t("footer.address", "الدار البيضاء، المغرب")}</span>
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">{t("footer.social", "تابعنا")}</h4>
            <div className="flex gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-[#c7184e] transition-colors"
                    aria-label={social.label}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                )
              })}
            </div>
            <p className="text-gray-400 text-sm">
              {t("footer.socialDesc", "تابعنا على وسائل التواصل الاجتماعي للحصول على آخر الأخبار والإصدارات.")}
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} {t("brand.name", "دار الآفاق المغربية")}.{" "}
            {t("footer.rights", "جميع الحقوق محفوظة")}.
          </p>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors">
              {t("footer.privacy", "سياسة الخصوصية")}
            </Link>
            <Link href="/terms" className="text-gray-400 hover:text-white transition-colors">
              {t("footer.terms", "شروط الاستخدام")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
