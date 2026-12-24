import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Briefcase,
  Building2,
  CalendarDays,
  ChevronRight,
  DollarSign,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Moon,
  Package,
  PlusCircle,
  Settings,
  Sparkles,
  Sun,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import api from "../api/client";
import Modal from "./Modal";
import { useTheme } from "../context/ThemeContext";

export default function MobileTabBar({ user, businessData, logout }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [moreOpen, setMoreOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportMessage, setSupportMessage] = useState("");
  const [sendingSupport, setSendingSupport] = useState(false);

  const isRouteActive = (to) => {
    const isRoot = to === "/business" || to === "/owner";
    return isRoot ? pathname === to : pathname.startsWith(to);
  };

  const handleSendSupport = async () => {
    if (!supportMessage.trim()) {
      toast.error("Lütfen bir mesaj girin.");
      return;
    }
    try {
      setSendingSupport(true);
      const { data } = await api.post("/support", { message: supportMessage });
      if (data.success) {
        toast.success("Destek talebiniz başarıyla gönderildi!");
        setSupportOpen(false);
        setSupportMessage("");
      }
    } catch (error) {
      console.error("Support submission error:", error);
      toast.error("Destek talebi gönderilirken hata oluştu.");
    } finally {
      setSendingSupport(false);
    }
  };

  // Primary bottom tabs per role
  const ownerTabs = [
    { to: "/owner", label: "Özet", icon: LayoutDashboard },
    { to: "/owner/applications", label: "Başvuru", icon: Sparkles },
    { to: "/owner/businesses", label: "İşletme", icon: Building2 },
    { to: "/owner/agents", label: "Bayiler", icon: Users },
    { to: "/owner/sales", label: "Satışlar", icon: DollarSign },
  ];

  const cashierTabs = [
    { to: "/business/appointments", label: "Randevular", icon: CalendarDays },
    { to: "/business/customers", label: "Müşteriler", icon: Users },
    { to: "/business/quick-booking", label: "Hızlı Kayıt", icon: PlusCircle },
  ];

  const businessType = businessData?.business_type || "appointment";

  const businessPrimaryTabs = [
    { to: "/business", label: "Özet", icon: LayoutDashboard },
    {
      to: "/business/appointments",
      label: businessType === "reservation" ? "Rezervasyon" : "Randevular",
      icon: CalendarDays,
    },
    { to: "/business/customers", label: "Müşteriler", icon: Users },
    { to: "/business/finance", label: "Finans", icon: DollarSign },
  ];

  const businessMoreItems = [
    ...(businessType !== "reservation"
      ? [{ to: "/business/services", label: "Hizmetler", icon: Briefcase, color: "bg-[#007AFF]" }]
      : []),
    ...(businessType !== "appointment"
      ? [{ to: "/business/tables", label: "Masa & Alanlar", icon: UtensilsCrossed, color: "bg-[#FF6B00]" }]
      : []),
    { to: "/business/cari", label: "Cari Hesaplar", icon: Wallet, color: "bg-[#34C759]" },
    { to: "/business/inventory", label: "Stok Yönetimi", icon: Package, color: "bg-[#FF9500]" },
    { to: "/business/campaigns", label: "AI Kampanyalar", icon: Megaphone, color: "bg-[#AF52DE]" },
    {
      to: "/business/staff",
      label: "Personel Yönetimi",
      icon: Users,
      color: "bg-[#5856D6]",
      requiresFull: true,
    },
    {
      to: "/business/branches",
      label: "Şubelerim",
      icon: Building2,
      color: "bg-[#00C7BE]",
      requiresEnterprise: true,
    },
    { to: "/business/settings", label: "Ayarlar", icon: Settings, color: "bg-slate-600" },
  ];

  const tabs =
    user?.role === "owner"
      ? ownerTabs
      : user?.role === "cashier"
        ? cashierTabs
        : businessPrimaryTabs;

  const isBusinessMoreActive =
    user?.role !== "owner" &&
    user?.role !== "cashier" &&
    businessMoreItems.some((item) => isRouteActive(item.to));

  const handleMoreItemClick = (item) => {
    const isFullLocked =
      item.requiresFull && !["full", "enterprise"].includes(businessData?.plan);
    const isEnterpriseLocked =
      item.requiresEnterprise && businessData?.plan !== "enterprise";

    if (isFullLocked) {
      toast.error(
        "Personel Yönetimi özelliği yalnızca Full ve Enterprise paketlerinde mevcuttur."
      );
      return;
    }
    if (isEnterpriseLocked) {
      toast.error("Şube yönetimi özelliği yalnızca Enterprise paketinde mevcuttur.");
      return;
    }
    setMoreOpen(false);
    navigate(item.to);
  };

  return (
    <>
      {/* Fixed iOS Translucent Bottom Tab Bar (Mobile Only) */}
      <nav
        aria-label="Mobil navigasyon"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-black/[0.08] dark:border-white/[0.08] ios-glass pb-safe md:hidden"
      >
        <div className="mx-auto flex h-[60px] max-w-lg items-center justify-around px-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isRouteActive(tab.to);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                onClick={() => setMoreOpen(false)}
                className={`ios-press flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 ${
                  active ? "text-[#007AFF]" : "text-[#8E8E93]"
                }`}
              >
                <div
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-200 ${
                    active ? "bg-[#007AFF]/12 animate-ios-tab-pop" : ""
                  }`}
                >
                  <Icon className="h-[21px] w-[21px]" strokeWidth={active ? 2.3 : 1.9} />
                </div>
                <span className={`text-[10px] leading-tight tracking-tight ${active ? "font-semibold" : "font-medium"}`}>
                  {tab.label}
                </span>
              </Link>
            );
          })}

          {/* Business "Menü" tab opens iOS Bottom Sheet */}
          {user?.role !== "owner" && user?.role !== "cashier" && (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`ios-press flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 ${
                moreOpen || isBusinessMoreActive ? "text-[#007AFF]" : "text-[#8E8E93]"
              }`}
            >
              <div
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-200 ${
                  moreOpen || isBusinessMoreActive ? "bg-[#007AFF]/12 animate-ios-tab-pop" : ""
                }`}
              >
                <Menu className="h-[21px] w-[21px]" strokeWidth={moreOpen || isBusinessMoreActive ? 2.3 : 1.9} />
              </div>
              <span className={`text-[10px] leading-tight tracking-tight ${moreOpen || isBusinessMoreActive ? "font-semibold" : "font-medium"}`}>
                Menü
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* iOS Grouped Bottom Sheet for Secondary Business Navigation */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[6px] animate-ios-fade"
            onClick={() => setMoreOpen(false)}
          />
          <div className="relative z-10 w-full max-h-[86vh] overflow-y-auto rounded-t-[28px] bg-[#F2F2F7] dark:bg-[#14161D] pb-safe shadow-2xl animate-ios-sheet">
            {/* Grabber handle */}
            <div className="flex justify-center pt-2.5 pb-1">
              <div className="h-1.5 w-10 rounded-full bg-slate-300 dark:bg-white/20" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-2 pb-3">
              <div>
                <h2 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
                  Menü
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Menüyü kapat"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.08] dark:bg-white/10 text-slate-600 dark:text-slate-200 active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* iOS Inset Grouped List - Modules */}
            <div className="px-4 pb-3">
              <div className="overflow-hidden rounded-[18px] bg-white dark:bg-[#1C1F29] shadow-[0_1px_2px_rgba(0,0,0,0.04)] divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                {businessMoreItems.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.to);
                  const isLocked =
                    (item.requiresFull && !["full", "enterprise"].includes(businessData?.plan)) ||
                    (item.requiresEnterprise && businessData?.plan !== "enterprise");

                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleMoreItemClick(item)}
                      className={`ios-press flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors ${
                        active ? "bg-[#007AFF]/[0.06] dark:bg-indigo-500/15" : "active:bg-slate-100 dark:active:bg-white/[0.06]"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-[9px] text-white ${item.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className={`text-[15px] ${active ? "font-semibold text-[#007AFF] dark:text-indigo-400" : "font-medium text-slate-900 dark:text-slate-100"}`}>
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {isLocked && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                        <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* iOS Inset Grouped List - Theme, Support & Logout */}
            <div className="px-4 pb-5">
              <div className="overflow-hidden rounded-[18px] bg-white dark:bg-[#1C1F29] shadow-[0_1px_2px_rgba(0,0,0,0.04)] divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="ios-press flex w-full items-center justify-between px-4 py-3.5 text-left active:bg-slate-100 dark:active:bg-white/[0.06]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-indigo-500 text-white">
                      {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </div>
                    <span className="text-[15px] font-medium text-slate-900 dark:text-slate-100">
                      {resolvedTheme === "dark" ? "Açık Temaya Geç" : "Koyu Temaya Geç"}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    setSupportOpen(true);
                  }}
                  className="ios-press flex w-full items-center justify-between px-4 py-3.5 text-left active:bg-slate-100 dark:active:bg-white/[0.06]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#007AFF] text-white">
                      <MessageCircle className="h-4 w-4" />
                    </div>
                    <span className="text-[15px] font-medium text-slate-900 dark:text-slate-100">
                      Destek &amp; Öneri
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    logout();
                  }}
                  className="ios-press flex w-full items-center justify-between px-4 py-3.5 text-left active:bg-rose-50 dark:active:bg-rose-500/10"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#FF3B30] text-white">
                      <LogOut className="h-4 w-4" />
                    </div>
                    <span className="text-[15px] font-semibold text-[#FF3B30]">
                      Çıkış Yap
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Support Sheet Modal */}
      <Modal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
        title="Destek & Öneri"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Mesajınız *
            </label>
            <textarea
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              className="input w-full h-32 resize-none"
              placeholder="Sorunuzu veya önerinizi buraya yazın..."
            />
          </div>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end pt-2">
            <button
              onClick={() => {
                setSupportOpen(false);
                setSupportMessage("");
              }}
              className="btn-soft w-full sm:w-auto"
              disabled={sendingSupport}
            >
              İptal
            </button>
            <button
              onClick={handleSendSupport}
              disabled={sendingSupport}
              className="btn-primary w-full sm:w-auto"
            >
              {sendingSupport ? "Gönderiliyor..." : "Gönder"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
