import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Calendar,
  Clock,
  Star,
  CheckCircle,
  XCircle,
  Clock3,
  AlertCircle,
  Download,
  Globe,
  Plus,
  MapPin,
  Info,
  ArrowRight,
  Phone,
  Video,
  Sun,
  Moon,
  Search,
  Building2,
  User,
} from "lucide-react";
import api from "../api/client";
import { useTheme } from "../context/ThemeContext";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const statusConfig = {
  pending: {
    label: "Onay Bekliyor",
    icon: Clock3,
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
    banner: "bg-amber-50/90 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30",
    iconBox: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  },
  approved: {
    label: "Onaylandı",
    icon: CheckCircle,
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
    banner: "bg-emerald-50/90 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30",
    iconBox: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  confirmed: {
    label: "Onaylandı",
    icon: CheckCircle,
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
    banner: "bg-emerald-50/90 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30",
    iconBox: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  completed: {
    label: "Tamamlandı",
    icon: CheckCircle,
    badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30",
    banner: "bg-indigo-50/90 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30",
    iconBox: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  },
  cancelled: {
    label: "İptal Edildi",
    icon: XCircle,
    badge: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 border-rose-200 dark:border-rose-500/30",
    banner: "bg-rose-50/90 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30",
    iconBox: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  },
  no_show: {
    label: "Gelmedi",
    icon: XCircle,
    badge: "bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300 border-slate-300 dark:border-slate-600",
    banner: "bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-white/[0.1]",
    iconBox: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
  },
};

const AppointmentTrackingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [data, setData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReschedulePopup, setShowReschedulePopup] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get(`/booking/track/${id}`);

      if (response.data.success) {
        setData(response.data.data);
        if (response.data.data.customer?.phone) {
          const allResponse = await api.get(
            `/booking/customer/${encodeURIComponent(response.data.data.customer.phone)}`
          );
          if (allResponse.data.success) {
            setAppointments(allResponse.data.data || []);
          }
        }
      } else {
        setError(response.data.message || "Randevu bulunamadı");
      }
    } catch (err) {
      setError("Randevu bilgisi yüklenirken bağlantı hatası oluştu.");
      console.error("Appointment fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchAppointment();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-indigo-600 border-t-transparent mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400 font-medium text-sm">Randevu detayları yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0C10] px-4">
        <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-500/15 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-rose-600 dark:text-rose-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Randevu Bulunamadı</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6 text-sm">{error || "Bağlantı hatası oluştu."}</p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Link to="/randevu-sorgula" className="btn-primary flex-1">
              Randevu Sorgula
            </Link>
            <Link to="/" className="btn-soft flex-1">
              Ana Sayfa
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { appointment, service, business, customer } = data;
  const businessData = business || {};
  const accentColor = businessData.theme_color || "#4F46E5";
  const statusInfo = statusConfig[appointment.status] || statusConfig.pending;
  const StatusIcon = statusInfo.icon;

  const handleCancelAppointment = async (appointmentId) => {
    try {
      setCancelling(appointmentId);
      const response = await api.patch(`/booking/track/${appointmentId}/cancel`);

      if (response.data.success) {
        toast.success("Randevunuz başarıyla iptal edildi.");
        setShowCancelModal(false);
        await fetchAppointment();
      } else {
        toast.error(response.data.message || "İptal işlemi başarısız.");
      }
    } catch {
      toast.error("Sunucu bağlantı hatası.");
    } finally {
      setCancelling(null);
    }
  };

  const handleReschedule = async () => {
    if (!rescheduleDate || !rescheduleTime) {
      toast.error("Lütfen yeni tarih ve saat seçin.");
      return;
    }
    setIsRescheduling(true);
    try {
      const startObj = new Date(`${rescheduleDate}T${rescheduleTime}:00`);
      const durationMinutes = data?.service?.duration || 30;
      const endObj = new Date(startObj.getTime() + durationMinutes * 60000);

      const response = await api.patch(`/booking/track/${id}/update`, {
        starts_at: startObj.toISOString(),
        ends_at: endObj.toISOString(),
      });

      if (response.data.success) {
        toast.success("Randevunuz başarıyla güncellendi.");
        setShowReschedulePopup(false);
        await fetchAppointment();
      } else {
        toast.error(response.data.message || "Erteleme işlemi başarısız oldu.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Sunucu bağlantı hatası.");
    } finally {
      setIsRescheduling(false);
    }
  };

  const canCancelAppointment = (apt) => {
    if (!apt.starts_at || apt.status === "completed" || apt.status === "cancelled") return false;
    const diffMinutes = (new Date(apt.starts_at) - new Date()) / (1000 * 60);
    const cancellationBuffer = businessData?.bookingSettings?.cancellationBuffer || 120;
    return diffMinutes >= cancellationBuffer;
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("tr-TR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  const formatTime = (dateString) =>
    new Date(dateString).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0C10] dark:text-slate-100 transition-colors duration-200 pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-white/[0.08] ios-glass">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400 transition-colors"
          >
            <img
              src="/logo-symbol.png"
              alt="Tam Vaktinde"
              className="h-9 w-9 rounded-xl object-cover border border-black/[0.06] dark:border-white/[0.1]"
            />
            <span className="hidden sm:inline">Tam Vaktinde</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={customer?.phone ? `/randevu-sorgula?phone=${encodeURIComponent(customer.phone)}` : "/randevu-sorgula"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#1C1F29] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.1] transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Müşteri Portalı</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={resolvedTheme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#1C1F29] text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-white/[0.1] transition-colors"
            >
              {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 sm:pt-8 space-y-5">
        {/* Hero Header */}
        <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-6 text-center">
          <div className="flex justify-center mb-3">
            {businessData?.logo_url && !logoError ? (
              <div className="h-20 w-20 rounded-2xl bg-slate-50 dark:bg-[#1E212B] border border-slate-200/80 dark:border-white/[0.1] p-2 flex items-center justify-center overflow-hidden">
                <img
                  src={businessData.logo_url}
                  alt={`${businessData.name} Logo`}
                  className="max-h-full max-w-full object-contain rounded-xl"
                  onError={() => setLogoError(true)}
                />
              </div>
            ) : (
              <div
                className="h-16 w-16 rounded-2xl flex items-center justify-center text-white shadow-sm"
                style={{ backgroundColor: accentColor }}
              >
                <Building2 className="h-7 w-7" />
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {businessData?.name || "Randevu Detayı"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Randevu durumunuzu ve tüm detayları buradan takip edebilirsiniz.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {businessData?.slug && (
              <button
                type="button"
                onClick={() => navigate(`/${businessData.slug}`)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-sm font-semibold rounded-xl shadow-sm hover:opacity-95 transition-opacity"
                style={{ backgroundColor: accentColor }}
              >
                <Plus className="w-4 h-4" /> Yeni Randevu Al
              </button>
            )}
            <Link
              to={customer?.phone ? `/randevu-sorgula?phone=${encodeURIComponent(customer.phone)}` : "/randevu-sorgula"}
              className="btn-secondary text-sm py-2.5"
            >
              Tüm Randevularım
            </Link>
          </div>
        </div>

        {/* Status Banner */}
        <div className={`rounded-2xl border p-5 ${statusInfo.banner}`}>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${statusInfo.iconBox}`}>
              <StatusIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Randevu Durumu
              </p>
              <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {statusInfo.label}
              </p>
            </div>
          </div>
        </div>

        {/* Appointment Info Card */}
        <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.08]">
            <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Randevu Bilgileri
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#1C1F29] p-3.5 border border-slate-100 dark:border-white/[0.06]">
              <div className="p-2 rounded-xl bg-indigo-100/80 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tarih</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                  {formatDate(appointment.starts_at)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#1C1F29] p-3.5 border border-slate-100 dark:border-white/[0.06]">
              <div className="p-2 rounded-xl bg-sky-100/80 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Saat</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {formatTime(appointment.starts_at)} – {formatTime(appointment.ends_at)}
                </p>
              </div>
            </div>

            {appointment.table_name && (
              <div className="flex items-start gap-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 p-3.5 border border-indigo-200/80 dark:border-indigo-500/25 sm:col-span-2">
                <div className="p-2 rounded-xl bg-indigo-100/80 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">Seçilen Masa / Alan</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {appointment.table_name} {appointment.table_zone ? `• ${appointment.table_zone}` : ""} ({appointment.guest_count || 1} Kişi)
                  </p>
                </div>
              </div>
            )}

            {service && (
              <div className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#1C1F29] p-3.5 border border-slate-100 dark:border-white/[0.06] sm:col-span-2">
                <div className="p-2 rounded-xl bg-emerald-100/80 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Hizmet</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {service.name}
                  </p>
                  {service.duration && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Süre: {service.duration} dk
                    </p>
                  )}
                </div>
                {service.price && (
                  <div className="text-right">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Tutar</p>
                    <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
                      {service.price} TL
                    </p>
                  </div>
                )}
              </div>
            )}

            {customer?.name && (
              <div className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#1C1F29] p-3.5 border border-slate-100 dark:border-white/[0.06] sm:col-span-2">
                <div className="p-2 rounded-xl bg-violet-100/80 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Müşteri</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                    {customer.name} {customer.phone ? `• ${customer.phone}` : ""}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Google Meet */}
        {appointment.meet_url && (
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl shadow-md p-5 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-white/15 rounded-2xl">
                  <Video className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-base">Google Meet ile Katıl</p>
                  <p className="text-indigo-100 text-xs mt-0.5">
                    Online görüşme odanız hazır
                  </p>
                </div>
              </div>
              <a
                href={appointment.meet_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-indigo-700 font-bold rounded-xl hover:bg-indigo-50 transition-colors text-sm"
              >
                Görüşmeye Katıl
              </a>
            </div>
          </div>
        )}

        {/* Business Details */}
        <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.08]">
            <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            İşletme Bilgileri
          </h2>
          <div className="space-y-3.5">
            {businessData?.about_text && (
              <div className="bg-slate-50 dark:bg-[#1C1F29] p-4 rounded-2xl border border-slate-100 dark:border-white/[0.06]">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
                  <Info className="w-3.5 h-3.5 text-indigo-500" /> Hakkımızda
                </p>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                  {businessData.about_text}
                </p>
              </div>
            )}

            {businessData?.address && (
              <p className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <span>{businessData.address}</span>
              </p>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              {businessData?.phone && (
                <a
                  href={`tel:${businessData.phone}`}
                  className="btn-secondary flex-1 gap-2 text-sm"
                >
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>{businessData.phone}</span>
                </a>
              )}
              {businessData?.map_url && (
                <a
                  href={businessData.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex-1 gap-2 text-sm"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Haritada Gör</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Add to Calendar */}
        {["pending", "approved", "confirmed", "completed"].includes(appointment.status) && (
          <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.08]">
              <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Takvime Ekle
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={`https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                  `${businessData?.name || "İşletme"} - ${service?.name || "Randevu"}`
                )}&dates=${new Date(appointment.starts_at)
                  .toISOString()
                  .replace(/-|:|\.\d\d\d/g, "")}/${new Date(appointment.ends_at)
                  .toISOString()
                  .replace(/-|:|\.\d\d\d/g, "")}&details=${encodeURIComponent(
                  `Müşteri: ${customer?.name || ""}\nTelefon: ${customer?.phone || ""}\nHizmet: ${service?.name || ""}`
                )}&location=${encodeURIComponent(businessData?.address || "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary gap-2 text-sm"
              >
                <Globe className="w-4 h-4" />
                Google Takvim
              </a>
              <a
                href={`${API_BASE}/calendar/appointment/${id}/download.ics`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary gap-2 text-sm"
              >
                <Download className="w-4 h-4" />
                Apple / Outlook (.ics)
              </a>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {["pending", "approved", "confirmed"].includes(appointment.status) && (
          <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                disabled={!canCancelAppointment(appointment)}
                className={`flex-1 px-4 py-3 rounded-xl font-semibold text-sm transition-colors ${
                  !canCancelAppointment(appointment)
                    ? "bg-slate-100 dark:bg-white/[0.06] text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200 dark:border-white/[0.06]"
                    : "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/25 border border-rose-200 dark:border-rose-500/30"
                }`}
              >
                Randevuyu İptal Et
              </button>
              <button
                type="button"
                onClick={() => setShowReschedulePopup(true)}
                className="flex-1 btn-primary text-sm"
              >
                Tarihi / Saati Ertele
              </button>
            </div>
            {!canCancelAppointment(appointment) && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-3 text-center flex items-center justify-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                Randevunuza çok az kaldığı için online iptal süresi dolmuştur.
              </p>
            )}
          </div>
        )}

        {/* Loyalty Card */}
        {businessData?.is_loyalty_enabled !== false && (
          <div className="bg-amber-50/90 dark:bg-amber-500/10 rounded-3xl border border-amber-200 dark:border-amber-500/30 p-6">
            <h2 className="text-base font-bold text-amber-900 dark:text-amber-300 mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> Sadakat Puanı
            </h2>

            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-amber-800/80 dark:text-amber-300/80">Toplam Puanınız</p>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                  {customer?.loyalty_points || 0}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-amber-800/80 dark:text-amber-300/80">Hedef</p>
                <span className="inline-block px-3 py-1 bg-amber-100 dark:bg-amber-500/20 rounded-full text-xs font-bold text-amber-800 dark:text-amber-300">
                  {businessData?.reward_threshold || 10} puan
                </span>
              </div>
            </div>

            <div className="w-full bg-amber-200/70 dark:bg-amber-950/60 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-400 to-orange-500 h-full transition-all duration-500"
                style={{
                  width: `${Math.min(
                    ((customer?.loyalty_points || 0) / (businessData?.reward_threshold || 10)) * 100,
                    100
                  )}%`,
                }}
              />
            </div>

            {customer?.loyalty_points >= (businessData?.reward_threshold || 10) && (
              <div className="mt-4 p-4 bg-white dark:bg-[#16181F] rounded-2xl border border-amber-300 dark:border-amber-500/40 text-center">
                <p className="text-sm font-bold text-amber-900 dark:text-amber-300">
                  Tebrikler! Ödül Kazandınız!
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-2">
                  Kullanmak için kodu işletmeye iletin:
                </p>
                <div className="bg-slate-50 dark:bg-[#1C1F29] py-2 rounded-xl border border-dashed border-amber-400">
                  <span className="text-xl font-black text-amber-600 dark:text-amber-400 tracking-widest">
                    NXA-{(customer?._id || id).toString().slice(-4).toUpperCase()}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Other Appointments */}
        {appointments.length > 1 && (
          <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.08]">
              <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Diğer Randevularınız ({appointments.length})
            </h2>
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {appointments.map((apt) => {
                const aptStatus = statusConfig[apt.status] || statusConfig.pending;
                const isCurrent = apt._id === (appointment.id || id);

                return (
                  <div
                    key={apt._id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isCurrent
                        ? "border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/10"
                        : "border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#1C1F29]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border ${aptStatus.badge}`}>
                            {aptStatus.label}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-bold">
                              Görüntülenen
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {formatDate(apt.starts_at)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatTime(apt.starts_at)} • {apt.service_id?.name || "Hizmet"}
                        </p>
                      </div>
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => navigate(`/randevu/${apt._id}`)}
                          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 bg-white dark:bg-[#252936] border border-slate-200 dark:border-white/[0.1] hover:bg-indigo-600 hover:text-white hover:border-indigo-600 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition-colors"
                        >
                          Detay <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl p-6 max-w-md w-full animate-ios-zoom">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Randevuyu İptal Et</h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm mb-6">
              Bu randevuyu iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="flex-1 btn-soft"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => handleCancelAppointment(appointment.id || id)}
                disabled={Boolean(cancelling)}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-sm transition-colors disabled:opacity-50"
              >
                {cancelling ? "İşleniyor..." : "Evet, İptal Et"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showReschedulePopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl p-6 max-w-md w-full animate-ios-zoom">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">Randevuyu Ertele</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-5">
              Lütfen yeni tarih ve saat seçin.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Yeni Tarih
                </label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="input"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Yeni Saat
                </label>
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="input"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowReschedulePopup(false)}
                className="flex-1 btn-soft"
              >
                İptal
              </button>
              <button
                type="button"
                disabled={!rescheduleDate || !rescheduleTime || isRescheduling}
                onClick={handleReschedule}
                className="flex-1 btn-primary"
              >
                {isRescheduling ? "İşleniyor..." : "Onayla"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentTrackingPage;
