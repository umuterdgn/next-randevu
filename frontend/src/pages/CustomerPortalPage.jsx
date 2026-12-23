import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Clock3,
  Phone,
  Search,
  ArrowRight,
  Building2,
  Star,
  Plus,
  LogOut,
  Sparkles,
  CalendarClock,
  History,
  MapPin,
} from "lucide-react";
import PublicLayout from "../layouts/PublicLayout";
import api from "../api/client";
import { useSEO } from "../hooks/useSEO";

const STATUS_META = {
  pending: {
    label: "Onay Bekliyor",
    icon: Clock3,
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
  },
  approved: {
    label: "Onaylandı",
    icon: CheckCircle2,
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
  },
  confirmed: {
    label: "Onaylandı",
    icon: CheckCircle2,
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
  },
  completed: {
    label: "Tamamlandı",
    icon: CheckCircle2,
    badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30",
  },
  cancelled: {
    label: "İptal Edildi",
    icon: XCircle,
    badge: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 border-rose-200 dark:border-rose-500/30",
  },
  no_show: {
    label: "Gelmedi",
    icon: XCircle,
    badge: "bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300 border-slate-300 dark:border-slate-600",
  },
};

const getCountdownText = (dateStr) => {
  const now = new Date();
  const target = new Date(dateStr);
  const diffMs = target - now;
  if (diffMs <= 0) return null;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) {
    const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return `${mins} dk kaldı`;
  }
  if (diffHours < 24) return `${diffHours} saat kaldı`;
  const diffDays = Math.ceil(diffHours / 24);
  return `${diffDays} gün kaldı`;
};

