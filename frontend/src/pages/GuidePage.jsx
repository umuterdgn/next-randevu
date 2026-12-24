import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Calendar,
  Search,
  ShoppingCart,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  UtensilsCrossed,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";

const GUIDE_CHAPTERS = [
  {
    id: "booking",
    badge: "Adım 1 • Müşteri Deneyimi",
    title: "Online Randevu & Restoran Masa Rezervasyonu",
    subtitle:
      "Müşterileriniz işletmenize özel linkten (tamvaktinde.com.tr/isletmeniz) 30 saniyede randevu veya masa rezervasyonu alır.",
    url: "https://www.tamvaktinde.com.tr/kuti",
    screenshot: "/screenshots/booking.png",
    icon: Calendar,
    steps: [
      "Randevu işletmelerinde hizmet seçilir; restoran/kafe işletmelerinde kişi sayısı ve konum (Deniz Manzaralı, Teras, İç Mekan, VIP Loca) seçilir.",
      "İnteraktif Türkçe takvimden gün seçildiğinde dolu ve geçmiş saatler otomatik kilitlenir, sadece gerçek müsait saatler ve masalar açılır.",
      "Müşteri ad-soyad ve telefonunu girip onayladığında WhatsApp üzerinden otomatik bilgilendirme ve randevu takip linki gider.",
    ],
    ctaLabel: "Canlı Randevu Ekranını Gör",
    ctaTo: "/kuti",
  },
  {
    id: "portal",
    badge: "Adım 2 • Şifresiz Takip",
    title: "Telefon Numarasıyla Müşteri Portalı",
    subtitle:
      "Müşterileriniz şifre hatırlamak zorunda kalmadan sadece telefon numaralarını girerek tüm randevularını yönetebilir.",
    url: "https://www.tamvaktinde.com.tr/randevu-sorgula",
    screenshot: "/screenshots/portal.png",
    icon: Search,
    steps: [
      "Ana ekrandan veya üst menüden 'Randevu Sorgula' sayfasına girilir.",
      "Telefon numarası yazıldığında yaklaşan, geçmiş ve iptal edilen tüm randevular ile sadakat puanları özet kartlarda listelenir.",
      "Müşteri tek tıkla randevu detayına gidip Google/Apple Takvim'e ekleyebilir, saatini erteleyebilir veya iptal edebilir.",
    ],
    ctaLabel: "Müşteri Portalını Dene",
    ctaTo: "/randevu-sorgula",
  },
  {
    id: "panel",
    badge: "Adım 3 • İşletme Paneli, POS & Stok",
    title: "Hızlı Kasa (POS), Z-Raporu, KDV'li Stok & Analitik",
    subtitle:
      "Yönetim panelinden bugünün randevularını tek tıkla adisyona alın, parçalı ödeme tahsil edin ve boş saatlerinizi grafikte görün.",
    url: "https://www.tamvaktinde.com.tr/login",
    screenshot: "/screenshots/login.png",
    icon: ShoppingCart,
    steps: [
      "Hızlı Kasa (POS): Bugünün randevusunu tek tıkla kasaya çekin, barkod okutup ürün ekleyin, Nakit + Kart + IBAN + Veresiye (Cari) parçalı tahsilat yapın.",
      "KDV'li Stok Yönetimi: Alış fiyatı, satış fiyatı, KDV dahil/hariç (%0-%20) ve birim net kâr marjını otomatik takip edin.",
      "Rakamla Kampanya & Aylık Özet: Sakin/boş saatlerinizi grafikte görüp kampanya kurun; her ayın 1'inde aylık performans özetiniz e-postanıza gelsin.",
    ],
    ctaLabel: "Yönetim Paneline Giriş Yap",
    ctaTo: "/login",
  },
  {
    id: "pricing",
    badge: "Adım 4 • Paket Seçimi & Kurulum",
    title: "5 Dakikada Başlangıç & Esnek Paketler",
    subtitle:
      "Fiziksel, Online, Full (Pro) ve Enterprise (Çoklu Şube) paketlerinden işletmenize uygun olanı seçip aynı gün yayına alın.",
    url: "https://www.tamvaktinde.com.tr/paketler",
    screenshot: "/screenshots/pricing.png",
    icon: BarChart3,
    steps: [
      "İşletme türünüzü (Randevu, Rezervasyon veya Hibrit) belirleyin — panel menünüz sektörünüze göre sadeleşir.",
      "Çalışma saatlerinizi, hizmetlerinizi veya restoran masalarınızı ekleyin.",
      "WhatsApp AI asistanınızı ve Google Takvim entegrasyonunuzu bağlayarak 7/24 otomatik rezervasyon almaya başlayın.",
    ],
    ctaLabel: "Paketleri Karşılaştır",
    ctaTo: "/paketler",
  },
];

