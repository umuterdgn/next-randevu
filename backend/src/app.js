import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { apiUsageLogger } from "./middleware/apiUsageLogger.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import appRoutes from "./routes/applications.routes.js";
import ownerRoutes from "./routes/owner.routes.js";
import businessRoutes from "./routes/business.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import financeRoutes from "./routes/finance.routes.js";
import agentRoutes from "./routes/agent.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import internalRoutes from "./routes/internal.routes.js";
import supportRoutes from "./routes/support.routes.js";

const app = express();

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "https://tamvaktinde.com.tr",
  "https://www.tamvaktinde.com.tr",
  "https://nxa.com.tr",
  "https://www.nxa.com.tr",
  "http://localhost:5173",
  "http://localhost:5174",
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    // Eğer origin yoksa (Postman/S2S vb.), listede varsa VEYA Vercel önizleme linkiyse izin ver
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      origin.endsWith(".vercel.app") ||
      origin.endsWith(".tamvaktinde.com.tr")
    ) {
      callback(null, true);
    } else {
      callback(new Error("CORS policy violation at origin: " + origin));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "x-branch-id",
    "x-nxa-secret-key",
    "x-nxa-webhook-secret",
  ],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

// Ensure MongoDB connection is ready on serverless cold starts (skip OPTIONS & health)
app.use(async (req, _res, next) => {
  if (req.method === "OPTIONS" || req.path === "/api/health") {
    return next();
  }
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// Body parser'ı önce tanımla (webhook için gerekli)
app.use(express.json({ limit: "100kb" }));

// Morgan logger'ı webhook'tan önce tanımla ki loglar görünsün
app.use(morgan("dev"));

// Webhook rotasını helmet'ten önce tanımla
app.use("/api/webhook", webhookRoutes);

// Internal S2S routes (no auth, secret key validation in route)
app.use("/api/internal", internalRoutes);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(apiUsageLogger);

// Herkese Açık (Public) Rotalar
app.use("/api/auth", authRoutes);
app.use("/api/booking", bookingRoutes);
app.use("/api/agent", agentRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/calendar", calendarRoutes);
app.get("/api/health", async (_req, res) => {
  try {
    const conn = await connectDB();
    res.json({ ok: true, db: conn.readyState === 1 ? "connected" : "disconnected", dbName: conn.name });
  } catch (err) {
    res.status(503).json({ ok: false, db: "error", message: err.message });
  }
});

// KARIŞIK ROTA: Hem public (Başvuru) hem gizli (Onaylama) işlemleri var.
// O yüzden kilidi burada değil, dosyanın kendi içinde uygulayacağız.
app.use("/api/applications", appRoutes);

// TAMAMEN GİZLİ ROTALAR (requireAuth'u sadece bunlara veriyoruz)
app.use("/api/owner", requireAuth, ownerRoutes);
app.use("/api/business", requireAuth, businessRoutes);
app.use("/api/ai", requireAuth, aiRoutes);
app.use("/api/business", requireAuth, financeRoutes);
app.use("/api/payment", requireAuth, paymentRoutes);
app.use("/api/support", supportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
