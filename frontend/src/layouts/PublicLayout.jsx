import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Globe,
  Menu,
  Moon,
  Monitor,
  Sun,
  X,
  ArrowRight,
  ChevronDown,
  BookOpen,
  Search,
  Sparkles,
  Newspaper,
  HelpCircle,
  Info,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useI18n } from "../context/I18nContext";
import { useAuth } from "../context/AuthContext";

export default function PublicLayout({ children }) {
  const { pathname } = useLocation();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { lang, setLang, t, languages } = useI18n();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);

  const primaryLinks = [
    { to: "/kullanim-kilavuzu", label: "Kullanım Kılavuzu" },
    { to: "/paketler", label: t("nav_pricing") },
    { to: "/randevu-sorgula", label: t("nav_lookup"), highlight: true },
    { to: "/iletisim", label: t("nav_contact") },
  ];

  const resourceLinks = [
    {
      to: "/kullanim-kilavuzu",
      label: "Kullanım Kılavuzu",
      desc: "Gerçek ekran görüntüleriyle adım adım rehber",
      icon: BookOpen,
    },
    {
      to: "/hakkimizda",
      label: t("nav_about"),
      desc: "Tam Vaktinde vizyonu ve teknolojisi",
      icon: Info,
    },
    {
      to: "/haberler",
      label: t("nav_news"),
      desc: "Sektörden 100 güncel haber ve analiz",
      icon: Newspaper,
    },
    {
      to: "/blog",
      label: t("nav_blog"),
      desc: "İşletme büyütme ve dönüşüm rehberleri",
      icon: Sparkles,
    },
    {
      to: "/sss",
      label: t("nav_faq"),
      desc: "Kurulum, POS ve WhatsApp AI soruları",
      icon: HelpCircle,
    },
  ];

  const mobileNavLinks = [
    { to: "/", label: t("nav_home") },
    { to: "/kullanim-kilavuzu", label: "Kullanım Kılavuzu" },
    { to: "/randevu-sorgula", label: t("nav_lookup") },
    { to: "/paketler", label: t("nav_pricing") },
    { to: "/hakkimizda", label: t("nav_about") },
    { to: "/haberler", label: t("nav_news") },
    { to: "/blog", label: t("nav_blog") },
    { to: "/sss", label: t("nav_faq") },
    { to: "/iletisim", label: t("nav_contact") },
  ];

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
  const currentLangObj = languages.find((l) => l.code === lang) || languages[0];

  const panelPath =
    user?.role === "owner"
      ? "/owner"
      : user?.role === "staff"
        ? "/staff/dashboard"
        : "/business";

  const cycleTheme = () => {
    if (theme === "system") setTheme(resolvedTheme === "dark" ? "light" : "dark");
    else if (theme === "light") setTheme("dark");
    else setTheme("system");
  };

  const ThemeIcon = theme === "system" ? Monitor : resolvedTheme === "dark" ? Moon : Sun;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0C10] dark:text-slate-100 transition-colors duration-200">
      {/* Polished, High-Conversion Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] dark:border-white/[0.08] ios-glass pt-safe">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src="/logo-symbol.png"
              alt={t("brand")}
              className="h-11 w-11 rounded-xl object-cover shadow-sm border border-black/[0.06] dark:border-white/[0.1] transition-transform group-hover:scale-105"
            />
            <div className="leading-tight">
              <span className="block text-[17px] font-bold tracking-tight text-slate-900 dark:text-white">
                {t("brand")}
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Randevu &amp; Rezervasyon
              </span>
            </div>
          </Link>

          {/* Desktop Navigation (Polished Pill Bar + Dropdown) */}
          <nav className="hidden lg:flex items-center gap-1 rounded-2xl border border-black/[0.05] dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.03] px-1.5 py-1">
            {primaryLinks.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : item.highlight
                        ? "text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 font-semibold"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
                  }`}
                >
                  {item.highlight && <Search className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Resources / Keşfet Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setResourcesOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white transition-colors"
              >
                <span>Keşfet</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${resourcesOpen ? "rotate-180" : ""}`} />
              </button>

              {resourcesOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setResourcesOpen(false)} />
                  <div className="absolute left-0 top-full z-50 mt-2.5 w-72 overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#16181F] p-2 shadow-2xl animate-ios-zoom">
                    {resourceLinks.map((r) => {
                      const Icon = r.icon;
                      return (
                        <Link
                          key={r.to}
                          to={r.to}
                          onClick={() => setResourcesOpen(false)}
                          className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-white/[0.06] transition-colors"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{r.label}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </nav>

          {/* Right Controls: Language, Theme, Login + Primary Demo CTA */}
          <div className="flex items-center gap-2">
            {/* Language Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                aria-label="Dil seçimi"
                className="ios-press flex h-9 items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white/80 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.12]"
              >
                <Globe className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{currentLangObj.short}</span>
                <ChevronDown className="h-3 w-3 opacity-70" />
              </button>

              {langMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangMenuOpen(false)} />
                  <div className="absolute end-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-2xl border border-black/[0.08] bg-white p-1.5 shadow-xl dark:border-white/[0.1] dark:bg-[#181A22] animate-ios-zoom">
                    {languages.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          setLang(l.code);
                          setLangMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                          lang === l.code
                            ? "bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                            : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{l.flag}</span>
                          <span>{l.label}</span>
                        </span>
                        <span className="text-[11px] opacity-60">{l.short}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={cycleTheme}
              title={`${t("theme_system")} / ${t("theme_light")} / ${t("theme_dark")}`}
              aria-label="Tema değiştir"
              className="ios-press flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] bg-white/80 text-slate-700 hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-amber-300 dark:hover:bg-white/[0.12]"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>

            {/* Secondary Login + Primary Conversion CTA */}
            {!user && (
              <Link
                to="/login"
                className="ios-press hidden xl:inline-flex h-9 items-center rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white/80 dark:bg-white/[0.05] px-3.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.1]"
              >
                {t("nav_login")}
              </Link>
            )}

            <Link
              to={user ? panelPath : "/iletisim"}
              className="ios-press hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#007AFF] to-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              <span>{user ? t("nav_panel") : "Ücretsiz Demo"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menüyü aç"
              className="ios-press flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] bg-white/80 text-slate-700 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-200 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bottom Sheet */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex items-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-sm animate-ios-fade"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-full max-h-[85vh] overflow-y-auto rounded-t-[28px] bg-[#F2F2F7] dark:bg-[#14161D] pb-safe shadow-2xl animate-ios-sheet">
            <div className="flex justify-center pt-2.5 pb-1">
              <div className="h-1.5 w-10 rounded-full bg-slate-300 dark:bg-white/20" />
            </div>
            <div className="flex items-center justify-between px-5 py-3">
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {t("brand")}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.08] text-slate-700 dark:bg-white/10 dark:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-4 pb-4 space-y-3">
              <div className="overflow-hidden rounded-[18px] bg-white dark:bg-[#1C1F29] divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {mobileNavLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-4 py-3.5 text-[15px] font-medium ${
                      isActive(item.to)
                        ? "text-[#007AFF] dark:text-indigo-400 font-semibold"
                        : "text-slate-800 dark:text-slate-100"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 opacity-40" />
                  </Link>
                ))}
              </div>

              {/* Theme Segmented Control */}
              <div className="grid grid-cols-3 gap-1 rounded-[14px] bg-black/[0.07] dark:bg-white/[0.08] p-1">
                {[
                  { id: "light", label: t("theme_light"), icon: Sun },
                  { id: "dark", label: t("theme_dark"), icon: Moon },
                  { id: "system", label: t("theme_system"), icon: Monitor },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const selected = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTheme(opt.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-[11px] py-2 text-xs font-semibold transition-all ${
                        selected
                          ? "bg-white text-slate-900 shadow-sm dark:bg-[#2A2E3B] dark:text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  to={user ? panelPath : "/login"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary w-full"
                >
                  {user ? t("nav_panel") : t("nav_login")}
                </Link>
                <Link
                  to="/iletisim"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full"
                >
                  Ücretsiz Demo
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main key={pathname} className="flex-1 animate-ios-page">
        {children}
      </main>

      {/* Theme-Adaptive Footer */}
      <footer className="border-t border-slate-200 bg-white text-slate-700 dark:border-white/[0.08] dark:bg-[#11131A] dark:text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <Link to="/" className="flex items-center gap-2.5 mb-3">
                <img
                  src="/logo-symbol.png"
                  alt={t("brand")}
                  className="h-11 w-11 rounded-xl object-cover shadow-sm border border-black/[0.06] dark:border-white/[0.1]"
                />
                <span className="text-lg font-bold text-slate-900 dark:text-white">
                  {t("brand")}
                </span>
              </Link>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t("footer_desc")}
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                {t("footer_product")}
              </h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_home")}</Link></li>
                <li><Link to="/kullanim-kilavuzu" className="hover:text-indigo-600 dark:hover:text-indigo-400">Kullanım Kılavuzu</Link></li>
                <li><Link to="/randevu-sorgula" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_lookup")}</Link></li>
                <li><Link to="/paketler" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_pricing")}</Link></li>
                <li><Link to="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_login")}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                {t("footer_resources")}
              </h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/haberler" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_news")} (100)</Link></li>
                <li><Link to="/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_blog")} (100)</Link></li>
                <li><Link to="/sss" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_faq")}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                {t("footer_company")}
              </h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/hakkimizda" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_about")}</Link></li>
                <li><Link to="/iletisim" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t("nav_contact")}</Link></li>
                <li className="pt-2 flex flex-wrap gap-1.5">
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLang(l.code)}
                      className={`rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                        lang === l.code
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.14]"
                      }`}
                    >
                      {l.short}
                    </button>
                  ))}
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400 sm:flex-row">
            <p>© 2026 {t("brand")} by NXA. {t("footer_rights")}</p>
            <div className="flex items-center gap-4">
              <a href="/sitemap.xml" className="hover:text-indigo-600 dark:hover:text-indigo-400">Sitemap</a>
              <a href="/robots.txt" className="hover:text-indigo-600 dark:hover:text-indigo-400">Robots.txt</a>
              <a href="/llms.txt" className="hover:text-indigo-600 dark:hover:text-indigo-400">LLMs.txt</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
