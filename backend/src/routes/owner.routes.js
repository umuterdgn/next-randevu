import { Router } from "express";
import bcrypt from "bcryptjs";
import { listBusinesses, stats } from "../controllers/owner.controller.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireRole, requireSaasOwner } from "../middleware/auth.js";
import {
  updateBusinessStatus,
  deleteBusiness,
  updateBusinessPlan,
} from "../controllers/owner.controller.js";
import { getSales } from "../services/owner.service.js";
import { Business } from "../models/Business.js";
import { User } from "../models/User.js";

const router = Router();

router.use(requireRole("owner"), requireSaasOwner);

router.get("/businesses", asyncHandler(listBusinesses));

// Owner creates a new business directly (with business_type: appointment | reservation | hybrid)
router.post("/businesses", asyncHandler(async (req, res) => {
  const {
    name,
    sector,
    business_type = "appointment",
    city = "",
    phone,
    email,
    password,
    owner_name,
    plan = "physical",
  } = req.body || {};

  if (!name?.trim() || !sector?.trim() || !phone?.trim() || !email?.trim()) {
    return res.status(400).json({
      success: false,
      message: "İşletme adı, sektör, telefon ve e-posta zorunludur.",
    });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "Bu e-posta adresiyle kayıtlı bir kullanıcı zaten mevcut.",
    });
  }

  const baseSlug = name
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const uniqueSuffix = Math.floor(100 + Math.random() * 900);
  const slugExists = await Business.findOne({ slug: baseSlug });
  const slug = slugExists ? `${baseSlug}-${uniqueSuffix}` : baseSlug || `isletme-${uniqueSuffix}`;
  const business_id = `biz_${Date.now()}_${uniqueSuffix}`;

  const validType = ["appointment", "reservation", "hybrid"].includes(business_type)
    ? business_type
    : "appointment";

  const defaultTables =
    validType === "reservation" || validType === "hybrid"
      ? [
          { name: "Masa 1", capacity: 2, zone: "Deniz Manzaralı", features: ["Deniz Manzarası", "Pencere Kenarı"], is_active: true },
          { name: "Masa 2", capacity: 4, zone: "Teras / Bahçe", features: ["Açık Hava"], is_active: true },
          { name: "Masa 3", capacity: 4, zone: "Normal / İç Mekan", features: ["Klima"], is_active: true },
          { name: "VIP Loca 1", capacity: 6, zone: "VIP Loca", features: ["Özel Alan", "Deniz Manzarası"], is_active: true },
        ]
      : [];

  const business = await Business.create({
    business_id,
    slug,
    name: name.trim(),
    sector: sector.trim(),
    business_type: validType,
    tables: defaultTables,
    city: city.trim(),
    phone: phone.trim(),
    email: normalizedEmail,
    plan: ["physical", "online", "full", "enterprise"].includes(plan) ? plan : "physical",
    is_active: true,
    payment_status: "paid",
  });

  const rawPass = password?.trim() || process.env.DEFAULT_ADMIN_PASSWORD || "Admin123%21";
  const hashedPassword = await bcrypt.hash(rawPass, 10);
  const user = await User.create({
    business_id: business.business_id,
    business_ref: business._id,
    name: owner_name?.trim() || name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password: hashedPassword,
    role: "business",
    is_active: true,
  });

  res.status(201).json({
    success: true,
    message: "İşletme ve yönetici hesabı başarıyla oluşturuldu.",
    data: { business, user: { _id: user._id, email: user.email, name: user.name } },
  });
}));

router.patch("/businesses/:id/type", asyncHandler(async (req, res) => {
  const { business_type } = req.body || {};
  if (!["appointment", "reservation", "hybrid"].includes(business_type)) {
    return res.status(400).json({ success: false, message: "Geçersiz işletme türü." });
  }
  const business = await Business.findByIdAndUpdate(
    req.params.id,
    { business_type },
    { new: true }
  );
  if (!business) {
    return res.status(404).json({ success: false, message: "İşletme bulunamadı." });
  }
  res.json({ success: true, data: business });
}));

router.get("/stats", asyncHandler(stats));

router.get("/sales", asyncHandler(async (req, res) => {
  try {
    const sales = await getSales();
    res.json({ success: true, data: sales });
  } catch (error) {
    console.error("Owner API Error - sales:", error.message, error.stack);
    res.status(500).json({ success: false, message: "Satış verileri çekilirken hata oluştu." });
  }
}));

router.patch("/businesses/:id/status", updateBusinessStatus);
router.patch("/businesses/:id/plan", asyncHandler(updateBusinessPlan));
router.delete("/businesses/:id", asyncHandler(deleteBusiness));

export default router;
