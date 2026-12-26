import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Clock,
  X,
  CheckCircle2,
  UtensilsCrossed,
  Settings2,
} from "lucide-react";
import toast from "react-hot-toast";
import PhoneCallLink from "./PhoneCallLink";

const LEAD_OPTIONS = [15, 30, 45, 60];
const STORAGE_LEAD_KEY = "tv_reminder_lead_minutes";
const STORAGE_SOUND_KEY = "tv_reminder_sound_enabled";

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 pleasant two-tone chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.5);
    });
  } catch {
    // Browser autoplay policy may block audio before user gesture
  }
}

export function formatRemainingBadge(startsAt, nowMs) {
  const diffMin = Math.round((new Date(startsAt).getTime() - nowMs) / 60000);
  if (diffMin <= 0 && diffMin >= -10) {
    return {
      text: diffMin === 0 ? "Şimdi Başlıyor" : `${Math.abs(diffMin)} dk geçti`,
      urgent: true,
      diffMin,
    };
  }
  if (diffMin > 0 && diffMin <= 60) {
    return {
      text: `${diffMin} dk kaldı`,
      urgent: diffMin <= 15,
      diffMin,
    };
  }
  return null;
}

export default function UpcomingReminderBar({
  appointments = [],
  onMarkArrived,
  onOpenAppointments,
  businessName = "",
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [leadMinutes, setLeadMinutes] = useState(() => {
    const saved = Number(localStorage.getItem(STORAGE_LEAD_KEY));
    return LEAD_OPTIONS.includes(saved) ? saved : 30;
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem(STORAGE_SOUND_KEY);
    return saved === null ? true : saved === "true";
  });
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const [dismissedIds, setDismissedIds] = useState(() => new Set());
  const [showPrefs, setShowPrefs] = useState(false);

  const alertedIdsRef = useRef(new Set());

  // Tick every 20 seconds for live countdowns
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 20000);
    return () => clearInterval(timer);
  }, []);

  const upcomingSoon = useMemo(() => {
    if (!Array.isArray(appointments)) return [];
    return appointments
      .filter((a) => {
        if (!a || !a.starts_at) return false;
        if (!["pending", "approved", "confirmed"].includes(a.status)) return false;
        if (dismissedIds.has(String(a._id))) return false;
        const diffMin = (new Date(a.starts_at).getTime() - nowMs) / 60000;
        return diffMin >= -10 && diffMin <= leadMinutes;
      })
      .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  }, [appointments, nowMs, leadMinutes, dismissedIds]);

  // Trigger sound + browser notification + toast once per approaching appointment
  useEffect(() => {
    if (upcomingSoon.length === 0) return;

    let newlyAlerted = [];
    for (const appt of upcomingSoon) {
      const key = `${appt._id}_${leadMinutes}`;
      if (!alertedIdsRef.current.has(key)) {
        alertedIdsRef.current.add(key);
        newlyAlerted.push(appt);
      }
    }

    if (newlyAlerted.length === 0) return;

    if (soundEnabled) {
      playGentleChime();
    }

    const first = newlyAlerted[0];
    const diffMin = Math.max(0, Math.round((new Date(first.starts_at).getTime() - nowMs) / 60000));
    const customerName = first.customer_id?.name || "Müşteri";
    const timeStr = new Date(first.starts_at).toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    toast(
      `⏰ Yaklaşan Randevu: ${customerName} (${timeStr} • ${diffMin === 0 ? "Şimdi" : `${diffMin} dk kaldı`})`,
      { icon: "🔔", duration: 6000 }
    );

    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification("Yaklaşan Randevu / Rezervasyon", {
          body: `${customerName} — ${timeStr} (${diffMin === 0 ? "Başlama saati geldi" : `${diffMin} dk kaldı`})`,
          icon: "/logo-symbol.png",
          tag: `appt-${first._id}`,
        });
      } catch {
        // Ignore OS notification errors
      }
    }
  }, [upcomingSoon, leadMinutes, soundEnabled, nowMs]);

  const handleLeadChange = (mins) => {
    setLeadMinutes(mins);
    localStorage.setItem(STORAGE_LEAD_KEY, String(mins));
    toast.success(`Anımsatıcı süresi ${mins} dakika öncesine ayarlandı.`);
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_SOUND_KEY, String(next));
      if (next) playGentleChime();
      return next;
    });
  };

  const requestDesktopNotifications = async () => {
    if (typeof Notification === "undefined") {
      toast.error("Bu tarayıcı masaüstü bildirimlerini desteklemiyor.");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === "granted") {
      toast.success("Tarayıcı bildirimleri açıldı!");
    } else {
      toast.error("Bildirim izni verilmedi.");
    }
  };

  const dismissOne = (id) => {
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.add(String(id));
      return next;
    });
  };

  // Compact idle bar when no upcoming appointment is within the threshold
  if (upcomingSoon.length === 0) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#16181F]/80 px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <Bell className="h-4 w-4 text-indigo-500 shrink-0" />
          <span>
            <strong>Anımsatıcı Aktif:</strong> Başlamasına{" "}
            <span className="font-bold text-indigo-600 dark:text-indigo-400">{leadMinutes} dk</span>{" "}
            kala sesli ve görsel uyarı verir.
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {notifPerm === "default" && (
            <button
              type="button"
              onClick={requestDesktopNotifications}
              className="rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
            >
              Bildirim İzni Ver
            </button>
          )}
          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? "Sesi Kapat" : "Sesi Aç"}
            className="rounded-lg border border-slate-200 dark:border-white/[0.1] p-1.5 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-emerald-600" /> : <VolumeX className="h-3.5 w-3.5 text-slate-400" />}
          </button>
          <button
            type="button"
            onClick={() => setShowPrefs((p) => !p)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/[0.1] px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400"
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span>{leadMinutes} dk</span>
          </button>
        </div>

        {showPrefs && (
          <div className="w-full pt-2 mt-1 border-t border-slate-100 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-500">Kaç dakika önce uyarsın?</span>
            <div className="flex items-center gap-1.5">
              {LEAD_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    handleLeadChange(m);
                    setShowPrefs(false);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border ${
                    leadMinutes === m
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-slate-50 dark:bg-[#1C1F29] border-slate-200 dark:border-white/[0.1]"
                  }`}
                >
                  {m} dk
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mb-5 rounded-2xl border-2 border-amber-400/80 dark:border-amber-500/50 bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 dark:from-amber-950/40 dark:via-[#1a1814] dark:to-amber-950/30 p-4 shadow-md animate-ios-fade space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm animate-pulse">
            <BellRing className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-amber-950 dark:text-amber-200">
              Süre Yaklaşıyor! ({upcomingSoon.length} Yaklaşan Kayıt)
            </h3>
            <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
              Tek tuşla müşteriyi arayabilir veya geldi olarak işaretleyebilirsiniz.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {notifPerm === "default" && (
            <button
              type="button"
              onClick={requestDesktopNotifications}
              className="rounded-lg bg-amber-500/20 hover:bg-amber-500/30 px-2.5 py-1 text-[11px] font-bold text-amber-900 dark:text-amber-200"
            >
              Bildirimleri Aç
            </button>
          )}
          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? "Sesi Kapat" : "Sesi Aç"}
            className="rounded-lg bg-white/80 dark:bg-white/[0.08] p-1.5 text-amber-900 dark:text-amber-200 border border-amber-300/60 dark:border-amber-500/30"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
          <select
            value={leadMinutes}
            onChange={(e) => handleLeadChange(Number(e.target.value))}
            className="rounded-lg bg-white/90 dark:bg-[#1C1F29] border border-amber-300/70 dark:border-amber-500/30 px-2 py-1 text-[11px] font-bold text-amber-950 dark:text-amber-200"
            title="Anımsatıcı Süresi"
          >
            {LEAD_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m} dk kala
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {upcomingSoon.slice(0, 4).map((appt) => {
          const badge = formatRemainingBadge(appt.starts_at, nowMs);
          const phone = appt.customer_phone || appt.customer_id?.phone;
          const customerName = appt.customer_id?.name || "Bilinmeyen Müşteri";
          const timeStr = new Date(appt.starts_at).toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <div
              key={appt._id}
              className="flex flex-col justify-between gap-2.5 rounded-xl border border-amber-200/90 dark:border-amber-500/25 bg-white dark:bg-[#16181F] p-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {customerName}
                    </p>
                    {badge && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          badge.urgent
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                        }`}
                      >
                        <Clock className="h-2.5 w-2.5" />
                        {badge.text}
                      </span>
                    )}
                  </div>

                  {/* İsim altında tek tıkla arama + WhatsApp */}
                  {phone && (
                    <div className="mt-1.5">
                      <PhoneCallLink
                        phone={phone}
                        size="xs"
                        whatsappMessage={`Merhaba ${customerName}, ${businessName ? `${businessName} işletmesindeki ` : ""}${timeStr} saatindeki kaydınızı hatırlatmak istedik.`}
                      />
                    </div>
                  )}

                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-200">{timeStr}</span>
                    {appt.service_id?.name && (
                      <>
                        <span>•</span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                          {appt.service_id.name}
                        </span>
                      </>
                    )}
                    {appt.table_name && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <UtensilsCrossed className="h-3 w-3" />
                          {appt.table_name}
                          {appt.guest_count ? ` (${appt.guest_count} kişi)` : ""}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => dismissOne(appt._id)}
                  title="Bu uyarıyı gizle"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.08] hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-1.5 border-t border-slate-100 dark:border-white/[0.06]">
                {onOpenAppointments && (
                  <button
                    type="button"
                    onClick={onOpenAppointments}
                    className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                  >
                    Listede Gör
                  </button>
                )}
                {onMarkArrived && (
                  <button
                    type="button"
                    onClick={() => onMarkArrived(appt._id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Geldi İşaretle</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
