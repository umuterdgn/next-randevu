import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import toast from "react-hot-toast";
import api from "../api/client";

export default function LoginPage() {
  const { user, login } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  if (user) {
    if (user.role === "owner") return <Navigate to="/owner" replace />;
    if (user.role === "staff") return <Navigate to="/staff/dashboard" replace />;
    if (user.role === "cashier") return <Navigate to="/business/appointments" replace />;
    return <Navigate to="/business" replace />;
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: forgotEmail });
      toast.success("Şifre sıfırlama bağlantısı e-postanıza gönderildi!");
      setShowForgotPassword(false);
      setForgotEmail("");
    } catch (error) {
      toast.error("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-slate-100 to-slate-50 dark:from-[#0B0C10] dark:to-[#11131A] p-4 transition-colors relative">
      {/* Top Bar: Back Button + Theme Toggle */}
      <div className="w-full max-w-md flex items-center justify-between mb-4 animate-ios-fade">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
          className="ios-press inline-flex items-center gap-2 rounded-xl border border-slate-200/90 dark:border-white/[0.12] bg-white/90 dark:bg-[#16181F] px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Geri Gel</span>
        </button>

        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline px-2 py-1"
          >
            Ana Sayfa
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Tema değiştir"
            className="ios-press flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/[0.12] bg-white/90 dark:bg-[#16181F] text-slate-700 dark:text-amber-300 shadow-sm"
          >
            {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <form
        className="card w-full max-w-md space-y-5 p-8 shadow-xl shadow-slate-200/50 dark:shadow-none animate-ios-zoom"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          try {
            await login(email, password);
          } catch (error) {
            if (error.response?.status === 401) toast.error("E-posta veya şifre hatalı!");
            else toast.error("Giriş başarısız: " + error.message);
          } finally {
            setLoading(false);
          }
        }}
      >
        <div className="text-center mb-4">
          <img
            src="/logo-symbol.png"
            alt="Tam Vaktinde"
            className="mx-auto mb-3 h-20 w-20 rounded-2xl object-cover shadow-md border border-black/[0.06] dark:border-white/[0.1]"
          />
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Hoş Geldiniz</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Yönetim paneline erişmek için giriş yapın.</p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">E-posta</label>
          <input className="input w-full" type="email" autoComplete="email" placeholder="ornek@sirket.com" value={email} required onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">Şifre</label>
          <input className="input w-full" placeholder="••••••••" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="text-right">
          <button
            type="button"
            onClick={() => setShowForgotPassword(true)}
            className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors"
          >
            Şifremi Unuttum
          </button>
        </div>
        <button className="btn-dark w-full py-2.5" disabled={loading}>
          {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
        </button>
        <div className="text-center pt-2 space-y-2">
          <button
            type="button"
            onClick={() => navigate("/personel-giris")}
            className="text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
          >
            Personel Girişi
          </button>
          <div className="border-t border-slate-200 pt-2">
            <button
              type="button"
              onClick={() => navigate("/agent")}
              className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Satış Ekibi / Bayi Girişi
            </button>
          </div>
        </div>
      </form>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-2xl p-8 w-full max-w-md animate-ios-zoom">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Şifremi Unuttum</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">E-posta adresinizi girin, şifre sıfırlama bağlantısı gönderelim.</p>
            </div>
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">E-posta</label>
                <input
                  className="input w-full"
                  type="email"
                  placeholder="ornek@sirket.com"
                  value={forgotEmail}
                  required
                  onChange={(e) => setForgotEmail(e.target.value)}
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setForgotEmail("");
                  }}
                  className="btn-soft flex-1"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="btn-primary flex-1"
                >
                  {forgotLoading ? "Gönderiliyor..." : "Gönder"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}