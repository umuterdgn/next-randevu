import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Sayfaları Import Ediyoruz
import LandingPage from "./pages/LandingPage";
import AboutPage from "./pages/AboutPage";
import PricingPage from "./pages/PricingPage";
import ContactPage from "./pages/ContactPage";
import GuidePage from "./pages/GuidePage";
import FaqPage from "./pages/FaqPage";
import ContentListingPage from "./pages/ContentListingPage";
import ArticleDetailPage from "./pages/ArticleDetailPage";
import ApplyPage from "./pages/ApplyPage";
import LoginPage from "./pages/LoginPage";
import OwnerPage from "./pages/OwnerPage";
import BusinessPage from "./pages/BusinessPage";
import BookingPage from "./pages/BookingPage";
import QuickBookingPage from "./pages/QuickBookingPage";
import AppointmentTrackingPage from "./pages/AppointmentTrackingPage";
import CustomerPortalPage from "./pages/CustomerPortalPage";
import AgentLoginPage from "./pages/AgentLoginPage";
import AgentDashboard from "./pages/AgentDashboard";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SSOPage from "./pages/SSOPage";
import StaffLogin from "./pages/StaffLogin";
import StaffDashboard from "./pages/StaffDashboard";

// Güvenlik Bileşenini Import Ediyoruz
import Protected from "./components/Protected";
import ApplyProtected from "./components/ApplyProtected";

// Context Providers
import { BranchProvider } from "./context/BranchContext";

export default function App() {
  return (
    <BranchProvider>
      <Routes>
        {/* Herkese Açık Çok Sayfalı Web Sitesi */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/hakkimizda" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/paketler" element={<PricingPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/iletisim" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/kullanim-kilavuzu" element={<GuidePage />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/sss" element={<FaqPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/haberler" element={<ContentListingPage type="news" />} />
        <Route path="/news" element={<ContentListingPage type="news" />} />
        <Route path="/haberler/:slug" element={<ArticleDetailPage type="news" />} />
        <Route path="/news/:slug" element={<ArticleDetailPage type="news" />} />
        <Route path="/blog" element={<ContentListingPage type="blog" />} />
        <Route path="/blog/:slug" element={<ArticleDetailPage type="blog" />} />

        {/* Auth & Public Utility Routes */}
        <Route path="/apply" element={
          <ApplyProtected>
            <ApplyPage />
          </ApplyProtected>
        } />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route path="/personel-giris" element={<StaffLogin />} />
        <Route path="/auth/sso" element={<SSOPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/randevu/:id" element={<AppointmentTrackingPage />} />
        <Route path="/randevu-sorgula" element={<CustomerPortalPage />} />
        <Route path="/musteri-portali" element={<CustomerPortalPage />} />
        <Route path="/agent" element={<AgentLoginPage />} />
        <Route path="/agent/dashboard" element={<AgentDashboard />} />

        {/* Staff Routes */}
        <Route
          path="/staff/dashboard"
          element={
            <Protected role="staff">
              <StaffDashboard />
            </Protected>
          }
        />

        {/* Sadece Owner (SaaS Yöneticisi) Tarafından Erişilebilen Sayfalar */}
        <Route
          path="/owner/*"
          element={
            <Protected role="owner">
              <OwnerPage />
            </Protected>
          }
        />

        {/* İşletmeler Tarafından Erişilebilen Sayfalar */}
        <Route
          path="/business/*"
          element={
            <Protected>
              <BusinessPage />
            </Protected>
          }
        />
        <Route
          path="/business/quick-booking"
          element={
            <Protected>
              <QuickBookingPage />
            </Protected>
          }
        />

        {/* Root slug route - MUST BE LAST to not override other routes */}
        <Route path="/:slug" element={<BookingPage />} />
      </Routes>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3200,
          style: {
            background: "rgba(28, 28, 30, 0.92)",
            color: "#fff",
            borderRadius: "18px",
            padding: "12px 16px",
            fontSize: "14px",
            fontWeight: 500,
            backdropFilter: "blur(16px)",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.18)",
          },
        }}
      />
    </BranchProvider>
  );
}
