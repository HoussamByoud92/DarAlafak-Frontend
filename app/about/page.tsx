"use client"

import { useTranslation } from "react-i18next"
import { BookOpen, Users, Award, Globe, Target, Eye, Heart } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import Image from "next/image"

export default function AboutPage() {
  const { t } = useTranslation()

  const stats = [
    { icon: BookOpen, label: "كتاب منشور", value: "500+" },
    { icon: Users, label: "مؤلف", value: "100+" },
    { icon: Award, label: "جائزة", value: "25+" },
    { icon: Globe, label: "دولة", value: "15+" },
  ]

  const services = [
    {
      title: "نشر وتوزيع الكتاب القانوني",
      description: "نتخصص في نشر وتوزيع الكتب القانونية عالية الجودة",
      icon: BookOpen,
    },
    {
      title: "توزيع المجلات العلمية",
      description: "توزيع المجلات العلمية الصادرة عن مختلف المؤسسات والهيئات بالمغرب في مجال العلوم القانونية",
      icon: Users,
    },
    {
      title: "التوزيع الحصري",
      description: "لدينا عقود النشر والتوزيع الحصري لعدد من الكتب والمجلات المتخصصة",
      icon: Award,
    },
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{t("nav.about", "من نحن")}</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          دار الآفاق المغربية - رائدة في النشر القانوني والأكاديمي منذ عام 1990
        </p>
      </div>

      {/* Hero Image */}
      <div className="relative h-96 rounded-2xl overflow-hidden mb-12 bg-gradient-to-r from-[#c7184e] to-[#a01440]">
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <Image src="/logo.png" alt="دار الآفاق المغربية" fill className="object-contain" />
            </div>
            <h2 className="text-3xl font-bold mb-4">رؤيتنا</h2>
            <p className="text-xl max-w-2xl">
              أن نكون روّادًا في صناعة النشر، ونساهم في بناء مجتمع معرفي واعٍ، من خلال تقديم محتوى ذي جودة عالية وتوزيع
              فعال يصل إلى جميع أنحاء العالم العربي وخارجه.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="w-16 h-16 bg-gradient-to-r from-[#c7184e] to-[#a01440] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</h3>
                <p className="text-gray-600">{stat.label}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <Eye className="w-8 h-8 text-[#c7184e]" />
            قصتنا
          </h2>
          <div className="space-y-4 text-gray-600 leading-relaxed">
            <p>
              تأسست دار الآفاق المغربية عام 1990، ومنذ ذلك الحين أصبحت واحدة من أبرز المؤسسات المتخصصة في النشر والتوزيع
              في العالم العربي. نعمل بشغف والتزام على نشر المعرفة، ودعم المؤلفين، وتوفير محتوى ثقافي وتعليمي متميز يلبي
              احتياجات القرّاء.
            </p>
            <p>
              على مدار أكثر من 30 عاماً، نشرنا مئات الكتب في المجال القانوني والأكاديمي، ونفتخر بشراكتنا مع أفضل المؤلفين
              والباحثين في العالم العربي. نحن متخصصون في نشر وتوزيع الكتب القانونية والمجلات العلمية.
            </p>
            <p>
              اليوم، نواصل مسيرتنا في عصر رقمي جديد، حيث نقدم كتبنا في صيغ مختلفة لتلبية احتياجات القراء المعاصرين، مع
              الحفاظ على جودة المحتوى والإخراج التي اشتهرنا بها.
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <Target className="w-8 h-8 text-[#c7184e]" />
            رسالتنا
          </h2>
          <div className="space-y-4 text-gray-600 leading-relaxed">
            <p>
              نشر الثقافة والمعرفة من خلال إنتاج كتب متميزة، ورعاية الإبداع في المجال القانوني، وتوسيع دائرة التوزيع
              لتصل إلى كل قارئ باحث عن المعلومة.
            </p>
            <p>
              نؤمن بأن الكتاب هو أساس التقدم الحضاري، ولذلك نعمل على توفير محتوى متخصص يلبي احتياجات الأساتذة والباحثين
              والطلبة في مجال العلوم القانونية.
            </p>
            <p>
              كما نلتزم بمعايير الجودة العالية في جميع مراحل الإنتاج، من اختيار المخطوطات إلى الطباعة والتوزيع، لضمان
              وصول أفضل المنتجات إلى قرائنا الكرام.
            </p>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-8 flex items-center justify-center gap-3">
          <Heart className="w-8 h-8 text-[#c7184e]" />
          خدماتنا
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="w-16 h-16 bg-[#c7184e]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-[#c7184e]" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
                  <p className="text-gray-600">{service.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Values */}
      <div className="bg-gray-50 rounded-2xl p-8">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">قيمنا</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-[#c7184e] rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">الجودة</h3>
            <p className="text-gray-600">نلتزم بأعلى معايير الجودة في اختيار وإنتاج ونشر الكتب القانونية</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-[#a01440] rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">التخصص</h3>
            <p className="text-gray-600">نركز على المجال القانوني والأكاديمي لتقديم محتوى متخصص عالي الجودة</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-[#8b1139] rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">التميز</h3>
            <p className="text-gray-600">نسعى للتميز في كل ما نقوم به لخدمة المؤلفين والقراء والباحثين</p>
          </div>
        </div>
      </div>
    </div>
  )
}
