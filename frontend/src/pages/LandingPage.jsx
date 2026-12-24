import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  Globe2,
  HeartHandshake,
  MessageSquare,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  Scissors,
  Stethoscope,
  Dumbbell,
  Car,
  Briefcase,
  BookOpen,
  Newspaper,
  UtensilsCrossed,
  Wine,
  Umbrella,
  HeartPulse,
  PawPrint,
  Trophy,
  BarChart3,
  Users,
  MailCheck,
  Clock,
  ShoppingCart,
  Repeat,
  MapPin,
} from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";
import { BLOG_ITEMS, NEWS_ITEMS, getLocalizedArticle } from "../data/contentData";

export default function LandingPage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [lookupPhone, setLookupPhone] = useState("");
  const [activeShot, setActiveShot] = useState(0);

  const productScreens = [
    {
      title: "Online Randevu & Masa Rezervasyonu",
      desc: "İnteraktif Türkçe takvim, canlı müsait saatler, işletme logosu ve restoran masa/konum seçimi.",
      url: "tamvaktinde.com.tr/kuti",
      img: "/screenshots/booking.png",
      cta: "/kuti",
    },
    {
      title: "Şifresiz Müşteri Portalı",
      desc: "Müşteriler sadece telefon numarasıyla tüm randevularını, sadakat puanlarını ve kalan süreyi takip eder.",
      url: "tamvaktinde.com.tr/randevu-sorgula",
      img: "/screenshots/portal.png",
      cta: "/randevu-sorgula",
    },
    {
      title: "Şeffaf Paketler & Kurulum",
      desc: "Fiziksel, Online, Full ve Enterprise paketleri karşılaştırın, 5 dakikada işletmenizi açın.",
      url: "tamvaktinde.com.tr/paketler",
      img: "/screenshots/pricing.png",
      cta: "/paketler",
    },
    {
      title: "Yönetim Paneli & Hızlı Kasa",
      desc: "Koyu/açık tema, POS adisyon, Z-raporu, KDV'li stok ve boş saat analitiği tek panelde.",
      url: "tamvaktinde.com.tr/login",
      img: "/screenshots/login.png",
      cta: "/login",
    },
  ];

  const featuredNews = NEWS_ITEMS.slice(0, 3).map((item) => getLocalizedArticle(item, lang));
  const featuredBlogs = BLOG_ITEMS.slice(0, 3).map((item) => getLocalizedArticle(item, lang));

  useSEO({
    title: `${t("brand")} — Online Randevu, Restoran Masa Rezervasyonu & POS Kasa Sistemi`,
    description:
      "Tam Vaktinde: 7/24 WhatsApp AI asistanı, restoran & mekan masa rezervasyonu (deniz manzaralı/teras/VIP seçimi), parçalı ödemeli Hızlı Kasa (POS) & Z-Raporu, KDV'li stok yönetimi, şifresiz müşteri portalı ve rakamla kampanya analitiği.",
    path: "/",
    lang,
    keywords:
      "online randevu sistemi, restoran masa rezervasyon sistemi, kafe rezervasyon yazılımı, whatsapp ai randevu, kuaför adisyon pos kasa, z raporu, kdv stok yönetimi, müşteri portalı randevu sorgulama, düzenli randevu, boş saat analitiği, hatay iskenderun yazılım, tam vaktinde",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Tam Vaktinde",
        url: "https://www.tamvaktinde.com.tr",
        logo: "https://www.tamvaktinde.com.tr/logo.png",
        email: "nxaglobalinfo@gmail.com",
        telephone: "+90-505-147-77-29",
        address: {
          "@type": "PostalAddress",
          addressLocality: "İskenderun",
          addressRegion: "Hatay",
          addressCountry: "TR",
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+90-505-147-77-29",
          contactType: "customer service",
          email: "nxaglobalinfo@gmail.com",
          availableLanguage: ["Turkish", "English", "German", "Russian", "Arabic"],
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Tam Vaktinde — Randevu, Rezervasyon & İşletme Yönetim Platformu",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, iOS, Android",
        url: "https://www.tamvaktinde.com.tr",
        image: "https://www.tamvaktinde.com.tr/logo.png",
        featureList: [
          "7/24 WhatsApp AI Asistanı ve Otomatik 40 Dakika Kala Hatırlatma",
          "Restoran, Kafe ve Mekanlar için Kişi Sayısı ve Konum (Deniz Manzaralı, Teras, VIP Loca) Seçimli Masa Rezervasyonu",
          "Hızlı Kasa (POS), Randevudan Tek Tıkla Adisyon, Parçalı Ödeme (Nakit+Kart+Veresiye) ve Günlük Z-Raporu",
          "Alış/Satış Fiyatlı, KDV Dahil/Hariç Hesaplamalı, Barkodlu Stok ve Net Kâr Yönetimi",
          "Şifresiz Telefon ile Randevu Sorgulama Müşteri Portalı (/randevu-sorgula)",
          "Haftalık/Aylık Düzenli Randevu Serileri ve Tek Tıkla Randevu Erteleme",
          "Boş Saatler Grafiği, Yeni/Geri Dönen Müşteri Analitiği ve Her Ayın 1'inde Otomatik Aylık Özet E-postası",
        ],
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "TRY",
          lowPrice: "10000",
          highPrice: "20000",
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Tam Vaktinde restoran ve kafeler için masa rezervasyonu destekliyor mu?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Evet. Restoran, kafe, meyhane, beach club ve etkinlik alanları masalarını kapasite (kaç kişilik), konum (Deniz Manzaralı, Teras, İç Mekan, VIP Loca) ve özellikleriyle tanımlayabilir; müşteriler tarih, saat ve kişi sayısına göre müsait masayı canlı seçebilir.",
            },
          },
          {
            "@type": "Question",
            name: "Hızlı Kasa (POS) ve KDV'li stok takibi nasıl çalışır?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Bugünün randevuları tek tıkla kasaya alınabilir, barkod okutularak perakende ürünler eklenebilir, Nakit+Kart+IBAN+Veresiye parçalı ödeme alınabilir ve gün sonu Z-Raporu çıkarılabilir. Stok modülü alış/satış fiyatı, %0-%20 KDV dahil/hariç ayrımı ve net kâr marjını otomatik hesaplar.",
            },
          },
          {
            "@type": "Question",
            name: "Müşteriler randevularını şifre olmadan nasıl sorgulayabilir?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Müşteriler tamvaktinde.com.tr/randevu-sorgula sayfasından yalnızca telefon numaralarını girerek yaklaşan ve geçmiş tüm randevularını, sadakat puanlarını görüntüleyebilir, randevularını erteleyebilir veya iptal edebilir.",
            },
          },
          {
            "@type": "Question",
            name: "Boş saat analitiği ve aylık özet e-postası nedir?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Sistem son 90 günün yoğun ve sakin saatlerini grafikte çıkarır, yeni ve geri dönen müşteri oranını hesaplar, en çok kazandıran hizmetleri sıralar ve her ayın 1'inde aylık performans özetini işletme e-postasına otomatik gönderir.",
            },
          },
        ],
      },
    ],
  });

  const stats = [
    { value: "1.200+", label: t("stats_businesses") },
    { value: "185K+", label: t("stats_appointments") },
    { value: "%64", label: t("stats_noshow") },
    { value: "%99.9", label: t("stats_uptime") },
  ];

  const sectors = [
    { icon: UtensilsCrossed, tag: "Rezervasyon", name: { tr: "Restoran & Kafe", en: "Restaurants & Cafes", de: "Restaurants & Cafés", ru: "Рестораны и кафе", ar: "المطاعم والمقاهي" } },
    { icon: Wine, tag: "Masa Seçimi", name: { tr: "Meyhane & Bistro", en: "Bistro & Lounges", de: "Bistros & Lounges", ru: "Бистро и лаунжи", ar: "البيسترو واللاونج" } },
    { icon: Umbrella, tag: "Loca / Plaj", name: { tr: "Beach Club & Otel", en: "Beach Clubs & Hotels", de: "Beach Clubs & Hotels", ru: "Бич-клабы и отели", ar: "النوادي الشاطئية والفنادق" } },
    { icon: Scissors, tag: "Randevu", name: { tr: "Kuaför & Güzellik", en: "Hair & Beauty", de: "Friseur & Beauty", ru: "Салоны красоты", ar: "الصالونات والتجميل" } },
    { icon: Stethoscope, tag: "Randevu", name: { tr: "Klinik & Diş", en: "Clinics & Dental", de: "Klinik & Zahnarzt", ru: "Клиники и медицина", ar: "العيادات والأسنان" } },
    { icon: Dumbbell, tag: "Düzenli", name: { tr: "Pilates & Spor", en: "Pilates & Fitness", de: "Pilates & Fitness", ru: "Пилатес и фитнес", ar: "البيلاتس واللياقة" } },
    { icon: HeartPulse, tag: "Online Meet", name: { tr: "Psikolog & Diyetisyen", en: "Psychologists & Dietitians", de: "Psychologen & Ernährung", ru: "Психологи и диетологи", ar: "الأطباء النفسيون والتغذية" } },
    { icon: PawPrint, tag: "Randevu", name: { tr: "Veteriner & Pet Kuaför", en: "Vet & Pet Grooming", de: "Tierarzt & Pet-Salon", ru: "Ветеринария и груминг", ar: "البيطرة والعناية بالحيوانات" } },
    { icon: Trophy, tag: "Alan / Saha", name: { tr: "Halı Saha & Tenis Kortu", en: "Sports Courts & Fields", de: "Sportplätze & Courts", ru: "Спортплощадки и корты", ar: "الملاعب الرياضية" } },
    { icon: Briefcase, tag: "Danışmanlık", name: { tr: "Danışmanlık & Hukuk", en: "Consulting & Legal", de: "Beratung & Recht", ru: "Консалтинг", ar: "الاستشارات والقانون" } },
    { icon: Car, tag: "Randevu", name: { tr: "Oto Servis & Detailing", en: "Auto & Detailing", de: "Auto & Service", ru: "Автосервис", ar: "صيانة السيارات" } },
    { icon: Building2, tag: "Enterprise", name: { tr: "Çok Şubeli Markalar", en: "Multi-Branch Chains", de: "Filialketten", ru: "Сети филиалов", ar: "السلاسل متعددة الفروع" } },
  ];

  const features = [
    {
      icon: Bot,
      color: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
      title: { tr: "7/24 WhatsApp AI Asistan", en: "24/7 WhatsApp AI Assistant", de: "24/7 WhatsApp KI-Assistent", ru: "WhatsApp ИИ-ассистент 24/7", ar: "مساعد واتساب الذكي 24/7" },
      desc: { tr: "Müşterilerinizle doğal dilde yazışır, müsait saatleri kontrol eder ve randevuyu takvime işler.", en: "Chats naturally with clients, checks live slots, and confirms appointments automatically.", de: "Antwortet natürlich, prüft freie Zeiten und bucht Termine vollautomatisch.", ru: "Общается с клиентами, проверяет слоты и записывает в календарь 24/7.", ar: "يتحدث مع العملاء، يتحقق من الأوقات المتاحة، ويثبت المواعيد تلقائياً." },
    },
    {
      icon: Video,
      color: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
      title: { tr: "Otomatik Google Meet & Takvim", en: "Auto Google Meet & Calendar", de: "Auto Google Meet & Kalender", ru: "Google Meet и Календарь", ar: "Google Meet ومزامنة التقويم" },
      desc: { tr: "Online hizmetler için anında Google Meet bağlantısı üretir, Google ve Apple Takvim ile eşitler.", en: "Generates instant Google Meet links for remote sessions and syncs Google & Apple Calendar.", de: "Erstellt sofortige Google-Meet-Links und synchronisiert Google- & Apple-Kalender.", ru: "Создаёт ссылки Google Meet и синхронизирует Google и Apple Calendar.", ar: "ينشئ روابط Google Meet فوراً ويزامن تقويم Google وApple تلقائياً." },
    },
    {
      icon: CreditCard,
      color: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
      title: { tr: "Finans, Cari & Stok Takibi", en: "Finance, Ledgers & Inventory", de: "Finanzen, Konten & Lager", ru: "Финансы, баланс и склад", ar: "المالية والحسابات والمخزون" },
      desc: { tr: "Tamamlanan her randevu otomatik gelir veya cari borç olarak işlenir, sarf stokları düşer.", en: "Every completed booking logs revenue or receivables automatically and deducts consumables.", de: "Abgeschlossene Termine werden direkt gebucht und Verbrauchsmaterialien abgezogen.", ru: "Завершённые визиты автоматически отражаются в финансах, долгах и складе.", ar: "يسجل الإيرادات والذمم ويخصم المخزون تلقائياً فور إتمام كل موعد." },
    },
    {
      icon: HeartHandshake,
      color: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
      title: { tr: "Sadakat Puanı & AI Kampanya", en: "Loyalty Points & AI Campaigns", de: "Treuepunkte & KI-Kampagnen", ru: "Лояльность и ИИ-кампании", ar: "نقاط الولاء وحملات الذكاء الاصطناعي" },
      desc: { tr: "Müşterilere otomatik ödül kodu üretin, yapay zeka ile WhatsApp ve Instagram kampanyaları hazırlayın.", en: "Issue automated reward codes and generate AI-powered WhatsApp & social campaigns.", de: "Automatische Gutscheincodes sowie KI-Kampagnentexte und Visuals per Klick.", ru: "Автопромокоды для постоянных клиентов и генерация рекламных текстов ИИ.", ar: "أكواد مكافآت تلقائية وتوليد نصوص وصور الحملات بالذكاء الاصطناعي." },
    },
    {
      icon: Building2,
      color: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
      title: { tr: "Enterprise Çoklu Şube", en: "Enterprise Multi-Branch", de: "Enterprise Filialsteuerung", ru: "Управление сетью филиалов", ar: "إدارة الفروع المتعددة" },
      desc: { tr: "Tek oturumdan tüm şubeleriniz arasında anında geçiş yapın, personel performansını kıyaslayın.", en: "Switch instantly across all branches from one dashboard and benchmark staff KPIs.", de: "Wechseln Sie sofort zwischen allen Filialen und vergleichen Sie Team-KPIs.", ru: "Переключайтесь между филиалами в один клик и сравнивайте KPI мастеров.", ar: "تنقل بين جميع فروعك فوراً وقارن أداء الموظفين من لوحة واحدة." },
    },
    {
      icon: UtensilsCrossed,
      color: "bg-orange-500/12 text-orange-600 dark:text-orange-400",
      title: {
        tr: "Restoran & İnteraktif Masa Rezervasyonu",
        en: "Restaurant & Interactive Table Reservation",
        de: "Restaurant- & Tischreservierung",
        ru: "Бронирование столиков в ресторанах",
        ar: "حجز طاولات المطاعم التفاعلي",
      },
      desc: {
        tr: "Müşteriler kişi sayısına göre Deniz Manzaralı, Teras, İç Mekan veya VIP Loca masalarını canlı müsaitlik durumuyla kendileri seçer.",
        en: "Guests pick Sea View, Terrace, Indoor, or VIP tables by party size with live slot availability.",
        de: "Gäste wählen Meerblick-, Terrassen-, Innen- oder VIP-Tische nach Personenanzahl in Echtzeit.",
        ru: "Гости сами выбирают столики с видом на море, на террасе или VIP-зоне по количеству гостей.",
        ar: "يختار الضيوف الطاولات حسب عدد الأشخاص والموقع (إطلالة بحرية، تراس، VIP) بتوفر فوري.",
      },
    },
    {
      icon: ShoppingCart,
      color: "bg-cyan-500/12 text-cyan-600 dark:text-cyan-400",
      title: {
        tr: "Hızlı Kasa (POS), Z-Raporu & KDV'li Stok",
        en: "POS Register, Z-Reports & VAT Inventory",
        de: "POS-Kasse, Z-Berichte & MwSt-Lager",
        ru: "POS-касса, Z-отчёты и склад с НДС",
        ar: "نقطة البيع POS وتقارير Z والمخزون مع الضريبة",
      },
      desc: {
        tr: "Randevudan tek tıkla adisyon, barkod okutma, Nakit+Kart+Veresiye parçalı ödeme, alış/satış KDV kırılımı ve günlük Z-Raporu.",
        en: "1-click appointment checkout, barcode scanning, split cash/card/credit payments, VAT margin tracking, and Z-reports.",
        de: "1-Klick-Kasse aus Terminen, Barcode-Scan, Split-Zahlung, MwSt-Marge und tägliche Z-Berichte.",
        ru: "Оплата из записи в 1 клик, сканер штрихкодов, смешанная оплата, расчёт НДС и Z-отчёты.",
        ar: "إغلاق الفاتورة بنقرة واحدة، ماسح الباركود، دفع مجزأ، حساب الضريبة والربح وتقارير Z اليومية.",
      },
    },
    {
      icon: Repeat,
      color: "bg-teal-500/12 text-teal-600 dark:text-teal-400",
      title: {
        tr: "Müşteri Portalı, Düzenli Randevu & Erteleme",
        en: "Client Portal, Recurring Bookings & Reschedule",
        de: "Kundenportal, Serientermine & Umbuchung",
        ru: "Клиентский портал, регулярные записи и перенос",
        ar: "بوابة العملاء والمواعيد المتكررة وإعادة الجدولة",
      },
      desc: {
        tr: "Müşteriler sadece telefon numarasıyla tüm randevularını sorgulayıp yönetir; işletmeler haftalık/aylık düzenli seri oluşturup anında erteleyebilir.",
        en: "Passwordless phone-based client portal plus weekly/monthly recurring bookings and 1-click rescheduling.",
        de: "Passwortloses Kundenportal per Telefonnummer sowie wöchentliche/monatliche Serientermine.",
        ru: "Вход в портал клиента только по телефону, регулярные серии визитов и перенос в 1 клик.",
        ar: "بوابة عملاء برقم الهاتف فقط، مع حجز مواعيد متكررة أسبوعياً/شهرياً وإعادة جدولة فورية.",
      },
    },
    {
      icon: Globe2,
      color: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
      title: { tr: "Çok Dilli SEO & GEO Altyapısı", en: "Multilingual SEO & GEO Ready", de: "Mehrsprachiges SEO & GEO", ru: "Мультиязычное SEO и GEO", ar: "جاهزية SEO وGEO بـ 5 لغات" },
      desc: { tr: "5 dilde özel işletme linki, yapılandırılmış veri ve mobil iOS deneyimiyle daha fazla müşteri çekin.", en: "Branded booking links, Schema.org data, and native-grade mobile UX in 5 languages.", de: "Eigene Buchungs-URL, Schema.org-Daten und iOS-ähnliche Mobile-UX in 5 Sprachen.", ru: "Брендовая ссылка, Schema.org и мобильный интерфейс на 5 языках.", ar: "روابط حجز مخصصة وبيانات منظمة وتجربة جوال سلسة بـ 5 لغات." },
    },
  ];

  const steps = [
    {
      num: "01",
      title: { tr: "İşletmenizi ve Hizmetlerinizi Ekleyin", en: "Add Your Business & Services", de: "Betrieb & Leistungen anlegen", ru: "Добавьте услуги и график", ar: "أضف نشاطك وخدماتك" },
      desc: { tr: "Süre, fiyat, personel ve çalışma saatlerinizi 5 dakikada tanımlayın.", en: "Configure durations, pricing, staff, and working hours in 5 minutes.", de: "Definieren Sie Dauer, Preise, Team und Öffnungszeiten in 5 Minuten.", ru: "Настройте длительность, цены, мастеров и расписание за 5 минут.", ar: "حدد المدد والأسعار والموظفين وساعات العمل خلال 5 دقائق." },
    },
    {
      num: "02",
      title: { tr: "Özel Randevu Linkini ve WhatsApp'ı Bağlayın", en: "Share Your Link & Connect WhatsApp", de: "Buchungslink & WhatsApp verbinden", ru: "Подключите ссылку и WhatsApp", ar: "شارك رابط الحجز وفعّل واتساب" },
      desc: { tr: "Instagram biyografinize özel linkinizi koyun, WhatsApp AI 7/24 müşterileri karşılasın.", en: "Place your branded link on Instagram & Google Maps while WhatsApp AI books 24/7.", de: "Link in Instagram & Google Maps einfügen, während WhatsApp KI rund um die Uhr bucht.", ru: "Разместите ссылку в соцсетях и Google Maps, а WhatsApp ИИ примет заявки 24/7.", ar: "ضع رابطك المخصص في إنستغرام وخرائط Google ودع مساعد واتساب يحجز 24/7." },
    },
    {
      num: "03",
      title: { tr: "Otomatik Hatırlatma & Gelir Artışını İzleyin", en: "Track Automated Reminders & Growth", de: "Erinnerungen & Wachstum verfolgen", ru: "Контролируйте выручку и рост", ar: "تابع التذكيرات التلقائية ونمو الإيرادات" },
      desc: { tr: "40 dakika kala hatırlatma, otomatik cari işleme ve personel KPI'larıyla büyüyün.", en: "40-minute reminders, automated ledger entries, and real-time KPI dashboards.", de: "40-Minuten-Erinnerungen, automatische Kassenbuchung und Echtzeit-KPIs.", ru: "Напоминания за 40 минут, автоучёт финансов и аналитика в реальном времени.", ar: "تذكيرات قبل 40 دقيقة ومحاسبة تلقائية وتقارير أداء لحظية." },
    },
  ];

  return (
    <PublicLayout>
      {/* Hero Section — Clean Adaptive Light & Dark Palette */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 dark:border-white/[0.08] dark:from-[#121524] dark:via-[#0E1018] dark:to-[#0B0C10]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t("hero_badge")}</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
                {t("hero_title_1")}{" "}
                <span className="bg-gradient-to-r from-[#007AFF] to-indigo-600 bg-clip-text text-transparent dark:from-sky-400 dark:to-indigo-400">
                  {t("hero_title_2")}
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {t("hero_subtitle")}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link to="/paketler" className="btn-primary gap-2 px-6 py-3.5 text-base shadow-md">
                  <span>{t("hero_cta_primary")}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/randevu-sorgula" className="btn-secondary gap-2 px-6 py-3.5 text-base">
                  <Search className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{t("nav_lookup")}</span>
                </Link>
                <Link to="/iletisim" className="btn-soft gap-2 px-6 py-3.5 text-base">
                  <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{t("hero_cta_secondary")}</span>
                </Link>
              </div>

              {/* Quick Customer Portal Phone Lookup */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = lookupPhone.trim();
                  if (!trimmed) {
                    navigate("/randevu-sorgula");
                    return;
                  }
                  navigate(`/randevu-sorgula?phone=${encodeURIComponent(trimmed)}`);
                }}
                className="mt-6 max-w-lg rounded-2xl border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-[#16181F] p-2 shadow-sm flex flex-col sm:flex-row gap-2"
              >
                <div className="relative flex-1">
                  <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    value={lookupPhone}
                    onChange={(e) => setLookupPhone(e.target.value)}
                    placeholder="Telefon numaranızla randevu sorgulayın (05XX...)"
                    className="w-full rounded-xl bg-transparent pl-10 pr-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button type="submit" className="btn-primary py-2.5 px-4 text-sm shrink-0 gap-1.5 min-h-10">
                  <Search className="h-4 w-4" />
                  <span>Sorgula</span>
                </button>
              </form>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400 sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {t("hero_trust_1")}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-indigo-500" />
                  {t("hero_trust_2")}
                </span>
                <span className="flex items-center gap-1.5">
                  <Bot className="h-4 w-4 text-sky-500" />
                  {t("hero_trust_3")}
                </span>
              </div>
            </div>

            {/* Interactive Platform Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-[26px] border border-slate-200/90 bg-white p-5 shadow-xl shadow-indigo-500/5 dark:border-white/[0.1] dark:bg-[#151822] dark:shadow-none">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-white/[0.08]">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                      <CalendarCheck2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">Tam Vaktinde Live</p>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">● WhatsApp AI Active</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    2026
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-white/[0.06] dark:bg-[#1C202E]"
                    >
                      <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
                        {s.value}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-3.5 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    <TrendingUp className="h-4 w-4" />
                    <span>+38% Online Randevu &amp; Sadakat Artışı</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sectors Strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t("sectors_title")}
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            {t("sectors_sub")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {sectors.map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.name.en}
                className="card ios-press group flex flex-col items-center justify-center p-4 text-center hover:-translate-y-1 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all duration-300"
              >
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 sm:text-sm">
                  {sec.name[lang] || sec.name.tr}
                </span>
                {sec.tag && (
                  <span className="mt-1.5 rounded-full bg-slate-100 dark:bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {sec.tag}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Data-Driven Campaigns Showcase: Kampanyanızı Tahminle Değil Rakamla Kurun */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-indigo-200/80 dark:border-indigo-500/25 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/70 dark:from-[#141726] dark:via-[#12141E] dark:to-[#101826] p-6 sm:p-10 shadow-sm">
          <div className="grid gap-8 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 dark:bg-indigo-500/20 px-3.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Veriye Dayalı Büyüme</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Kampanyanızı Tahminle Değil{" "}
                <span className="bg-gradient-to-r from-[#007AFF] to-indigo-600 bg-clip-text text-transparent dark:from-sky-400 dark:to-indigo-400">
                  Rakamla Kurun
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Hangi gün ve saatlerin dolduğunu, hangilerinin boş geçtiğini görün. Yeni gelenlerle geri dönenleri ayırın, en çok kazandıran hizmetinizi bilin.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start gap-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-4 hover:-translate-y-0.5 transition-transform">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                      Boş Saatinizi Görün
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                      Popüler gün ve saatleriniz grafikte çıkar; indiriminizi sakin saatlere koyarsınız.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-4 hover:-translate-y-0.5 transition-transform">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                      Kim Geri Geliyor Bilin
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                      Yeni ve tekrar eden müşteri oranını görün; müşteriniz size dönüyor mu, rakamla bilin.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] p-4 hover:-translate-y-0.5 transition-transform">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                    <MailCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                      Ayın Özeti Size Gelsin
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                      Plus, Pro ve Premium paketlerde her ayın ilk günü randevu sayınız, gerçekleşme oranınız ve popüler hizmetleriniz e-postanıza gelir.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Animated Live Visual Mockup */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#16181F] p-5 sm:p-6 shadow-xl shadow-indigo-500/5 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Saatlik Doluluk Haritası
                    </p>
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      Sakin Saat Fırsatı: 14:00 – 16:00
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-100 dark:bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300 animate-pulse">
                    %15 İndirim Önerisi
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
                  {[
                    { h: "10:00", pct: 72, quiet: false },
                    { h: "12:00", pct: 88, quiet: false },
                    { h: "14:00", pct: 24, quiet: true },
                    { h: "15:00", pct: 30, quiet: true },
                    { h: "17:00", pct: 92, quiet: false },
                    { h: "19:00", pct: 96, quiet: false },
                    { h: "21:00", pct: 80, quiet: false },
                  ].map((bar) => (
                    <div key={bar.h} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        className={`w-full rounded-t-xl transition-all duration-500 ${
                          bar.quiet
                            ? "bg-amber-400/90 dark:bg-amber-500/80"
                            : "bg-gradient-to-t from-indigo-600 to-sky-400"
                        }`}
                        style={{ height: `${bar.pct}%` }}
                      />
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        {bar.h}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.08]">
                  <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-500/10 p-3.5">
                    <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      Geri Dönen Müşteri
                    </p>
                    <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
                      %68
                    </p>
                  </div>
                  <div className="rounded-2xl bg-indigo-50/80 dark:bg-indigo-500/10 p-3.5">
                    <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                      Gerçekleşme Oranı
                    </p>
                    <p className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums mt-0.5">
                      %94
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules Grid */}
      <section className="border-y border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#11131A]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t("features_title")}
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
              {t("features_sub")}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title.en} className="card ios-press flex flex-col justify-between p-6">
                  <div>
                    <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${f.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {f.title[lang] || f.title.tr}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {f.desc[lang] || f.desc.tr}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real In-App Screenshots & Interactive Quick Guide */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Gerçek Uygulama Ekranları &amp; Kullanım Kılavuzu</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Tam Vaktinde İçinden Gerçek Ekranlar
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Tasarım maketi değil — canlı çalışan platformumuzdan gerçek ekran görüntüleriyle sistemi inceleyin.
            </p>
          </div>
          <Link to="/kullanim-kilavuzu" className="btn-secondary gap-2 shrink-0">
            <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Detaylı Kullanım Kılavuzu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-4 space-y-2.5">
            {productScreens.map((sc, idx) => {
              const active = idx === activeShot;
              return (
                <button
                  key={sc.title}
                  type="button"
                  onClick={() => setActiveShot(idx)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all duration-200 ${
                    active
                      ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 shadow-sm"
                      : "border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] hover:border-indigo-300 dark:hover:border-indigo-500/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        active
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {sc.title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-8">
                    {sc.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#16181F] shadow-xl shadow-slate-200/60 dark:shadow-none">
              <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#1C1F29] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <span className="rounded-lg bg-white dark:bg-[#13151C] px-3 py-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  https://{productScreens[activeShot].url}
                </span>
                <Link
                  to={productScreens[activeShot].cta}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Canlı Aç →
                </Link>
              </div>
              <div className="bg-slate-50 dark:bg-[#0B0C10]">
                <img
                  key={productScreens[activeShot].img}
                  src={productScreens[activeShot].img}
                  alt={productScreens[activeShot].title}
                  className="w-full h-auto object-cover animate-ios-fade"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t("how_title")}
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            {t("how_sub")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((st) => (
            <div key={st.num} className="card p-6">
              <span className="inline-flex rounded-xl bg-indigo-50 px-3 py-1 text-sm font-extrabold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 tabular-nums">
                {st.num}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                {st.title[lang] || st.title.tr}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {st.desc[lang] || st.desc.tr}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured News & Blog Previews (SEO + Internal Linking) */}
      <section className="border-t border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#11131A]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
          {/* News Row */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  <Newspaper className="h-4 w-4" />
                  <span>{t("nav_news")}</span>
                </div>
                <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {t("latest_news_title")}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {t("latest_news_sub")}
                </p>
              </div>
              <Link to="/haberler" className="btn-soft gap-1.5 shrink-0">
                <span>{t("view_all_news")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {featuredNews.map((art) => (
                <Link
                  key={art.slug}
                  to={`/haberler/${art.slug}`}
                  className="card ios-press group overflow-hidden p-0 flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-white/[0.04]">
                    <img
                      src={art.image}
                      alt={art.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {art.category}
                      </span>
                      <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {art.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        {art.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{art.publishedAt}</span>
                      <span>{art.readMinutes} {t("min_read")}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Blog Row */}
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <BookOpen className="h-4 w-4" />
                  <span>{t("nav_blog")}</span>
                </div>
                <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {t("latest_blog_title")}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {t("latest_blog_sub")}
                </p>
              </div>
              <Link to="/blog" className="btn-soft gap-1.5 shrink-0">
                <span>{t("view_all_blog")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {featuredBlogs.map((art) => (
                <Link
                  key={art.slug}
                  to={`/blog/${art.slug}`}
                  className="card ios-press group overflow-hidden p-0 flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-white/[0.04]">
                    <img
                      src={art.image}
                      alt={art.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                        {art.category}
                      </span>
                      <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {art.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        {art.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{art.publishedAt}</span>
                      <span>{art.readMinutes} {t("min_read")}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clean Adaptive Bottom CTA (NO dark slab in light mode!) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-indigo-200/80 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-8 text-center shadow-sm dark:border-indigo-500/25 dark:from-indigo-950/50 dark:via-[#141724] dark:to-sky-950/30 md:p-14">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t("cta_title")}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {t("cta_sub")}
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/paketler" className="btn-primary gap-2 px-7 py-3.5 text-base">
              <span>{t("cta_btn")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/sss" className="btn-secondary px-7 py-3.5 text-base">
              {t("nav_faq")}
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
