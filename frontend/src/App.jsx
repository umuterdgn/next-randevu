import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Sayfaları Import Ediyoruz
import LandingPage from "./pages/LandingPage";
import ApplyPage from "./pages/ApplyPage";
import LoginPage from "./pages/LoginPage";
import OwnerPage from "./pages/OwnerPage";
import BusinessPage from "./pages/BusinessPage";
import BookingPage from "./pages/BookingPage";
import QuickBookingPage from "./pages/QuickBookingPage";
import AppointmentTrackingPage from "./pages/AppointmentTrackingPage";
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
        {/* Herkese Açık Sayfalar */}
        <Route path="/" element={<LandingPage />} />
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