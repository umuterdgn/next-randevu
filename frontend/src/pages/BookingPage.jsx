import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  Sun,
  Moon,
  Search,
  Building2,
  MapPin,
  Phone,
  Sparkles,
  ArrowLeft,
  User,
  Mail,
  Users,
  UtensilsCrossed,
  Waves,
  Map,
  List,
} from "lucide-react";
import api from "../api/client";
import { useTheme } from "../context/ThemeContext";
import FloorPlanCanvas from "../components/FloorPlanCanvas";

const WEEKDAYS_TR = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTHS_TR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];
const DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const toIsoDate = (year, monthIndex, day) => {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
};

const BookingPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [step, setStep] = useState(1);
  const [bookingMode, setBookingMode] = useState("appointment"); // "appointment" | "reservation"
  const [selectedService, setSelectedService] = useState(null);
  const [guestCount, setGuestCount] = useState(2);
  const [zoneFilter, setZoneFilter] = useState("all");
  const [availableTables, setAvailableTables] = useState([]);
  const [floorPlan, setFloorPlan] = useState({ theme: "wood", elements: [] });
  const [tableDisplayMode, setTableDisplayMode] = useState("kroki"); // "kroki" | "list"
  const [tablesLoading, setTablesLoading] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [expandedService, setExpandedService] = useState(null);
  const [logoError, setLogoError] = useState(false);

  // Calendar view state
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [calendarOpen, setCalendarOpen] = useState(true);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  // API states
  const [services, setServices] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotItems, setSlotItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [business, setBusiness] = useState(null);

  const accentColor = business?.theme_color || "#4F46E5";

  useEffect(() => {
    const fetchServices = async () => {
      if (!slug) {
        setError("İşletme bulunamadı");
        return;
      }

      try {
        setLoading(true);
        setError("");
        setLogoError(false);
        const businessResponse = await api.get(`/booking/business/${slug}`);

        if (businessResponse.data.business) {
          const biz = businessResponse.data.business;
          setBusiness(biz);
          setServices(businessResponse.data.services || []);
          if (biz.business_type === "reservation") {
            setBookingMode("reservation");
          } else {
            setBookingMode("appointment");
          }
        } else {
          setError("İşletme bilgileri yüklenirken bir hata oluştu");
        }
      } catch (err) {
        setError("İşletme bulunamadı veya sunucu bağlantı hatası oluştu.");
        console.error("Business fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [slug]);

  const fetchSlotsForDate = async (dateStr, serviceObj, modeOverride = null) => {
    const activeMode = modeOverride || bookingMode;
    if (!dateStr || !slug) return;
    if (activeMode === "appointment" && !serviceObj) return;
    try {
      setSlotsLoading(true);
      setError("");
      const duration =
        activeMode === "reservation"
          ? 90
          : serviceObj?.duration || serviceObj?.duration_minutes || 30;
      const response = await api.get(
        `/booking/availability?slug=${slug}&date=${dateStr}&serviceDuration=${duration}`
      );
      if (response.data.success) {
        const free = response.data.data.availableSlots || [];
        const detailed = Array.isArray(response.data.data.slots)
          ? response.data.data.slots
          : free.map((t) => ({ time: t, available: true, reason: "available" }));
        setAvailableSlots(free);
        setSlotItems(detailed);
      } else {
        setAvailableSlots([]);
        setSlotItems([]);
        setError("Müsait saatler yüklenirken bir hata oluştu");
      }
    } catch (err) {
      setAvailableSlots([]);
      setSlotItems([]);
      setError("Müsait saatler alınamadı. Lütfen tekrar deneyin.");
      console.error("Availability fetch error:", err);
    } finally {
      setSlotsLoading(false);
    }
  };

  const fetchTablesForSlot = async (dateStr, timeStr, guests = guestCount) => {
    if (!slug || !dateStr || !timeStr) return;
    try {
      setTablesLoading(true);
      const res = await api.get(
        `/booking/tables-availability?slug=${slug}&date=${dateStr}&time=${timeStr}&duration=90&guests=${guests}`
      );
      if (res.data.success) {
        setAvailableTables(res.data.data || []);
        if (res.data.floor_plan) {
          setFloorPlan(res.data.floor_plan);
        }
      } else {
        setAvailableTables([]);
      }
    } catch {
      setAvailableTables([]);
    } finally {
      setTablesLoading(false);
    }
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setStep(2);
    setCalendarOpen(true);
    if (selectedDate) {
      fetchSlotsForDate(selectedDate, service, "appointment");
    }
  };

  const handleCalendarDateSelect = (dateStr) => {
    setSelectedDate(dateStr);
    setSelectedTime("");
    setSelectedTable(null);
    setAvailableTables([]);
    fetchSlotsForDate(dateStr, selectedService, bookingMode);
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    if (bookingMode === "reservation") {
      setSelectedTable(null);
      fetchTablesForSlot(selectedDate, time, guestCount);
    } else {
      setStep(3);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const duration =
        bookingMode === "reservation"
          ? 90
          : selectedService?.duration || selectedService?.duration_minutes || 30;
      const starts_at = new Date(`${selectedDate}T${selectedTime}:00+03:00`);
      const ends_at = new Date(starts_at.getTime() + duration * 60000);

      const bookingData = {
        slug,
        serviceId: selectedService?._id || undefined,
        is_online: selectedService?.is_online || false,
        booking_type: bookingMode,
        table_id: selectedTable?._id || "",
        table_name: selectedTable?.name || "",
        table_zone: selectedTable?.zone || "",
        guest_count: bookingMode === "reservation" ? guestCount : 1,
        starts_at: starts_at.toISOString(),
        ends_at: ends_at.toISOString(),
        customer: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
        },
      };

      const response = await api.post("/booking/book", bookingData);

      if (response.data.success) {
        setSuccess(true);
        toast.success("Randevunuz başarıyla oluşturuldu!");
        const appointmentId =
          response.data.appointment?._id ||
          response.data.data?._id ||
          response.data.appointmentId;
        if (appointmentId) {
          navigate(`/randevu/${appointmentId}`);
        } else {
          setStep(1);
          setSelectedService(null);
          setSelectedDate("");
          setSelectedTime("");
          setFormData({ firstName: "", lastName: "", phone: "", email: "" });
          setAvailableSlots([]);
        }
      } else {
        setError(response.data.message || "Randevu oluşturulurken bir hata oluştu");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Sunucu bağlantı hatası";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error("Booking error:", err);
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (step > 1) setStep(step - 1);
  };

  // Calendar grid calculation (Monday-first)
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Monday = 0 ... Sunday = 6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const cells = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const iso = toIsoDate(viewYear, viewMonth, day);
      const isPast = dateObj < today;
      const dayKey = DAY_KEYS[dateObj.getDay()];
      const isClosed = Boolean(business?.workingHours?.[dayKey]?.isClosed);
      const isToday = dateObj.getTime() === today.getTime();
      cells.push({
        day,
        iso,
        isPast,
        isClosed,
        isToday,
        disabled: isPast || isClosed,
      });
    }
    return cells;
  }, [viewYear, viewMonth, today, business]);

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const formattedSelectedDate = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("tr-TR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const businessInitials = (business?.name || "T")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
              to="/randevu-sorgula"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#1C1F29] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.1] transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Randevu Sorgula</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={resolvedTheme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
              title={resolvedTheme === "dark" ? "Açık Tema" : "Koyu Tema"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#1C1F29] text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-white/[0.1] transition-colors"
            >
              {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-6 sm:pt-8">
        {/* Business Hero Header with Logo */}
        <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-6 sm:p-7 mb-6 text-center">
          <div className="flex justify-center mb-4">
            {business?.logo_url && !logoError ? (
              <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl bg-slate-50 dark:bg-[#1E212B] border border-slate-200/80 dark:border-white/[0.1] p-2 shadow-sm flex items-center justify-center overflow-hidden">
                <img
                  src={business.logo_url}
                  alt={`${business.name} Logo`}
                  className="max-h-full max-w-full object-contain rounded-xl"
                  onError={() => setLogoError(true)}
                />
              </div>
            ) : (
              <div
                className="h-20 w-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                {business ? businessInitials : <Building2 className="h-9 w-9" />}
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {business?.name || "Online Randevu"}
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Hizmetinizi ve size en uygun tarih-saati seçerek hemen randevu alın.
          </p>

          {(business?.city || business?.phone || business?.address) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              {(business.address || business.city) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-white/[0.06] px-3 py-1">
                  <MapPin className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                  <span className="max-w-[220px] truncate">{business.address || business.city}</span>
                </span>
              )}
              {business.phone && (
                <a
                  href={`tel:${business.phone}`}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-white/[0.06] px-3 py-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{business.phone}</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-6">
          {[
            { num: 1, label: bookingMode === "reservation" ? "Kişi & Alan" : "Hizmet" },
            { num: 2, label: bookingMode === "reservation" ? "Tarih, Saat & Masa" : "Tarih & Saat" },
            { num: 3, label: "Bilgiler" },
          ].map((s, idx) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      active
                        ? "text-white scale-110 shadow-md"
                        : done
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-200 dark:bg-[#1E212B] text-slate-600 dark:text-slate-400"
                    }`}
                    style={active ? { backgroundColor: accentColor } : {}}
                  >
                    {done ? <Check className="h-4 w-4" /> : s.num}
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      active
                        ? "text-slate-900 dark:text-white"
                        : done
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < 2 && (
                  <div
                    className={`w-14 sm:w-20 h-1 mx-2 mb-5 rounded-full transition-all duration-300 ${
                      step > s.num ? "bg-emerald-500" : "bg-slate-200 dark:bg-white/[0.1]"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-2xl mb-5 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 px-5 py-4 rounded-2xl mb-5">
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 shrink-0" />
              <div>
                <p className="font-semibold">Randevunuz Alındı!</p>
                <p className="text-sm opacity-90">Randevu detay sayfasına yönlendiriliyorsunuz.</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white dark:bg-[#16181F] rounded-3xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm p-5 sm:p-7">
          {/* Step 1: Service Selection OR Restaurant Guest & Zone Selection */}
          {step === 1 && (
            <div className="space-y-5">
              {business?.business_type === "hybrid" && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-[#1C1F29]">
                  <button
                    type="button"
                    onClick={() => setBookingMode("appointment")}
                    className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      bookingMode === "appointment"
                        ? "bg-white dark:bg-[#252936] text-indigo-600 dark:text-indigo-400 shadow-sm"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    📅 Hizmet Randevusu
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingMode("reservation")}
                    className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      bookingMode === "reservation"
                        ? "bg-white dark:bg-[#252936] text-indigo-600 dark:text-indigo-400 shadow-sm"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    🍽️ Masa / Alan Rezervasyonu
                  </button>
                </div>
              )}

              {bookingMode === "reservation" ? (
                <div className="space-y-6 animate-ios-fade">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <UtensilsCrossed className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    Kaç Kişilik Masa Arıyorsunuz?
                  </h2>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Kişi Sayısı
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setGuestCount(num)}
                          className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                            guestCount === num
                              ? "text-white border-transparent shadow-md scale-[1.04]"
                              : "border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] text-slate-800 dark:text-slate-100"
                          }`}
                          style={guestCount === num ? { backgroundColor: accentColor } : {}}
                        >
                          {num === 10 ? "10+" : num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Konum / Masa Tercihi
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "all",
                        ...Array.from(
                          new Set(
                            (business?.tables || [])
                              .filter((t) => t.is_active !== false)
                              .map((t) => t.zone || "Normal / İç Mekan")
                          )
                        ),
                      ].map((z) => (
                        <button
                          key={z}
                          type="button"
                          onClick={() => setZoneFilter(z)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                            zoneFilter === z
                              ? "text-white border-transparent shadow-sm"
                              : "border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-200"
                          }`}
                          style={zoneFilter === z ? { backgroundColor: accentColor } : {}}
                        >
                          {z === "all" ? "Tüm Alanlar" : z}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setStep(2);
                      setCalendarOpen(true);
                    }}
                    className="w-full py-3.5 text-white font-semibold rounded-xl shadow-md hover:opacity-95 transition-opacity"
                    style={{ backgroundColor: accentColor }}
                  >
                    Tarih, Saat &amp; Masa Seç →
                  </button>
                </div>
              ) : (
                <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                Hizmet Seçin
              </h2>

              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent"></div>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">Hizmetler yükleniyor...</p>
                </div>
              ) : !Array.isArray(services) || services.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <p>Şu an aktif hizmet bulunmuyor.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {services.map((service) => {
                    const isExpanded = expandedService === service._id;
                    const duration = service.duration || service.duration_minutes || 30;
                    return (
                      <div
                        key={service._id}
                        className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                          isExpanded
                            ? "border-indigo-500 dark:border-indigo-400 bg-indigo-50/40 dark:bg-indigo-500/10 shadow-sm"
                            : "border-slate-200 dark:border-white/[0.1] bg-slate-50/60 dark:bg-[#1C1F29] hover:border-indigo-300 dark:hover:border-indigo-500/50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedService(isExpanded ? null : service._id)}
                          className="w-full p-4 text-left"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-semibold text-slate-900 dark:text-white text-[15px] leading-snug">
                                {service.name}
                              </h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {duration} dakika
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="inline-block font-bold text-base text-slate-900 dark:text-white tabular-nums">
                                {service.price ? `${service.price} ${service.currency || "TL"}` : "Fiyat Sorunuz"}
                              </span>
                            </div>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-4 pb-4 border-t border-slate-200/80 dark:border-white/[0.08] pt-3.5 space-y-3">
                            {(service.description || service.critical_points || service.process_steps) && (
                              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                                {service.description && (
                                  <div>
                                    <p className="font-semibold text-slate-800 dark:text-slate-100 mb-0.5">Açıklama</p>
                                    <p>{service.description}</p>
                                  </div>
                                )}
                                {service.critical_points && (
                                  <div>
                                    <p className="font-semibold text-slate-800 dark:text-slate-100 mb-0.5">Kritik Noktalar</p>
                                    <p>{service.critical_points}</p>
                                  </div>
                                )}
                                {service.process_steps && (
                                  <div>
                                    <p className="font-semibold text-slate-800 dark:text-slate-100 mb-0.5">İşlem Süreçleri</p>
                                    <p>{service.process_steps}</p>
                                  </div>
                                )}
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => handleServiceSelect(service)}
                              className="w-full py-2.5 text-white text-sm font-semibold rounded-xl shadow-sm hover:opacity-95 transition-opacity"
                              style={{ backgroundColor: accentColor }}
                            >
                              Bu Hizmeti Seç
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Interactive Calendar & Time Selection */}
          {step === 2 && (
            <div>
              <button
                type="button"
                onClick={goBack}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold hover:opacity-80 transition-opacity"
                style={{ color: accentColor }}
              >
                <ArrowLeft className="h-4 w-4" />
                Hizmet Değiştir
              </button>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-4">
                Tarih ve Saat Seçin
              </h2>

              {/* Selected Service Banner */}
              {selectedService && (
                <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/25 bg-indigo-50/70 dark:bg-indigo-500/10 p-4 mb-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Seçilen Hizmet</p>
                    <p className="font-bold text-slate-900 dark:text-white">{selectedService.name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {selectedService.duration || selectedService.duration_minutes || 30} dakika
                    </p>
                  </div>
                  <div className="text-right font-bold text-lg text-slate-900 dark:text-white tabular-nums">
                    {selectedService.price ? `${selectedService.price} ${selectedService.currency || "TL"}` : ""}
                  </div>
                </div>
              )}

              {/* Tarih Seçin Header Button + Interactive Calendar */}
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => setCalendarOpen((v) => !v)}
                  className="w-full flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#1C1F29] px-4 py-3.5 text-left transition-colors hover:border-indigo-400 dark:hover:border-indigo-400"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-white shrink-0"
                      style={{ backgroundColor: accentColor }}
                    >
                      <CalendarIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                        Tarih Seçin
                      </span>
                      <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                        {formattedSelectedDate || "Takvimden bir gün seçin"}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {calendarOpen ? "Gizle" : "Takvimi Aç"}
                  </span>
                </button>

                {calendarOpen && (
                  <div className="mt-3 rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-[#1C1F29] p-4">
                    {/* Month Navigation */}
                    <div className="flex items-center justify-between mb-4">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        disabled={!canGoPrevMonth}
                        aria-label="Önceki ay"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#252936] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <span className="text-base font-bold text-slate-900 dark:text-white">
                        {MONTHS_TR[viewMonth]} {viewYear}
                      </span>

                      <button
                        type="button"
                        onClick={handleNextMonth}
                        aria-label="Sonraki ay"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#252936] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.12] transition-colors"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 gap-1 mb-2 text-center">
                      {WEEKDAYS_TR.map((dayName) => (
                        <div
                          key={dayName}
                          className="py-1 text-xs font-semibold text-slate-500 dark:text-slate-400"
                        >
                          {dayName}
                        </div>
                      ))}
                    </div>

                    {/* Day Grid */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {calendarDays.map((cell, idx) => {
                        if (!cell) {
                          return <div key={`empty-${idx}`} className="h-10" />;
                        }
                        const isSelected = selectedDate === cell.iso;
                        return (
                          <button
                            key={cell.iso}
                            type="button"
                            disabled={cell.disabled}
                            onClick={() => handleCalendarDateSelect(cell.iso)}
                            title={cell.isClosed ? "İşletme bu gün kapalı" : cell.iso}
                            className={`h-10 rounded-xl text-sm font-semibold transition-all duration-150 flex items-center justify-center relative ${
                              isSelected
                                ? "text-white shadow-md scale-[1.03]"
                                : cell.disabled
                                  ? "text-slate-300 dark:text-slate-600 cursor-not-allowed line-through"
                                  : "bg-white dark:bg-[#252936] text-slate-800 dark:text-slate-100 hover:border-indigo-400 border border-slate-200/70 dark:border-white/[0.08] hover:bg-indigo-50 dark:hover:bg-indigo-500/20"
                            } ${
                              cell.isToday && !isSelected
                                ? "ring-2 ring-indigo-500 dark:ring-indigo-400"
                                : ""
                            }`}
                            style={isSelected ? { backgroundColor: accentColor } : {}}
                          >
                            {cell.day}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full ring-2 ring-indigo-500 inline-block" />
                        Bugün
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full inline-block" style={{ backgroundColor: accentColor }} />
                        Seçili Gün
                      </span>
                      <span>Üstü çizili günler geçmiş veya kapalıdır</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div>
                  <label className="block text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    Saat Seçin ({formattedSelectedDate})
                  </label>
                  {slotsLoading ? (
                    <div className="text-center py-6">
                      <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-indigo-600 border-t-transparent"></div>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Müsait saatler kontrol ediliyor...</p>
                    </div>
                  ) : slotItems.filter((s) => s.reason !== "break").length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1C1F29] p-5 text-center text-sm text-slate-600 dark:text-slate-400">
                      Bu tarih için uygun saat bulunamadı. Lütfen takvimden başka bir gün seçin.
                    </div>
                  ) : (
                    <>
                      {availableSlots.length === 0 && (
                        <div className="mb-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                          Bu gün tüm saatler dolmuştur veya geçmiştir. Lütfen başka bir tarih seçin.
                        </div>
                      )}
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {slotItems
                          .filter((slot) => slot.reason !== "break")
                          .map((slot) => {
                            const isPicked = selectedTime === slot.time && slot.available;
                            const isBooked = slot.reason === "booked";
                            const isPast = slot.reason === "past";
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => slot.available && handleTimeSelect(slot.time)}
                                title={
                                  isBooked
                                    ? "Bu saat dolu"
                                    : isPast
                                      ? "Bu saat geçti"
                                      : `${slot.time} müsait`
                                }
                                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold tabular-nums transition-all duration-150 flex flex-col items-center justify-center ${
                                  isPicked
                                    ? "text-white border-transparent shadow-sm"
                                    : !slot.available
                                      ? "border-slate-200/70 dark:border-white/[0.06] bg-slate-100 dark:bg-[#1A1D26] text-slate-400 dark:text-slate-500 cursor-not-allowed"
                                      : "border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] text-slate-800 dark:text-slate-100 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/20"
                                }`}
                                style={isPicked ? { backgroundColor: accentColor } : {}}
                              >
                                <span className={!slot.available ? "line-through" : ""}>{slot.time}</span>
                                {isBooked && (
                                  <span className="text-[10px] font-bold text-rose-500 dark:text-rose-400 leading-tight mt-0.5">
                                    Dolu
                                  </span>
                                )}
                                {isPast && (
                                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 leading-tight mt-0.5">
                                    Geçti
                                  </span>
                                )}
                              </button>
                            );
                          })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Interactive Table / Zone Picker (Restaurant & Reservation mode) */}
              {bookingMode === "reservation" && selectedDate && selectedTime && (
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-white/[0.08] space-y-4 animate-ios-fade">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Waves className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      Masa / Alan Seçin ({guestCount} Kişi • {selectedTime})
                    </h3>
                    {availableTables.length > 0 && (
                      <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#1C1F29] p-1">
                        <button
                          type="button"
                          onClick={() => setTableDisplayMode("kroki")}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                            tableDisplayMode === "kroki"
                              ? "bg-white dark:bg-[#252936] text-indigo-600 dark:text-indigo-400 shadow-sm"
                              : "text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          <Map className="h-3.5 w-3.5" />
                          <span>Kroki</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTableDisplayMode("list")}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                            tableDisplayMode === "list"
                              ? "bg-white dark:bg-[#252936] text-indigo-600 dark:text-indigo-400 shadow-sm"
                              : "text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          <List className="h-3.5 w-3.5" />
                          <span>Liste</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {tablesLoading ? (
                    <div className="text-center py-6">
                      <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-indigo-600 border-t-transparent"></div>
                      <p className="mt-2 text-xs text-slate-500">Müsait masalar kontrol ediliyor...</p>
                    </div>
                  ) : availableTables.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1C1F29] p-5 text-center space-y-3">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Henüz özel masa planı tanımlanmamış; standart {guestCount} kişilik rezervasyonla devam edebilirsiniz.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTable({ _id: "standard", name: `${guestCount} Kişilik Masa`, zone: zoneFilter === "all" ? "Standart" : zoneFilter, capacity: guestCount });
                          setStep(3);
                        }}
                        className="btn-primary text-sm"
                      >
                        Devam Et →
                      </button>
                    </div>
                  ) : tableDisplayMode === "kroki" ? (
                    <FloorPlanCanvas
                      tables={availableTables.filter((t) => zoneFilter === "all" || t.zone === zoneFilter)}
                      floorPlan={floorPlan}
                      mode="customer"
                      defaultView="3d"
                      selectedTableId={selectedTable?._id || null}
                      accentColor={accentColor}
                      onSelectTable={(table) => {
                        setSelectedTable(table);
                        setStep(3);
                      }}
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {availableTables
                        .filter((t) => zoneFilter === "all" || t.zone === zoneFilter)
                        .map((table) => {
                          const isPicked = selectedTable?._id === table._id;
                          return (
                            <button
                              key={table._id}
                              type="button"
                              disabled={!table.available}
                              onClick={() => {
                                setSelectedTable(table);
                                setStep(3);
                              }}
                              className={`rounded-2xl border p-4 text-left transition-all duration-200 flex flex-col justify-between gap-2.5 ${
                                isPicked
                                  ? "border-transparent text-white shadow-md scale-[1.01]"
                                  : !table.available
                                    ? "border-slate-200/70 dark:border-white/[0.06] bg-slate-100 dark:bg-[#1A1D26] opacity-55 cursor-not-allowed"
                                    : "border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] hover:border-indigo-400 hover:-translate-y-0.5"
                              }`}
                              style={isPicked ? { backgroundColor: accentColor } : {}}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-bold text-sm sm:text-base">{table.name}</p>
                                  <p className={`text-xs mt-0.5 flex items-center gap-1 ${isPicked ? "text-white/90" : "text-indigo-600 dark:text-indigo-400"}`}>
                                    <MapPin className="h-3.5 w-3.5" />
                                    {table.zone}
                                  </p>
                                </div>
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    !table.available
                                      ? "bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400"
                                      : isPicked
                                        ? "bg-white/20 text-white"
                                        : "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                                  }`}
                                >
                                  <Users className="h-3 w-3" />
                                  {table.reason === "booked"
                                    ? "Dolu"
                                    : table.reason === "capacity"
                                      ? `${table.capacity} Kişilik`
                                      : `${table.capacity} Kişilik • Müsait`}
                                </span>
                              </div>
                              {Array.isArray(table.features) && table.features.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {table.features.map((f) => (
                                    <span
                                      key={f}
                                      className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold ${
                                        isPicked
                                          ? "bg-white/20 text-white"
                                          : "bg-white dark:bg-[#252936] text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-white/[0.08]"
                                      }`}
                                    >
                                      {f}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Contact Form */}
          {step === 3 && (
            <div>
              <button
                type="button"
                onClick={goBack}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold hover:opacity-80 transition-opacity"
                style={{ color: accentColor }}
              >
                <ArrowLeft className="h-4 w-4" />
                Tarih / Saat Değiştir
              </button>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-5">
                İletişim Bilgileriniz
              </h2>

              {/* Summary */}
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] p-4 mb-6 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                    {bookingMode === "reservation" ? "Rezervasyon Özeti" : "Randevu Özeti"}
                  </p>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {bookingMode === "reservation"
                      ? `${selectedTable?.name || "Masa"} • ${selectedTable?.zone || "Standart"} (${guestCount} Kişi)`
                      : selectedService?.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {formattedSelectedDate} • {selectedTime}
                  </p>
                </div>
                {selectedService?.price && bookingMode !== "reservation" && (
                  <div className="text-right font-bold text-lg text-slate-900 dark:text-white tabular-nums">
                    {selectedService.price} {selectedService.currency || "TL"}
                  </div>
                )}
              </div>

              <form onSubmit={handleConfirm} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                      Ad *
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                        className="input pl-10"
                        placeholder="Adınız"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                      Soyad *
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                        className="input pl-10"
                        placeholder="Soyadınız"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    Telefon *
                  </label>
                  <div className="relative">
                    <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="input pl-10"
                      placeholder="05XX XXX XX XX"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    E-posta (Opsiyonel)
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="input pl-10"
                      placeholder="ornek@email.com"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 text-white font-semibold rounded-xl shadow-md hover:opacity-95 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                  style={{ backgroundColor: accentColor }}
                >
                  {loading ? "İşleniyor..." : "Randevuyu Onayla"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
