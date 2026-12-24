import { useEffect, useState } from "react";
import {
  BarChart3,
  Clock,
  Users,
  MailCheck,
  Sparkles,
  TrendingUp,
  Send,
  Award,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import toast from "react-hot-toast";
import api from "../api/client";

export default function AnalyticsInsightsPanel() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/business/analytics/insights?days=90");
        if (data?.success) setInsights(data.data);
      } catch {
        // silent fallback
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSendMonthlyEmail = async () => {
    try {
      setSendingEmail(true);
      const { data } = await api.post("/business/analytics/send-monthly-summary");
      toast.success(data?.message || "Aylık özet e-postanıza gönderildi!");
    } catch (err) {
      toast.error(err.response?.data?.message || "E-posta gönderilemedi.");
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <div className="card py-10 text-center text-sm text-slate-500">
        Analitik veriler hesaplanıyor...
      </div>
    );
  }

  if (!insights) return null;

  const { summary, hourlyDistribution, weekdayDistribution, quietestHours, topServices, campaignSuggestion } = insights;
  const quietHourSet = new Set((quietestHours || []).map((q) => q.hour));

  return (
    <div className="space-y-5 mb-6 animate-ios-page">
      {/* Header Banner */}
      <div className="card border-indigo-200/80 dark:border-indigo-500/25 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/20 px-3 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 mb-2">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Kampanyanızı Tahminle Değil Rakamla Kurun</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Boş Saatler, Müşteri Sadakati &amp; Aylık Özet
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {campaignSuggestion}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSendMonthlyEmail}
          disabled={sendingEmail}
          className="btn-primary gap-2 shrink-0 text-xs sm:text-sm"
        >
          <Send className="h-4 w-4" />
          <span>{sendingEmail ? "Gönderiliyor..." : "Aylık Özeti E-postama Gönder"}</span>
        </button>
      </div>

      {/* 4 Key Insight KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="card">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Yeni / Geri Dönen</span>
            <Users className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
            %{summary.returningRate}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {summary.newCustomers} yeni • {summary.returningCustomers} tekrar gelen
          </p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Gerçekleşme Oranı</span>
            <TrendingUp className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            %{summary.completionRate}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {summary.completedCount} / {summary.totalAppointments} tamamlandı
          </p>
        </div>

        <div className="card border-amber-200/80 dark:border-amber-500/25">
          <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300 font-semibold">
            <span>En Sakin Saat</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
            {quietestHours?.[0]?.hour || "14:00"}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">İndirim için en uygun saat</p>
        </div>

        <div className="card">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Aylık Otomatik Özet</span>
            <MailCheck className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            Her Ayın 1&apos;i
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Bu ay: {summary.thisMonthCount} randevu
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Hourly Occupancy (Boş Saatinizi Görün) */}
        <div className="card lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Boş Saatinizi Görün (Saatlik Yoğunluk)
              </h4>
              <p className="text-xs text-slate-500">
                Sarı sütunlar en sakin saatlerinizi gösterir — indiriminizi bu saatlere koyun.
              </p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyDistribution}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v) => [`${v} kayıt`, "Yoğunluk"]}
                  contentStyle={{ borderRadius: "12px", border: "none" }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {hourlyDistribution.map((entry) => (
                    <Cell
                      key={entry.hour}
                      fill={quietHourSet.has(entry.hour) ? "#f59e0b" : "#4f46e5"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Services & Weekday Summary */}
        <div className="card lg:col-span-5 space-y-4">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-500" />
            En Çok Kazandıran Hizmetler
          </h4>
          {topServices.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">Henüz yeterli veri yok.</p>
          ) : (
            <div className="space-y-2.5">
              {topServices.map((svc, idx) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-[#1C1F29] px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">{svc.name}</p>
                      <p className="text-[11px] text-slate-500">{svc.count} randevu</p>
                    </div>
                  </div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                    ₺{svc.revenue.toLocaleString("tr-TR")}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.08]">
            <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Günlük Dağılım
            </p>
            <div className="grid grid-cols-7 gap-1 text-center">
              {weekdayDistribution.map((d) => (
                <div key={d.day} className="rounded-lg bg-slate-50 dark:bg-[#1C1F29] py-1.5">
                  <span className="block text-[10px] text-slate-500">{d.short}</span>
                  <span className="block text-xs font-bold tabular-nums">{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
