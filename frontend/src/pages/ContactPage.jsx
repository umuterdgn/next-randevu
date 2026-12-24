import { useState } from "react";
import toast from "react-hot-toast";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";
import api from "../api/client";

export default function ContactPage() {
  const { t, lang } = useI18n();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    sector: "",
    city: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useSEO({
    title: `${t("contact_title")} | ${t("brand")}`,
    description: t("contact_subtitle"),
    path: "/iletisim",
    lang,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: `${t("contact_title")} - Tam Vaktinde`,
      url: "https://www.tamvaktinde.com.tr/iletisim",
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/support/contact", form);
      if (data?.success) {
        toast.success(data.message || t("contact_sent"));
        setForm({ name: "", email: "", phone: "", sector: "", city: "", message: "" });
      } else {
        toast.error(data?.message || "Mesaj gönderilemedi, lütfen tekrar deneyin.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Mesaj gönderilirken bir hata oluştu. Lütfen tekrar deneyin veya WhatsApp üzerinden ulaşın."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const infoCards = [
    {
      icon: Mail,
      title: "E-posta",
      value: "nxaglobalinfo@gmail.com",
      href: "mailto:nxaglobalinfo@gmail.com",
    },
    {
      icon: Phone,
      title: "Telefon & WhatsApp",
      value: "0505 147 77 29",
      href: "tel:+905051477729",
      whatsappHref: "https://wa.me/905051477729",
    },
    {
      icon: MapPin,
      title: "Merkez Ofis",
      value: "Hatay, İskenderun",
    },
    {
      icon: Clock,
      title: "Destek Saatleri",
      value: "7/24 AI + 09:00 - 19:00 Canlı Ekip",
    },
  ];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t("contact_title")}
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            {t("contact_subtitle")}
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            {infoCards.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="card flex items-center justify-between gap-4 p-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {item.title}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="mt-0.5 block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 transition-colors"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                          {item.value}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.whatsappHref && (
                    <a
                      href={item.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              );
            })}
          </div>

          <div className="card p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">
              {t("contact_form_title")}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("contact_name")} *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input"
                    placeholder="Örn: Studio Vera"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("contact_email")} *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input"
                    placeholder="ornek@isletme.com"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("contact_phone")} *
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input"
                    placeholder="05XX XXX XX XX"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("contact_sector")}
                  </label>
                  <input
                    value={form.sector}
                    onChange={(e) => setForm({ ...form, sector: e.target.value })}
                    className="input"
                    placeholder="Kuaför, Klinik, Pilates..."
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("contact_message")} *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="input resize-none"
                  placeholder="Mesajınızı veya talebinizi yazın..."
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full gap-2 sm:w-auto px-7">
                <Send className="h-4 w-4" />
                <span>{submitting ? "Gönderiliyor..." : t("contact_send")}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
