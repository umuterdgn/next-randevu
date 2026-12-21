import { Link } from "react-router-dom";
import { Building2, Check, Globe, Shield, Store } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";

export default function PricingPage() {
  const { t, lang } = useI18n();

  useSEO({
    title: `${t("pricing_title")} | ${t("brand")}`,
    description: t("pricing_subtitle"),
    path: "/paketler",
    lang,
  });

  const plans = [
    {
      id: "physical",
      icon: Store,
      name: { tr: "Fiziksel", en: "Physical", de: "Vor-Ort", ru: "Физический", ar: "الباقة الحضورية" },
      price: "₺10.000",
      desc: { tr: "Salonlar, klinikler ve fiziksel işletmeler için", en: "For salons, clinics, and brick-and-mortar venues", de: "Für Salons, Kliniken und lokale Betriebe", ru: "Для салонов, клиник и офлайн-точек", ar: "للصالونات والعيادات والمقرات الحضورية" },
      features: {
        tr: ["Sınırsız Randevu & Müşteri", "7/24 WhatsApp AI Asistan", "40 Dk Önce Otomatik Hatırlatma", "Finans, Cari & Stok Takibi", "Sadakat Puanı & Ödül Sistemi"],
        en: ["Unlimited Bookings & Clients", "24/7 WhatsApp AI Assistant", "Automated 40-Min Reminders", "Finance, Ledger & Inventory", "Loyalty Points & Rewards"],
        de: ["Unbegrenzte Termine & Kunden", "24/7 WhatsApp KI-Assistent", "Automatische Erinnerungen", "Finanzen, Konten & Lager", "Treuepunkte & Gutscheine"],
        ru: ["Безлимит записей и клиентов", "WhatsApp ИИ-ассистент 24/7", "Напоминания за 40 минут", "Финансы, баланс и склад", "Программа лояльности"],
        ar: ["مواعيد وعملاء غير محدودين", "مساعد واتساب الذكي 24/7", "تذكيرات تلقائية قبل 40 دقيقة", "المالية والحسابات والمخزون", "نقاط الولاء والمكافآت"],
      },
      href: "https://www.nxa.com.tr/urunler",
    },
    {
      id: "online",
      icon: Globe,
      name: { tr: "Online", en: "Online", de: "Online", ru: "Онлайн", ar: "الباقة الإلكترونية" },
      price: "₺15.000",
      desc: { tr: "Danışmanlar, koçlar ve online hizmet verenler", en: "For consultants, coaches, and remote services", de: "Für Berater, Coaches und Online-Services", ru: "Для консультантов и онлайн-услуг", ar: "للمستشارين والمدربين والخدمات عن بُعد" },
      features: {
        tr: ["Fiziksel Paket Tüm Özellikler", "Otomatik Google Meet Linki", "Google & Apple Takvim Senkron", "AI Kampanya & Görsel Üretimi", "Özel İşletme Web Sayfası"],
        en: ["All Physical Plan Features", "Automated Google Meet Links", "Google & Apple Calendar Sync", "AI Campaign & Visual Studio", "Branded Public Booking Page"],
        de: ["Alle Vor-Ort-Funktionen", "Automatische Google-Meet-Links", "Google & Apple Kalender-Sync", "KI-Kampagnen & Visuals", "Eigene Buchungsseite"],
        ru: ["Всё из тарифа Физический", "Автоссылки Google Meet", "Синхронизация Google и Apple", "ИИ-кампании и баннеры", "Брендовая страница записи"],
        ar: ["جميع مزايا الباقة الحضورية", "روابط Google Meet تلقائية", "مزامنة تقويم Google وApple", "توليد الحملات والصور بالذكاء الاصطناعي", "صفحة حجز مخصصة باسم علامتك"],
      },
      href: "https://www.nxa.com.tr/urunler",
    },
    {
      id: "full",
      icon: Shield,
      popular: true,
      name: { tr: "Full", en: "Full", de: "Full", ru: "Full", ar: "الباقة الشاملة" },
      price: "₺20.000",
      desc: { tr: "Büyüyen ekipler ve yüksek hacimli işletmeler", en: "For growing teams and high-volume businesses", de: "Für wachsende Teams mit hohem Buchungsvolumen", ru: "Для растущих команд и высокого потока", ar: "للفرق المتنامية والأعمال عالية الطلب" },
      features: {
        tr: ["Online + Fiziksel Tüm Özellikler", "Personel & Kasiyer Yönetimi", "Personel Ciro & Prim Analizi", "CSV Toplu Müşteri Aktarımı", "Öncelikli Teknik Destek"],
        en: ["All Online + Physical Features", "Staff & Cashier Role Management", "Staff Revenue & KPI Analytics", "Bulk CSV Contact Import", "Priority Technical Support"],
        de: ["Alle Online- & Vor-Ort-Features", "Team- & Kassiererverwaltung", "Umsatz- & KPI-Analysen je Team", "CSV-Kundenimport", "Priorisierter Support"],
        ru: ["Все функции Онлайн + Офлайн", "Управление мастерами и кассирами", "Аналитика выручки персонала", "Массовый импорт CSV", "Приоритетная поддержка"],
        ar: ["جميع المزايا الحضورية والإلكترونية", "إدارة الموظفين والكاشير", "تحليل إيرادات وأداء الموظفين", "استيراد العملاء عبر CSV", "دعم فني بأولوية قصوى"],
      },
      href: "https://www.nxa.com.tr/urunler",
    },
    {
      id: "enterprise",
      icon: Building2,
      name: { tr: "Enterprise", en: "Enterprise", de: "Enterprise", ru: "Enterprise", ar: "باقة المؤسسات" },
      price: { tr: "Özel Teklif", en: "Custom", de: "Individuell", ru: "По запросу", ar: "عرض مخصص" },
      desc: { tr: "Çok şubeli zincirler ve kurumsal markalar", en: "For multi-branch chains and franchises", de: "Für Filialketten und Franchise-Marken", ru: "Для сетей филиалов и франшиз", ar: "للسلاسل متعددة الفروع والفرنشايز" },
      features: {
        tr: ["Full Paket Tüm Özellikler", "Sınırsız Şube & Merkezi Geçiş", "Şube Bazlı İzole Raporlama", "Özel API & SSO Entegrasyonu", "Özel Müşteri Temsilcisi & SLA"],
        en: ["All Full Plan Features", "Unlimited Branches & Instant Switch", "Branch-Isolated Reporting", "Custom API & SSO Integrations", "Dedicated Account Manager & SLA"],
        de: ["Alle Full-Funktionen", "Unbegrenzte Filialen & Wechsel", "Filialbezogenes Reporting", "Individuelle API & SSO", "Eigener Ansprechpartner & SLA"],
        ru: ["Все функции тарифа Full", "Безлимит филиалов и переключение", "Изолированная отчётность", "Индивидуальное API и SSO", "Персональный менеджер и SLA"],
        ar: ["جميع مزايا الباقة الشاملة", "فروع غير محدودة وتنقل فوري", "تقارير معزولة لكل فرع", "تكامل API وSSO مخصص", "مدير حساب خاص واتفاقية SLA"],
      },
      isContact: true,
    },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t("pricing_title")}
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            {t("pricing_subtitle")}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((p) => {
            const Icon = p.icon;
            const displayPrice = typeof p.price === "string" ? p.price : p.price[lang] || p.price.tr;
            return (
              <div
                key={p.id}
                className={`card relative flex flex-col justify-between p-6 ${
                  p.popular
                    ? "ring-2 ring-indigo-600 dark:ring-indigo-400"
                    : ""
                }`}
              >
                <div>
                  {p.popular && (
                    <span className="mb-4 inline-block rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white">
                      {t("pricing_popular")}
                    </span>
                  )}
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {p.name[lang] || p.name.tr}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {p.desc[lang] || p.desc.tr}
                  </p>

                  <div className="my-6 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {displayPrice}
                    </span>
                    {typeof p.price === "string" && (
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {t("pricing_year")}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                    {(p.features[lang] || p.features.tr).map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {p.isContact ? (
                    <Link to="/iletisim" className="btn-secondary w-full">
                      {t("pricing_contact")}
                    </Link>
                  ) : (
                    <a
                      href={p.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full ${p.popular ? "btn-primary" : "btn-secondary"}`}
                    >
                      {t("pricing_buy")}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
}