export default function GuidePage() {
  const { t, lang } = useI18n();
  const [activeId, setActiveId] = useState("booking");

  const activeChapter =
    GUIDE_CHAPTERS.find((c) => c.id === activeId) || GUIDE_CHAPTERS[0];

  useSEO({
    title: `Kullanım Kılavuzu & Uygulama Turu | ${t("brand")}`,
    description:
      "Tam Vaktinde kullanım kılavuzu: gerçek ekran görüntüleriyle online randevu, restoran masa rezervasyonu, Hızlı Kasa (POS), KDV'li stok ve müşteri portalı rehberi.",
    path: "/kullanim-kilavuzu",
    lang,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "Tam Vaktinde Online Randevu, Rezervasyon ve POS Kasa Kullanım Kılavuzu",
      description:
        "İşletmenizde 5 dakikada online randevu, restoran masa rezervasyonu, POS kasa ve müşteri portalını nasıl kullanacağınızı adım adım öğrenin.",
      step: GUIDE_CHAPTERS.map((ch, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: ch.title,
        text: ch.steps.join(" "),
        image: `https://www.tamvaktinde.com.tr${ch.screenshot}`,
      })),
    },
  });

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 dark:border-white/[0.08] dark:from-[#121524] dark:via-[#0E1018] dark:to-[#0B0C10]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 px-3.5 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Uygulama İçi Gerçek Ekranlar &amp; Kullanım Kılavuzu</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Tam Vaktinde&apos;yi{" "}
            <span className="bg-gradient-to-r from-[#007AFF] to-indigo-600 bg-clip-text text-transparent dark:from-sky-400 dark:to-indigo-400">
              Adım Adım Keşfedin
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-lg text-slate-600 dark:text-slate-300">
            Canlı uygulama ekran görüntüleriyle online randevu, restoran masa rezervasyonu, şifresiz müşteri portalı, Hızlı Kasa (POS) ve rakamla kampanya akışlarını inceleyin.
          </p>
        </div>
      </section>

      {/* Interactive Walkthrough */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Chapter Selector Pills */}
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-4 mb-6">
          {GUIDE_CHAPTERS.map((ch, idx) => {
            const Icon = ch.icon;
            const active = ch.id === activeId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveId(ch.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-md"
                    : "border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#16181F] text-slate-700 dark:text-slate-200 hover:border-indigo-400"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold ${
                    active ? "bg-white/20 text-white" : "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300"
                  }`}
                >
                  {idx + 1}
                </span>
                <Icon className="h-4 w-4" />
                <span>{ch.title.split("&")[0].trim()}</span>
              </button>
            );
          })}
        </div>

        {/* Active Chapter Card */}
        <div
          key={activeChapter.id}
          className="grid gap-8 lg:grid-cols-12 items-center animate-ios-page"
        >
          {/* Left: Real Browser Screenshot */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#16181F] shadow-xl shadow-slate-200/60 dark:shadow-none">
              <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-100/80 dark:bg-[#1C1F29] px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                </div>
                <span className="rounded-lg bg-white dark:bg-[#13151C] px-3 py-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-[260px] sm:max-w-md">
                  {activeChapter.url}
                </span>
                <Link
                  to={activeChapter.ctaTo}
                  className="text-indigo-600 dark:text-indigo-400 hover:opacity-80"
                  title="Canlı sayfayı aç"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
              <div className="bg-slate-50 dark:bg-[#0B0C10]">
                <img
                  src={activeChapter.screenshot}
                  alt={activeChapter.title}
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* Right: Step-by-step Guide */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              {activeChapter.badge}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {activeChapter.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeChapter.subtitle}
            </p>

            <div className="space-y-3">
              {activeChapter.steps.map((stepText, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-3.5"
                >
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {stepText}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to={activeChapter.ctaTo} className="btn-primary gap-2 px-6">
                <span>{activeChapter.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/iletisim" className="btn-secondary gap-2">
                <span>Canlı Demo İste</span>
              </Link>
            </div>
          </div>
        </div>

        {/* All-in-one Visual Gallery Strip */}
        <div className="mt-16 pt-12 border-t border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Tüm Modüller Tek Ekosistemde
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                İşletme türünüze göre (Randevu, Rezervasyon veya Hibrit) otomatik uyarlanan sade arayüz.
              </p>
            </div>
            <Link to="/iletisim" className="btn-primary text-sm gap-2 shrink-0">
              <span>Ücretsiz Kurulum Talebi</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="card p-5 space-y-2.5">
              <div className="h-10 w-10 rounded-xl bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">Restoran &amp; Mekan Modu</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Masa kapasitesi, Deniz Manzaralı / Teras / VIP Loca seçimi ve anlık doluluk takibi.
              </p>
            </div>
            <div className="card p-5 space-y-2.5">
              <div className="h-10 w-10 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">POS Kasa &amp; KDV&apos;li Stok</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Randevudan tek tıkla adisyon, barkod okutma, parçalı ödeme, veresiye cari ve Z-Raporu.
              </p>
            </div>
            <div className="card p-5 space-y-2.5">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">7/24 WhatsApp AI &amp; Analitik</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Otomatik randevu alma, 40 dakika kala hatırlatma, boş saat grafiği ve aylık e-posta özeti.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
