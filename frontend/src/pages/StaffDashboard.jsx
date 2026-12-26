import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import { toast } from "react-hot-toast";
import { Calendar, Clock, CheckCircle, LogOut, User } from "lucide-react";
import PhoneCallLink from "../components/PhoneCallLink";
import UpcomingReminderBar, { formatRemainingBadge } from "../components/UpcomingReminderBar";

export default function StaffDashboard() {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("upcoming"); // upcoming | history

  useEffect(() => {
    loadAppointments();
  }, [activeTab]);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const status = activeTab === "history" ? "completed" : "pending,approved,arrived";
      const response = await api.get(`/business/staff/appointments?status=${status}`);
      setAppointments(response.data);
    } catch (error) {
      console.error("Error loading appointments:", error);
      toast.error("Randevular yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await api.patch(`/business/appointments/${appointmentId}/status`, {
        status: newStatus,
      });
      toast.success("Durum güncellendi");
      loadAppointments();
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Durum güncellenirken hata oluştu");
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = "/staff/login";
  };

  const statusClasses = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-blue-100 text-blue-700",
    arrived: "bg-emerald-100 text-emerald-700",
    completed: "bg-indigo-100 text-indigo-700",
    cancelled: "bg-rose-100 text-rose-700",
  };

  const statusLabels = {
    pending: "Beklemede",
    approved: "Onaylandı",
    arrived: "Geldi",
    completed: "Tamamlandı",
    cancelled: "İptal",
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] pb-24 md:pb-10 md:bg-gradient-to-br md:from-indigo-50 md:via-white md:to-purple-50">
      {/* iOS Frosted Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] ios-glass-canvas md:bg-white md:shadow-sm md:border-slate-200 pt-safe">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 md:py-4">
          <div className="flex justify-between items-center gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 bg-gradient-to-br from-[#007AFF] to-[#5856D6] rounded-full flex items-center justify-center shrink-0 shadow-sm">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[19px] md:text-xl font-bold tracking-tight text-slate-900 truncate">
                  {user?.name || "Personel Paneli"}
                </h1>
                <p className="text-xs md:text-sm text-slate-500">
                  {activeTab === "upcoming" ? "Yaklaşan Randevular" : "Geçmiş Randevular"}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="ios-press flex items-center gap-2 px-3.5 py-2 text-slate-700 bg-black/[0.05] hover:bg-black/[0.08] md:bg-transparent md:hover:bg-slate-100 rounded-full md:rounded-lg text-sm font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6">
        {activeTab === "upcoming" && (
          <UpcomingReminderBar
            appointments={appointments}
            onMarkArrived={(id) => handleStatusChange(id, "arrived")}
          />
        )}
        {/* Native iOS Segmented Control */}
        <div className="mb-5 grid grid-cols-2 rounded-[14px] bg-black/[0.07] p-1 md:inline-flex md:gap-1">
          <button
            onClick={() => setActiveTab("upcoming")}
            className={`ios-press rounded-[11px] px-4 py-2 text-[14px] font-semibold transition-all duration-200 ${
              activeTab === "upcoming"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Yaklaşanlar
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`ios-press rounded-[11px] px-4 py-2 text-[14px] font-semibold transition-all duration-200 ${
              activeTab === "history"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Geçmiş
          </button>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-[#007AFF] border-t-transparent"></div>
            <p className="text-slate-500 mt-2 text-sm">Yükleniyor...</p>
          </div>
        ) : !appointments || appointments.length === 0 ? (
          <div className="card p-10 text-center animate-ios-page">
            <Calendar className="w-14 h-14 text-slate-300 mx-auto mb-3" />
            <h3 className="text-[17px] font-semibold text-slate-800 mb-1.5">
              {activeTab === "upcoming" ? "Yaklaşan randevu bulunmuyor" : "Geçmiş randevu bulunmuyor"}
            </h3>
            <p className="text-sm text-slate-500">
              {activeTab === "upcoming"
                ? "Yakında yeni randevularınız burada görünecek."
                : "Tamamlanan randevularınız burada görünecek."}
            </p>
          </div>
        ) : (
          <div key={activeTab} className="space-y-3 animate-ios-page">
            {appointments?.map((appointment) => (
              <div
                key={appointment._id}
                className="card ios-press"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Clock className="w-5 h-5 text-indigo-600" />
                      <span className="font-semibold text-slate-800">
                        {new Date(appointment.starts_at).toLocaleString("tr-TR", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-slate-800">
                        {appointment.customer_id?.name || "Bilinmeyen Müşteri"}
                      </h3>
                      {activeTab === "upcoming" && (() => {
                        const rem = formatRemainingBadge(appointment.starts_at, Date.now());
                        if (!rem) return null;
                        return (
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              rem.urgent
                                ? "bg-rose-100 text-rose-700 animate-pulse"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            ⏳ {rem.text}
                          </span>
                        );
                      })()}
                    </div>
                    {(appointment.customer_phone || appointment.customer_id?.phone) && (
                      <div className="mb-2">
                        <PhoneCallLink
                          phone={appointment.customer_phone || appointment.customer_id?.phone}
                          size="xs"
                        />
                      </div>
                    )}
                    <p className="text-slate-600 mb-2">
                      {appointment.service_id?.name || "Belirtilmemiş Hizmet"}
                    </p>
                    {appointment.note && (
                      <p className="text-sm text-slate-500 bg-slate-50 p-2 rounded-lg">
                        Not: {appointment.note}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        statusClasses[appointment.status] || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {statusLabels[appointment.status] || appointment.status}
                    </span>

                    {activeTab === "upcoming" && appointment.status !== "completed" && (
                      <select
                        value={appointment.status}
                        onChange={(e) => handleStatusChange(appointment._id, e.target.value)}
                        className="input text-sm py-2 px-3 w-32"
                      >
                        <option value="pending">Beklemede</option>
                        <option value="approved">Onaylandı</option>
                        <option value="arrived">Geldi</option>
                        <option value="completed">Tamamlandı</option>
                        <option value="cancelled">İptal</option>
                      </select>
                    )}

                    {activeTab === "history" && appointment.status === "completed" && (
                      <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-sm font-medium">Tamamlandı</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
