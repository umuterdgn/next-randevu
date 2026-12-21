import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";

const FAQ_DATA = [
  {
    q: {
      tr: "Tam Vaktinde kurulumu ne kadar sürer?",
      en: "How long does Tam Vaktinde onboarding take?",
      de: "Wie lange dauert die Einrichtung von Tam Vaktinde?",
      ru: "Сколько времени занимает настройка Tam Vaktinde?",
      ar: "كم يستغرق إعداد منصة Tam Vaktinde؟",
    },
    a: {
      tr: "Ortalama 5 dakika içinde hizmetlerinizi, çalışma saatlerinizi ve personelinizi ekleyerek özel randevu linkinizi paylaşmaya başlayabilirsiniz.",
      en: "In about 5 minutes you can add your services, working hours, and staff, then immediately share your branded booking link.",
      de: "In etwa 5 Minuten legen Sie Leistungen, Öffnungszeiten und Team an und teilen direkt Ihren eigenen Buchungslink.",
      ru: "Около 5 минут: добавьте услуги, график и мастеров, после чего сразу делитесь брендовой ссылкой записи.",
      ar: "خلال 5 دقائق تقريباً يمكنك إضافة خدماتك وساعات عملك وفريقك ومشاركة رابط الحجز المخصص فوراً.",
    },
  },
  {
    q: {
      tr: "WhatsApp AI asistanı 7/24 gerçekten otomatik randevu oluşturuyor mu?",
      en: "Does the WhatsApp AI assistant book appointments 24/7 automatically?",
      de: "Bucht der WhatsApp KI-Assistent rund um die Uhr automatisch Termine?",
      ru: "Действительно ли WhatsApp ИИ-ассистент записывает клиентов 24/7?",
      ar: "هل يقوم مساعد واتساب الذكي بحجز المواعيد تلقائياً على مدار الساعة؟",
    },
    a: {
      tr: "Evet. Meta Cloud API üzerinden işletmenizin çalışma saatlerini ve dolu slotları anlık kontrol eder, müşteriye uygun saatleri önerir ve onaylanan randevuyu doğrudan takvime işler.",
      en: "Yes. Connected via Meta Cloud API, it checks live availability, suggests open slots, and writes confirmed bookings directly to your calendar.",
      de: "Ja. Über die Meta Cloud API prüft die KI freie Zeiten live, schlägt passende Slots vor und trägt Termine direkt ein.",
      ru: "Да. Через Meta Cloud API ассистент проверяет свободные слоты в реальном времени и вносит подтверждённые записи в календарь.",
      ar: "نعم، عبر Meta Cloud API يتحقق المساعد من الأوقات المتاحة لحظياً ويقترح المواعيد المناسبة ويثبتها مباشرة في تقويمك.",
    },
  },
  {
    q: {
      tr: "Online görüşmeler için Google Meet linki otomatik mi oluşturulur?",
      en: "Are Google Meet links generated automatically for online services?",
      de: "Werden Google-Meet-Links für Online-Termine automatisch erstellt?",
      ru: "Создаются ли ссылки Google Meet автоматически для онлайн-услуг?",
      ar: "هل يتم إنشاء روابط Google Meet تلقائياً للخدمات الإلكترونية؟",
    },
    a: {
      tr: "Evet. Online, Full ve Enterprise paketlerinde Google Takvim bağlandığında online işaretli hizmetler için her randevuya özel Google Meet linki otomatik üretilir ve müşteriye gönderilir.",
      en: "Yes. On Online, Full, and Enterprise plans, connecting Google Calendar automatically creates a unique Google Meet link for every online booking.",
      de: "Ja. In den Paketen Online, Full und Enterprise wird nach Verbindung mit Google Calendar automatisch ein individueller Meet-Link erzeugt.",
      ru: "Да. На тарифах Online, Full и Enterprise после подключения Google Календаря для каждой онлайн-записи создаётся уникальная ссылка Meet.",
      ar: "نعم، في باقات Online وFull وEnterprise يتم إنشاء رابط Google Meet فريد تلقائياً لكل حجز إلكتروني فور ربط تقويم Google.",
    },
  },
  {
    q: {
      tr: "Birden fazla şubemi tek hesaptan yönetebilir miyim?",
      en: "Can I manage multiple branches from one account?",
      de: "Kann ich mehrere Filialen über ein einziges Konto steuern?",
      ru: "Могу ли я управлять несколькими филиалами из одного аккаунта?",
      ar: "هل يمكنني إدارة عدة فروع من حساب واحد؟",
    },
    a: {
      tr: "Enterprise paket ile sınırsız şube açabilir, üst çubuktaki şube seçiciden tek tıkla şubeler arasında geçiş yaparak her şubenin randevu, finans ve personel verilerini ayrı ayrı yönetebilirsiniz.",
      en: "With the Enterprise plan you can create unlimited branches and switch between them in one click, with fully isolated appointments, finance, and staff data.",
      de: "Mit Enterprise erstellen Sie unbegrenzt viele Filialen und wechseln per Klick zwischen isolierten Termin-, Finanz- und Teamdaten.",
      ru: "На тарифе Enterprise доступно неограниченное число филиалов с мгновенным переключением и раздельной отчётностью.",
      ar: "مع باقة Enterprise يمكنك إنشاء فروع غير محدودة والتنقل بينها بنقرة واحدة مع عزل كامل لبيانات كل فرع.",
    },
  },
  {
    q: {
      tr: "Finans, cari hesap ve stok düşümü nasıl çalışır?",
      en: "How do finance, customer ledgers, and stock deduction work?",
      de: "Wie funktionieren Finanzen, Kundenkonten und Lagerabzug?",
      ru: "Как работают финансы, взаиморасчёты и списание склада?",
      ar: "كيف تعمل المالية وحسابات العملاء وخصم المخزون؟",
    },
    a: {
      tr: "Bir randevu tamamlandığında ödeme alındıysa kasa/gelir kaydı, alınmadıysa müşteri carisine borç kaydı otomatik oluşur. Hizmete bağlı sarf ürünleri stoktan otomatik düşülür.",
      en: "When an appointment is completed, paid bookings log income immediately while unpaid ones create a ledger receivable. Linked service consumables are deducted from stock automatically.",
      de: "Bei Abschluss eines Termins werden Einnahmen oder offene Posten automatisch verbucht und verknüpfte Verbrauchsmaterialien vom Bestand abgezogen.",
      ru: "При завершении визита оплата сразу попадает в доходы, неоплаченный визит — в долг клиента, а расходники списываются со склада.",
      ar: "عند إتمام الموعد تُسجل المدفوعات كإيرادات وغير المدفوعة كذمم في حساب العميل، كما تُخصم المواد المستهلكة من المخزون تلقائياً.",
    },
  },
  {
    q: {
      tr: "Mobil cihazlarda uygulama gibi kullanabilir miyim?",
      en: "Can I use it like a mobile app on iOS and Android?",
      de: "Lässt sich die Plattform mobil wie eine App nutzen?",
      ru: "Можно ли пользоваться платформой на телефоне как приложением?",
      ar: "هل يمكن استخدامها كتطبيق جوال على iOS وAndroid؟",
    },
    a: {
      tr: "Evet. Mobil tarayıcıda açıldığında yerel iOS tasarım dili, alt sekme çubuğu ve kayan menüleriyle ek kurulum gerektirmeden uygulama deneyimi sunar; ana ekranınıza ekleyebilirsiniz.",
      en: "Yes. On mobile it automatically switches to a native iOS-style bottom tab bar and sheet experience that you can also add directly to your home screen.",
      de: "Ja. Mobil wechselt die Oberfläche automatisch auf eine iOS-ähnliche Tab-Bar mit Bottom-Sheets und lässt sich zum Homescreen hinzufügen.",
      ru: "Да. На смартфоне интерфейс переключается в мобильный iOS-режим с нижней панелью вкладок и плавными шторками.",
      ar: "نعم، على الجوال تتحول الواجهة تلقائياً إلى تصميم يشبه تطبيقات iOS مع شريط سفلي وقوائم منزلقة سلسة.",
    },
  },
];

export default function FaqPage() {
  const { t, lang } = useI18n();
  const [openIndex, setOpenIndex] = useState(0);

  const localizedFaqs = FAQ_DATA.map((item) => ({
    q: item.q[lang] || item.q.tr,
    a: item.a[lang] || item.a.tr,
  }));

  useSEO({
    title: `${t("faq_title")} | ${t("brand")}`,
    description: t("faq_subtitle"),
    path: "/sss",
    lang,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: localizedFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    },
  });

  return (
    <PublicLayout>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>FAQ &amp; GEO</span>
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t("faq_title")}
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            {t("faq_subtitle")}
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {localizedFaqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="card overflow-hidden p-0">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-start font-semibold text-slate-900 dark:text-white"
                >
                  <span className="text-[15px] sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 pb-5 pt-3.5 text-sm leading-relaxed text-slate-600 dark:border-white/[0.06] dark:text-slate-300">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
}
