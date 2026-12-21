import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const CASHIER_ALLOWED_PATHS = [
  "/business/appointments",
  "/business/customers",
  "/business/quick-booking",
];

export default function Protected({ children, role }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  // Redirect unauthenticated users to appropriate login page based on role
  if (!user) {
    if (role === "staff") {
      return <Navigate to="/personel-giris" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // Redirect staff members trying to access business owner routes (but allow cashier)
  if (user.role === "staff" && role !== "staff") {
    return <Navigate to="/staff/dashboard" replace />;
  }

  // Restrict cashier to allowed operational pages inside /business
  if (user.role === "cashier" && pathname.startsWith("/business")) {
    const allowed = CASHIER_ALLOWED_PATHS.some((p) => pathname.startsWith(p));
    if (!allowed) {
      return <Navigate to="/business/appointments" replace />;
    }
  }

  // Allow business, business_admin, cashier, and admin roles to access business routes
  if (role && user.role !== role && !(role === "admin" && (user.role === "business" || user.role === "business_admin" || user.role === "cashier" || user.role === "admin"))) {
    return <Navigate to={user.role === "owner" ? "/owner" : "/business"} replace />;
  }
  return children;
}