export default function CustomerPortalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialPhone =
    searchParams.get("phone") ||
    (() => {
      try {
        return sessionStorage.getItem("customer_portal_phone") || "";
      } catch {
        return "";
      }
    })();

  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [activePhone, setActivePhone] = useState("");
  const [customer, setCustomer] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeTab, setActiveTab] = useState("upcoming");

  useSEO({
    title: "Randevu Sorgula & Müşteri Portalı — Tam Vaktinde",
    description:
      "Sadece telefon numaranızla tüm yaklaşan ve geçmiş randevularınızı görüntüleyin, erteleyin veya iptal edin.",
    path: "/randevu-sorgula",
  });

  const lookupAppointments = async (phoneValue, silent = false) => {
    const cleaned = String(phoneValue || "").trim();
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length < 7) {
      if (!silent) toast.error("Lütfen geçerli bir telefon numarası girin.");
      return;
    }

    try {
      setLoading(true);
      const res = await api.get(`/booking/customer/${encodeURIComponent(cleaned)}`);
      if (res.data.success) {
        setAppointments(res.data.data || []);
        setCustomer(res.data.customer || null);
        setActivePhone(cleaned);
        setHasSearched(true);
        try {
          sessionStorage.setItem("customer_portal_phone", cleaned);
        } catch {
          // ignore storage error
        }
        setSearchParams({ phone: cleaned }, { replace: true });
      } else {
        if (!silent) toast.error(res.data.message || "Sorgulama başarısız oldu.");
      }
    } catch (err) {
      if (!silent) {
        toast.error(err.response?.data?.message || "Randevular sorgulanırken bir hata oluştu.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPhone) {
      lookupAppointments(initialPhone, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogoutPhone = () => {
    setActivePhone("");
    setPhoneInput("");
    setAppointments([]);
    setCustomer(null);
    setHasSearched(false);
    setSearchParams({}, { replace: true });
    try {
      sessionStorage.removeItem("customer_portal_phone");
    } catch {
      // ignore
    }
  };

  const now = new Date();

  const categorized = useMemo(() => {
    const upcoming = [];
    const past = [];
    const cancelled = [];

    for (const apt of appointments) {
      const start = new Date(apt.starts_at);
      if (apt.status === "cancelled" || apt.status === "no_show") {
        cancelled.push(apt);
      } else if (apt.status === "completed" || start < now) {
        past.push(apt);
      } else {
        upcoming.push(apt);
      }
    }

    // Upcoming: nearest first
    upcoming.sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
    // Past & cancelled: newest first
    past.sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));
    cancelled.sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at));

    return { upcoming, past, cancelled, all: appointments };
  }, [appointments]);

  const displayedList = categorized[activeTab] || [];
  const nextAppointment = categorized.upcoming[0] || null;

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("tr-TR", {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formatTime = (dateStr) =>
    new Date(dateStr).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header / Phone Login Card */}
        {!hasSearched ? (
          <div className="mx-auto max-w-xl">
            <div className="text-center mb-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Müşteri Portalı</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Randevu Sorgula
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Şifre gerekmeden sadece telefon numaranızla giriş yapın; yaklaşan randevularınızı, geçmiş işlemlerinizi ve sadakat puanlarınızı tek ekrandan takip edin.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookupAppointments(phoneInput);
              }}
              className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  Telefon Numaranız
                </label>
                <div className="relative">
                  <Phone className="h-5 w-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    required
                    className="input pl-11 text-base"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Randevu alırken kullandığınız numarayı başında 0 ile veya 0 olmadan yazabilirsiniz.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full gap-2 py-3.5 text-base"
              >
                <Search className="h-4 w-4" />
                <span>{loading ? "Sorgulanıyor..." : "Randevularımı Göster"}</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Portal Top Header */}
            <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#007AFF] to-indigo-600 text-white font-bold text-lg shadow-sm shrink-0">
                  {(customer?.name || "M").slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Müşteri Portalı
                  </p>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {customer?.name ? `Hoş geldiniz, ${customer.name}` : "Randevu Özetiniz"}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <Phone className="h-3.5 w-3.5" />
                    {activePhone}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => lookupAppointments(activePhone)}
                  disabled={loading}
                  className="btn-secondary text-xs sm:text-sm py-2.5"
                >
                  {loading ? "Yenileniyor..." : "Yenile"}
                </button>
                <button
                  type="button"
                  onClick={handleLogoutPhone}
                  className="btn-soft text-xs sm:text-sm py-2.5 gap-1.5 text-rose-600 dark:text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Numara Değiştir</span>
                </button>
              </div>
            </div>

            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-4 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
                  <span>Yaklaşan</span>
                  <CalendarClock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {categorized.upcoming.length}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-4 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
                  <span>Tamamlanan / Geçmiş</span>
                  <History className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {categorized.past.length}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-4 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
                  <span>Toplam Randevu</span>
                  <Calendar className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {appointments.length}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-4 shadow-sm">
                <div className="flex items-center justify-between text-amber-800 dark:text-amber-300 text-xs font-medium">
                  <span>Sadakat Puanı</span>
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                  {customer?.total_loyalty_points || 0}
                </p>
              </div>
            </div>

            {/* Highlighted Next Upcoming Appointment */}
            {nextAppointment && (
              <div className="rounded-3xl border border-indigo-200 dark:border-indigo-500/30 bg-gradient-to-r from-indigo-50 via-white to-sky-50 dark:from-indigo-500/15 dark:via-[#16181F] dark:to-sky-500/10 p-5 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 text-white px-2.5 py-0.5 text-[11px] font-bold">
                        Sıradaki Randevunuz
                      </span>
                      {getCountdownText(nextAppointment.starts_at) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-semibold">
                          <Clock className="h-3 w-3" />
                          {getCountdownText(nextAppointment.starts_at)}
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      {nextAppointment.business?.name || "İşletme"} —{" "}
                      {nextAppointment.service_id?.name || "Hizmet"}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        {formatDate(nextAppointment.starts_at)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        {formatTime(nextAppointment.starts_at)}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/randevu/${nextAppointment._id}`)}
                    className="btn-primary gap-2 shrink-0"
                  >
                    <span>Detay &amp; Yönet</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-white/[0.08] pb-3">
              {[
                { id: "upcoming", label: `Yaklaşan (${categorized.upcoming.length})` },
                { id: "past", label: `Geçmiş (${categorized.past.length})` },
                { id: "cancelled", label: `İptal (${categorized.cancelled.length})` },
                { id: "all", label: `Tümü (${categorized.all.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-white dark:bg-[#16181F] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Appointments List */}
            {displayedList.length === 0 ? (
              <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-10 text-center">
                <Calendar className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {appointments.length === 0
                    ? "Bu telefon numarasına ait randevu bulunamadı"
                    : "Bu kategoride randevu bulunmuyor"}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {appointments.length === 0
                    ? "Numarayı doğru girdiğinizden emin olun veya farklı bir numara ile tekrar deneyin."
                    : "Diğer sekmelerden tüm randevu geçmişinizi inceleyebilirsiniz."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {displayedList.map((apt) => {
                  const meta = STATUS_META[apt.status] || STATUS_META.pending;
                  const StatusIcon = meta.icon;
                  const biz = apt.business;
                  const countdown =
                    !["cancelled", "completed", "no_show"].includes(apt.status)
                      ? getCountdownText(apt.starts_at)
                      : null;

                  return (
                    <div
                      key={apt._id}
                      className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {biz?.logo_url ? (
                              <img
                                src={biz.logo_url}
                                alt={biz.name}
                                className="h-11 w-11 rounded-xl object-contain bg-slate-50 dark:bg-[#1E212B] border border-slate-200/80 dark:border-white/[0.08] p-1 shrink-0"
                              />
                            ) : (
                              <div
                                className="h-11 w-11 rounded-xl flex items-center justify-center text-white font-bold shrink-0"
                                style={{ backgroundColor: biz?.theme_color || "#4F46E5" }}
                              >
                                <Building2 className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <h3 className="font-bold text-slate-900 dark:text-white truncate">
                                {biz?.name || "İşletme"}
                              </h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {apt.service_id?.name || "Hizmet"}
                                {apt.service_id?.price ? ` • ${apt.service_id.price} TL` : ""}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${meta.badge}`}
                          >
                            <StatusIcon className="h-3 w-3" />
                            {meta.label}
                          </span>
                        </div>

                        <div className="rounded-xl bg-slate-50 dark:bg-[#1C1F29] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                            {formatDate(apt.starts_at)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
                            <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                            {formatTime(apt.starts_at)}
                            {countdown ? ` (${countdown})` : ""}
                          </span>
                        </div>

                        {biz?.address && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{biz.address}</span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => navigate(`/randevu/${apt._id}`)}
                          className="btn-primary flex-1 py-2 text-xs gap-1.5 min-h-9"
                        >
                          <span>Detay / Yönet</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        {biz?.slug && (
                          <Link
                            to={`/${biz.slug}`}
                            className="btn-secondary py-2 px-3 text-xs gap-1 min-h-9"
                            title="Aynı işletmeden yeni randevu al"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Tekrar Al</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
