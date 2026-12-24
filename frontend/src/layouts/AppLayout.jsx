import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { LogOut, Clock, Building2, ChevronDown, Sun, Moon } from "lucide-react";
import Sidebar from "../components/Sidebar";
import MobileTabBar from "../components/MobileTabBar";
import { useAuth } from "../context/AuthContext";
import { useBranchContext } from "../context/BranchContext";
import { useTheme } from "../context/ThemeContext";
import api from "../api/client";

const ROUTE_TITLES = [
  { match: "/owner/applications", title: "Başvurular" },
  { match: "/owner/businesses", title: "İşletmeler" },
  { match: "/owner/agents", title: "Bayiler" },
  { match: "/owner/sales", title: "Satışlar" },
  { match: "/owner/settings", title: "Ayarlar" },
  { match: "/owner", title: "Yönetici Özeti" },
  { match: "/business/appointments", title: "Randevular" },
  { match: "/business/tables", title: "Masa & Alanlar" },
  { match: "/business/customers", title: "Müşteriler" },
  { match: "/business/services", title: "Hizmetler" },
  { match: "/business/finance", title: "Finans" },
  { match: "/business/cari", title: "Cari Hesaplar" },
  { match: "/business/inventory", title: "Stok Yönetimi" },
  { match: "/business/campaigns", title: "AI Kampanyalar" },
  { match: "/business/staff", title: "Personel Yönetimi" },
  { match: "/business/branches", title: "Şubelerim" },
  { match: "/business/settings", title: "Ayarlar" },
  { match: "/business/quick-booking", title: "Hızlı Randevu" },
  { match: "/business", title: "Özet" },
];

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { selectedBranch, setSelectedBranch } = useBranchContext();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [businessData, setBusinessData] = useState(null);
  const [loadingBusiness, setLoadingBusiness] = useState(true);
  const [branches, setBranches] = useState([]);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);

  const isBusinessRole = ["business", "business_admin", "business_owner", "admin", "cashier"].includes(user?.role);

  const mobilePageTitle =
    ROUTE_TITLES.find((r) =>
      r.match === "/business" || r.match === "/owner"
        ? pathname === r.match
        : pathname.startsWith(r.match)
    )?.title || (user?.role === "owner" ? "Yönetici Paneli" : "İşletme Paneli");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setCollapsed(true);
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchBusinessData = async () => {
      if (isBusinessRole) {
        try {
          const response = await api.get("/business/settings");
          setBusinessData(response.data);
        } catch (error) {
          console.error("Business data fetch error:", error);
        } finally {
          setLoadingBusiness(false);
        }
      } else {
        setLoadingBusiness(false);
      }
    };
    fetchBusinessData();
  }, [user, isBusinessRole]);

  useEffect(() => {
    const fetchBranches = async () => {
      if (businessData?.plan === "enterprise") {
        try {
          const response = await api.get("/business/branches");
          if (response.data.success) {
            setBranches(response.data.branches || []);
          }
        } catch (error) {
          console.error("Branches fetch error:", error);
        }
      }
    };
    fetchBranches();
  }, [businessData]);

  // Show paywall if business is inactive or payment pending
  if (!loadingBusiness && isBusinessRole) {
    if (businessData && (businessData.is_active === false || businessData.payment_status === "pending")) {
      return (
        <div className="min-h-screen bg-[#F2F2F7] dark:bg-[#0B0C10] md:bg-gradient-to-br md:from-slate-50 md:to-slate-100 md:dark:from-[#0B0C10] md:dark:to-[#11131A] flex items-center justify-center p-4 transition-colors">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200/80 dark:border-white/[0.08] rounded-[24px] md:rounded-2xl shadow-xl max-w-lg w-full p-8 text-center animate-ios-zoom">
            <div className="w-20 h-20 bg-amber-100 dark:bg-amber-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-10 h-10 text-amber-600 dark:text-amber-400" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">⏳ Ödeme Bekleniyor</h1>
            <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed text-[15px]">
              Hesabınız başarıyla oluşturuldu ancak henüz aktif değil. Kullanıma başlamak için lütfen ödemenizi tamamlayın.
              Eğer ödeme yaptıysanız sistem birkaç dakika içinde otomatik olarak açılacaktır. Destek için bayinizle iletişime geçebilirsiniz.
            </p>
            <button onClick={logout} className="btn-soft w-full">
              Çıkış Yap
            </button>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="app-panel-scope min-h-screen bg-[#F2F2F7] text-slate-900 dark:bg-[#0B0C10] dark:text-slate-100 md:bg-slate-100 md:dark:bg-[#0B0C10] md:flex transition-colors duration-200">
      {/* Desktop Sidebar (hidden on mobile in favor of iOS Tab Bar) */}
      <div className="hidden md:block">
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          user={user}
          businessData={businessData}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {/* iOS Sticky Translucent Top Bar (Mobile Only) */}
        <header className="sticky top-0 z-30 border-b border-black/[0.06] dark:border-white/[0.08] ios-glass-canvas px-4 pb-3 pt-safe md:hidden">
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93] dark:text-slate-400 truncate">
                {businessData?.name || (user?.role === "owner" ? "Tam Vaktinde SaaS" : "Tam Vaktinde")}
              </p>
              <h1 className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-white truncate leading-tight">
                {mobilePageTitle}
              </h1>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {businessData?.plan === "enterprise" && branches.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                    className="ios-press flex items-center gap-1.5 rounded-full bg-[#007AFF]/12 dark:bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-[#007AFF] dark:text-indigo-300"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    <span className="max-w-[90px] truncate">
                      {selectedBranch ? selectedBranch.name : "Merkez"}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {showBranchDropdown && (
                    <div className="absolute right-0 top-full mt-2 w-60 rounded-[18px] border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1C1F29] p-1.5 shadow-xl z-50 animate-ios-zoom">
                      <button
                        onClick={() => {
                          setSelectedBranch(null);
                          setShowBranchDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors ${
                          !selectedBranch ? "bg-[#007AFF]/10 dark:bg-indigo-500/20 text-[#007AFF] dark:text-indigo-300 font-semibold" : "text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        Tüm Şubeler (Ana Merkez)
                      </button>
                      {branches.map((branch) => (
                        <button
                          key={branch.business_id}
                          onClick={() => {
                            setSelectedBranch(branch);
                            setShowBranchDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors ${
                            selectedBranch?.business_id === branch.business_id
                              ? "bg-[#007AFF]/10 dark:bg-indigo-500/20 text-[#007AFF] dark:text-indigo-300 font-semibold"
                              : "text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {branch.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={resolvedTheme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
                title={resolvedTheme === "dark" ? "Açık Tema" : "Koyu Tema"}
                className="ios-press flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.1] text-slate-700 dark:text-amber-300"
              >
                {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                onClick={logout}
                aria-label="Çıkış Yap"
                className="ios-press flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.1] text-slate-700 dark:text-slate-200"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-3.5 pt-3.5 pb-24 sm:px-4 md:p-6 md:pb-8 lg:p-8">
          {/* Desktop Header */}
          <header className="mb-6 hidden md:flex items-center justify-between rounded-2xl border border-slate-200/70 dark:border-white/[0.08] bg-white/90 dark:bg-[#16181F]/95 px-5 py-3.5 shadow-sm shadow-slate-200/70 dark:shadow-none backdrop-blur">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-lg font-semibold text-slate-900 dark:text-white md:text-xl">
                  {user?.role === "owner" ? "SaaS Yönetici Paneli" : businessData?.name || "İşletme Paneli"}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 md:text-sm">{user?.email}</p>
              </div>
              {businessData?.plan === "enterprise" && branches.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                    className="flex items-center gap-2 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 rounded-xl transition-colors"
                  >
                    <Building2 className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      {selectedBranch ? selectedBranch.name : "Tüm Şubeler"}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  {showBranchDropdown && (
                    <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-[#1C1F29] rounded-xl shadow-lg border border-slate-200 dark:border-white/[0.1] z-50 animate-ios-zoom">
                      <div className="p-2">
                        <button
                          onClick={() => {
                            setSelectedBranch(null);
                            setShowBranchDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                            !selectedBranch ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-medium" : "hover:bg-slate-50 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4" />
                            <span>Tüm Şubeler (Ana Merkez)</span>
                          </div>
                        </button>
                        {branches.map((branch) => (
                          <button
                            key={branch.business_id}
                            onClick={() => {
                              setSelectedBranch(branch);
                              setShowBranchDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                              selectedBranch?.business_id === branch.business_id
                                ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-medium"
                                : "hover:bg-slate-50 dark:hover:bg-white/[0.06] text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4" />
                              <span>{branch.name}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={resolvedTheme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
                className="btn-secondary gap-2"
              >
                {resolvedTheme === "dark" ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span>Açık Tema</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-indigo-600" />
                    <span>Koyu Tema</span>
                  </>
                )}
              </button>
              <button className="btn-soft text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Çıkış Yap
              </button>
            </div>
          </header>

          {/* Animated Page Content */}
          <div key={pathname} className="space-y-4 animate-ios-page">
            {children}
          </div>
        </main>
      </div>

      {/* Native iOS-style Mobile Bottom Tab Bar */}
      <MobileTabBar user={user} businessData={businessData} logout={logout} />
    </div>
  );
}
