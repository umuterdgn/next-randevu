import { Link } from "react-router-dom";
import { Award, Cpu, Globe, ShieldCheck, Users, Zap, ArrowRight } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";

export default function AboutPage() {
  const { t, lang } = useI18n();

  useSEO({
    title: `${t("about_title")} | ${t("brand")}`,
    description: t("about_subtitle"),
    path: "/hakkimizda",
    lang,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: `${t("about_title")} - Tam Vaktinde`,
      url: "https://www.tamvaktinde.com.tr/hakkimizda",
    },
  });

  const pillars = [
    { icon: Cpu, title: { tr: "Yapay Zeka Odaklı Mimari", en: "AI-First Architecture", de: "KI-First-Architektur", ru: "ИИ-архитектура", ar: "بنية تعتمد على الذكاء الاصطناعي" }, desc: { tr: "WhatsApp AI asistanı, kampanya metni ve görsel üretimi tek merkezde.", en: "WhatsApp AI concierge, marketing copy, and visuals unified.", de: "WhatsApp-KI, Kampagnentexte und Visuals in einer Plattform.", ru: "WhatsApp ИИ, генерация кампаний и визуалов в одном окне.", ar: "مساعد واتساب الذكي وتوليد الحملات في منصة واحدة." } },
    { icon: ShieldCheck, title: { tr: "KVKK, GDPR & Çoklu Kiracı İzolasyonu", en: "GDPR & Tenant Isolation", de: "DSGVO & Mandantentrennung", ru: "Изоляция данных и безопасность", ar: "الخصوصية وعزل البيانات" }, desc: { tr: "Her işletmenin verisi izole edilir; JWT, rol bazlı erişim ve SSL ile korunur.", en: "Strict per-tenant data isolation protected by JWT, RBAC, and SSL.", de: "Strikte Mandantentrennung mit JWT, Rollenrechten und SSL.", ru: "Строгая изоляция данных каждого бизнеса, JWT, роли и SSL.", ar: "عزل كامل لبيانات كل نشاط مع حماية JWT والصلاحيات وSSL." } },
    { icon: Globe, title: { tr: "5 Dilde Global Erişim", en: "Global 5-Language Support", de: "Global in 5 Sprachen", ru: "Поддержка 5 языков", ar: "دعم عالمي بـ 5 لغات" }, desc: { tr: "Türkçe, İngilizce, Almanca, Rusça ve Arapça (RTL) ile uluslararası müşterilere hazır.", en: "Turkish, English, German, Russian, and Arabic (RTL) out of the box.", de: "Türkisch, Englisch, Deutsch, Russisch und Arabisch (RTL).", ru: "Турецкий, английский, немецкий, русский и арабский (RTL).", ar: "التركية والإنجليزية والألمانية والروسية والعربية (RTL)." } },
    { icon: Zap, title: { tr: "Hızlı Kurulum & Mobil iOS Deneyimi", en: "5-Min Setup & iOS-Grade Mobile", de: "5-Min.-Setup & iOS-Mobile-UX", ru: "Запуск за 5 минут и iOS UX", ar: "إعداد سريع وتجربة جوال فائقة" }, desc: { tr: "Ek uygulama indirmeden mobil tarayıcıda iOS uygulaması akıcılığı.", en: "Native iOS-like fluidity directly in the mobile browser.", de: "Flüssige iOS-App-Bedienung direkt im mobilen Browser.", ru: "Плавность нативного iOS-приложения прямо в браузере.", ar: "سلاسة تطبيقات iOS مباشرة من متصفح الجوال." } },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Award className="h-3.5 w-3.5" />
            <span>NXA Technology Ecosystem</span>
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t("about_title")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {t("about_subtitle")}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="card p-7">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {t("about_mission_title")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {t("about_mission_desc")}
            </p>
          </div>
          <div className="card p-7">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {t("about_vision_title")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {t("about_vision_desc")}
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title.en} className="card p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {p.title[lang] || p.title.tr}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {p.desc[lang] || p.desc.tr}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 card flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t("cta_title")}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t("cta_sub")}</p>
            </div>
          </div>
          <Link to="/iletisim" className="btn-primary gap-2 shrink-0">
            <span>{t("nav_contact")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
