import { useState } from "react";
import toast from "react-hot-toast";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import { useI18n } from "../context/I18nContext";
import { useSEO } from "../hooks/useSEO";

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
      await new Promise((r) => setTimeout(r, 400));
      toast.success(t("contact_sent"));
      setForm({ name: "", email: "", phone: "", sector: "", city: "", message: "" });
    } finally {
      setSubmitting(false);
    }
  };

  const infoCards = [
    { icon: Mail, title: "E-posta", value: "destek@tamvaktinde.com.tr" },
    { icon: Phone, title: "Telefon & WhatsApp", value: "+90 (850) 300 00 00" },
    { icon: MapPin, title: "Merkez Ofis", value: "İstanbul, Türkiye" },
    { icon: Clock, title: "Destek Saatleri", value: "7/24 AI + 09:00 - 19:00 Canlı Ekip" },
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
                <div key={item.title} className="card flex items-center gap-4 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      {item.value}
                    </p>
                  </div>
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
                    placeholder="+90 5xx xxx xx xx"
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
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full gap-2 sm:w-auto px-7">
                <Send className="h-4 w-4" />
                <span>{t("contact_send")}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
