import i18n from "i18next"
import { initReactI18next } from "react-i18next"

const resources = {
  ar: {
    translation: {
      // Navigation
      nav: {
        home: "الرئيسية",
        books: "الكتب",
        authors: "المؤلفون",
        blog: "المدونة",
        about: "من نحن",
        contact: "اتصل بنا",
      },

      // Hero Section
      hero: {
        title: "اكتشف عالم المعرفة القانونية",
        subtitle: "دار الآفاق المغربية - رائدة في النشر القانوني والأكاديمي",
      },

      // Search
      search: {
        placeholder: "ابحث عن كتاب، مؤلف، أو موضوع قانوني...",
        button: "بحث",
      },

      // Sections
      sections: {
        recentBooks: "الكتب الحديثة",
        recentBooksDesc: "اكتشف أحدث إصداراتنا في المجال القانوني والأكاديمي",
        recentAuthors: "المؤلفون المميزون",
        recentAuthorsDesc: "تعرف على نخبة من أفضل المؤلفين في العلوم القانونية",
        blog: "مدونة المعرفة",
        blogDesc: "مقالات وأخبار من عالم القانون والثقافة",
        contact: "تواصل معنا",
        contactDesc: "نحن هنا للإجابة على استفساراتكم",
      },

      // Buttons
      buttons: {
        order: "اطلب الآن",
        viewAllBooks: "عرض جميع الكتب",
        viewAllAuthors: "عرض جميع المؤلفين",
        viewAllPosts: "عرض جميع المقالات",
        viewProfile: "عرض الملف الشخصي",
        readMore: "اقرأ المزيد",
        sendMessage: "إرسال الرسالة",
        contact: "اتصل بنا",
      },

      // Labels
      labels: {
        books: "كتاب",
      },

      // Form
      form: {
        firstName: "الاسم الأول",
        lastName: "اسم العائلة",
        email: "البريد الإلكتروني",
        phone: "رقم الهاتف",
        message: "رسالتك",
      },

      // Brand
      brand: {
        name: "دار الآفاق المغربية",
        tagline: "للنشر والتوزيع",
      },

      // Auth
      auth: {
        login: "تسجيل الدخول",
        register: "إنشاء حساب",
        logout: "تسجيل الخروج",
        profile: "الملف الشخصي",
        orders: "طلباتي",
      },

      // Footer
      footer: {
        description:
          "تأسست عام 1990، دار الآفاق المغربية واحدة من أبرز المؤسسات المتخصصة في النشر والتوزيع في العالم العربي، نعمل على نشر المعرفة القانونية ودعم المؤلفين.",
        navigation: "التنقل",
        contact: "معلومات الاتصال",
        social: "تابعنا",
        socialDesc: "تابعنا على وسائل التواصل الاجتماعي للحصول على آخر الأخبار والإصدارات.",
        rights: "جميع الحقوق محفوظة",
        privacy: "سياسة الخصوصية",
        terms: "شروط الاستخدام",
        address: "الدار البيضاء، المغرب",
      },

       "profile": {
        "my_account": "حسابي",
        "manage_account": "إدارة حسابك ومشاهدة طلباتك",
        "profile": "الملف الشخصي",
        "orders": "الطلبات",
        "first_name": "الاسم الأول",
        "last_name": "الاسم الأخير",
        "email": "البريد الإلكتروني",
        "phone": "الهاتف",
        "address": "العنوان",
        "city": "المدينة",
        "postal_code": "الرمز البريدي",
        "country": "البلد",
        "updated": "تم التحديث",
        "updated_success": "تم تحديث ملفك الشخصي بنجاح",
        "loading_orders": "جاري تحميل الطلبات...",
        "no_orders": "ليس لديك أي طلبات سابقة",
        "order": "طلب",
        "items": "منتجات",
        "view_details": "عرض التفاصيل"
      },
      "orders": {
        "status": {
          "pending": "قيد الانتظار",
          "processing": "قيد المعالجة",
          "shipped": "تم الشحن",
          "delivered": "تم التوصيل",
          "cancelled": "ملغى"
        }
      }
    },
  },
  fr: {
    translation: {
      // Navigation
      nav: {
        home: "Accueil",
        books: "Livres",
        authors: "Auteurs",
        blog: "Blog",
        about: "À propos",
        contact: "Contact",
      },

      // Hero Section
      hero: {
        title: "Découvrez le monde du savoir juridique",
        subtitle: "Dar Al-Afaq Al-Maghribiya - Leader dans l'édition juridique et académique",
      },

      // Search
      search: {
        placeholder: "Rechercher un livre, auteur ou sujet juridique...",
        button: "Rechercher",
      },

      // Sections
      sections: {
        recentBooks: "Livres récents",
        recentBooksDesc: "Découvrez nos dernières publications dans le domaine juridique et académique",
        recentAuthors: "Auteurs distingués",
        recentAuthorsDesc: "Rencontrez une sélection des meilleurs auteurs en sciences juridiques",
        blog: "Blog du savoir",
        blogDesc: "Articles et actualités du monde du droit et de la culture",
        contact: "Contactez-nous",
        contactDesc: "Nous sommes là pour répondre à vos questions",
      },

      // Buttons
      buttons: {
        order: "Commander maintenant",
        viewAllBooks: "Voir tous les livres",
        viewAllAuthors: "Voir tous les auteurs",
        viewAllPosts: "Voir tous les articles",
        viewProfile: "Voir le profil",
        readMore: "Lire plus",
        sendMessage: "Envoyer le message",
        contact: "Contactez-nous",
      },

      // Labels
      labels: {
        books: "livre",
      },

      // Form
      form: {
        firstName: "Prénom",
        lastName: "Nom de famille",
        email: "Email",
        phone: "Téléphone",
        message: "Votre message",
      },

      // Brand
      brand: {
        name: "Dar Al-Afaq Al-Maghribiya",
        tagline: "Édition et distribution",
      },

      // Auth
      auth: {
        login: "Se connecter",
        register: "Créer un compte",
        logout: "Se déconnecter",
        profile: "Profil",
        orders: "Mes commandes",
      },

      // Footer
      footer: {
        description:
          "Fondée en 1990, Dar Al-Afaq Al-Maghribiya est l'une des institutions les plus importantes spécialisées dans l'édition et la distribution dans le monde arabe, nous travaillons à diffuser les connaissances juridiques et à soutenir les auteurs.",
        navigation: "Navigation",
        contact: "Informations de contact",
        social: "Suivez-nous",
        socialDesc: "Suivez-nous sur les réseaux sociaux pour les dernières nouvelles et publications.",
        rights: "Tous droits réservés",
        privacy: "Politique de confidentialité",
        terms: "Conditions d'utilisation",
        address: "Casablanca, Maroc",
      },
    },
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: "ar", // default language
  fallbackLng: "ar",
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
