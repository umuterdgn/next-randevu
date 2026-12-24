import { Router } from "express";
import {
  addAppointment,
  addCustomer,
  addService,
  createRewardCode,
  dashboard,
  deleteServiceController,
  listAppointments,
  listCustomers,
  listServices,
  patchAppointmentStatus,
  patchRewardThreshold,
  updateServiceController,
  updateBusinessSettingsController,
  listStaff,
  addStaff,
  updateStaff,
  deleteStaff,
  redeemReward,
  uploadLogo,
  createBusinessFromUser,
  listProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getStaffAppointments,
  getStaffPerformance,
  updateAppointment,
  uploadContacts,
  createBranch,
  listBranches,
  addExtraServices,
} from "../controllers/business.controller.js";
import { generateImageController } from "../controllers/ai.controller.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireRole } from "../middleware/auth.js";
import { requireTenant } from "../middleware/tenant.js";
import { validate } from "../middleware/validate.js";
import { upload, uploadCsv } from "../middleware/upload.js";
import { Customer } from "../models/Customer.js";
import { sendCampaignMessage } from "../utils/whatsapp.util.js";
import {
  createAppointmentRules,
  createCustomerRules,
  createServiceRules,
  generateRewardRules,
  updateAppointmentStatusRules,
  updateThresholdRules,
} from "../validators/business.validators.js";
import { Business } from "../models/Business.js";
import { Appointment } from "../models/Appointment.js";
import { Service } from "../models/Service.js";
import { computeBusinessInsights, sendMonthlySummaryEmail } from "../services/analytics.service.js";

const router = Router();

// Route for creating business from SSO user (before tenant middleware; requireAuth already applied in app.js)
router.post(
  "/create-from-user",
  asyncHandler(createBusinessFromUser),
);

// All other routes require tenant (requireAuth already applied in app.js)
router.use(
  requireRole(
    "admin",
    "staff",
    "cashier",
    "dealer",
    "business",
    "business_admin",
    "owner",
  ),
  requireTenant,
);
router.get("/dashboard", asyncHandler(dashboard));
router.get("/services", asyncHandler(listServices));
router.post(
  "/services",
  validate(createServiceRules),
  asyncHandler(addService),
);
router.put(
  "/services/:id",
  validate(createServiceRules),
  asyncHandler(updateServiceController),
);
router.delete("/services/:id", asyncHandler(deleteServiceController));
router.get("/customers", asyncHandler(listCustomers));
router.post(
  "/customers",
  validate(createCustomerRules),
  asyncHandler(addCustomer),
);
router.get("/appointments", asyncHandler(listAppointments));
router.post(
  "/appointments",
  validate(createAppointmentRules),
  asyncHandler(addAppointment),
);
router.patch(
  "/appointments/:id/status",
  validate(updateAppointmentStatusRules),
  asyncHandler(patchAppointmentStatus),
);
router.patch("/appointments/:id", asyncHandler(updateAppointment));
router.patch(
  "/loyalty/threshold",
  validate(updateThresholdRules),
  asyncHandler(patchRewardThreshold),
);
router.post(
  "/loyalty/generate/:customerId",
  validate(generateRewardRules),
  asyncHandler(createRewardCode),
);

// DÜZELTİLDİ: $or tuzağı kaldırıldı
router.post(
  "/loyalty/settings",
  asyncHandler(async (req, res) => {
    const { reward_threshold, loyalty_symbol, business_id } = req.body;
    const idToUse = req.business_id || req.user?.business_id || business_id;

    const business = await Business.findOneAndUpdate(
      { business_id: idToUse },
      {
        reward_threshold: reward_threshold,
        loyalty_symbol: loyalty_symbol,
      },
      { new: true },
    );
    if (!business)
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı" });
    res.json({
      success: true,
      message: "Sadakat ayarları güncellendi",
      data: business,
    });
  }),
);

// DÜZELTİLDİ: $or tuzağı kaldırıldı
router.post(
  "/campaign/send",
  asyncHandler(async (req, res) => {
    const { campaignText, segment } = req.body;
    const idToUse = req.business_id || req.user?.business_id;

    if (!campaignText)
      return res
        .status(400)
        .json({ success: false, message: "Kampanya metni boş olamaz." });

    const business = await Business.findOne({ business_id: idToUse });
    const customers = await Customer.find({ business_id: idToUse.toString() });

    if (!business) {
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı." });
    }

    if (customers.length === 0)
      return res
        .status(404)
        .json({ success: false, message: "Gönderilecek müşteri bulunamadı." });

    let successCount = 0;

    console.log(
      `\n🚀 KAMPANYA GÖNDERİMİ BAŞLADI! Toplam Müşteri: ${customers.length}`,
    );

    for (const customer of customers) {
      if (customer.phone) {
        try {
          await sendCampaignMessage(
            customer.phone,
            campaignText,
            business?.name,
            business,
          );
          console.log(`✅ BAŞARILI: ${customer.phone}`);
          successCount++;
        } catch (err) {
          console.error(
            `❌ HATA (${customer.phone}):`,
            err.response?.data || err.message,
          );
        }
      }
    }

    console.log(`🏁 KAMPANYA BİTTİ: ${successCount} kişiye ulaştı.\n`);
    res.json({
      success: true,
      message: `${successCount} müşteriye kampanya başarıyla gönderildi.`,
      totalSent: successCount,
    });
  }),
);

// DÜZELTİLDİ: Settings GET Rotasındaki $or tuzağı kaldırıldı
router.get(
  "/settings",
  asyncHandler(async (req, res) => {
    const idToUse = req.business_id || req.user?.business_id;
    const business = await Business.findOne({ business_id: idToUse });

    if (!business)
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı" });
    res.json(business);
  }),
);

router.put("/settings", asyncHandler(updateBusinessSettingsController));
router.patch("/logo", upload.single("logo"), asyncHandler(uploadLogo));
router.post("/upload-contacts", uploadCsv.single("contacts"), asyncHandler(uploadContacts));
router.get("/staff", asyncHandler(listStaff));
router.post("/staff", asyncHandler(addStaff));
router.put("/staff/:id", asyncHandler(updateStaff));
router.delete("/staff/:id", asyncHandler(deleteStaff));
router.post("/redeem-reward", asyncHandler(redeemReward));
router.post("/ai/generate-image", asyncHandler(generateImageController));

// Product routes
router.get("/products", asyncHandler(listProducts));
router.post("/products", asyncHandler(addProduct));
router.put("/products/:id", asyncHandler(updateProduct));
router.delete("/products/:id", asyncHandler(deleteProduct));

// Branch routes (Enterprise only)
router.post("/branches", asyncHandler(createBranch));
router.get("/branches", asyncHandler(listBranches));

// Extra services route
router.patch("/appointments/:id/extra-services", asyncHandler(addExtraServices));

// Reschedule appointment / reservation (İşletme Panelinden Erteleme)
router.patch(
  "/appointments/:id/reschedule",
  asyncHandler(async (req, res) => {
    const { starts_at, ends_at, table_id, table_name, table_zone, guest_count, note } = req.body || {};
    if (!starts_at) {
      return res.status(400).json({ success: false, message: "Yeni başlangıç tarihi ve saati gereklidir." });
    }

    const existing = await Appointment.findOne({ _id: req.params.id, business_id: req.business_id });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Randevu/rezervasyon bulunamadı." });
    }

    const oldDurationMs =
      existing.ends_at && existing.starts_at
        ? Math.max(15 * 60000, new Date(existing.ends_at) - new Date(existing.starts_at))
        : 60 * 60000;

    const newStart = new Date(starts_at);
    const newEnd = ends_at ? new Date(ends_at) : new Date(newStart.getTime() + oldDurationMs);

    if (isNaN(newStart.getTime()) || isNaN(newEnd.getTime())) {
      return res.status(400).json({ success: false, message: "Geçersiz tarih formatı." });
    }

    existing.starts_at = newStart;
    existing.ends_at = newEnd;
    if (table_id !== undefined) existing.table_id = table_id;
    if (table_name !== undefined) existing.table_name = table_name;
    if (table_zone !== undefined) existing.table_zone = table_zone;
    if (guest_count !== undefined) existing.guest_count = Math.max(1, Number(guest_count) || 1);
    if (note !== undefined) existing.note = note;
    existing.reminder_sent = false;
    await existing.save();

    res.json({ success: true, message: "Randevu/rezervasyon başarıyla ertelendi.", data: existing });
  })
);

// Recurring appointments / reservations (Düzenli Randevu Oluşturma)
router.post(
  "/appointments/recurring",
  asyncHandler(async (req, res) => {
    const {
      customer_id,
      customer_phone = "",
      service_id,
      staff_id = null,
      starts_at,
      duration_minutes = 60,
      frequency = "weekly", // "weekly" | "biweekly" | "monthly"
      occurrences = 4,
      table_id = "",
      table_name = "",
      table_zone = "",
      guest_count = 1,
      note = "",
    } = req.body || {};

    if (!starts_at) {
      return res.status(400).json({ success: false, message: "Başlangıç tarihi ve saati zorunludur." });
    }

    const baseStart = new Date(starts_at);
    if (isNaN(baseStart.getTime())) {
      return res.status(400).json({ success: false, message: "Geçersiz başlangıç tarihi." });
    }

    const count = Math.max(2, Math.min(12, Number(occurrences) || 4));
    let durMin = Math.max(15, Number(duration_minutes) || 60);
    if (service_id) {
      const svc = await Service.findById(service_id).lean();
      if (svc?.duration) durMin = Number(svc.duration) || durMin;
    }

    let phoneToUse = customer_phone;
    if (customer_id && !phoneToUse) {
      const cust = await Customer.findById(customer_id).lean();
      if (cust?.phone) phoneToUse = cust.phone;
    }

    const groupId = `rec_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
    const created = [];

    for (let i = 0; i < count; i++) {
      const nextStart = new Date(baseStart);
      if (frequency === "biweekly") {
        nextStart.setDate(baseStart.getDate() + i * 14);
      } else if (frequency === "monthly") {
        nextStart.setMonth(baseStart.getMonth() + i);
      } else {
        nextStart.setDate(baseStart.getDate() + i * 7);
      }
      const nextEnd = new Date(nextStart.getTime() + durMin * 60000);

      const apt = await Appointment.create({
        business_id: req.business_id,
        customer_id: customer_id || undefined,
        customer_phone: phoneToUse,
        service_id: service_id || undefined,
        staff_id: staff_id || null,
        starts_at: nextStart,
        ends_at: nextEnd,
        status: "approved",
        note: note || `Düzenli kayıt (${i + 1}/${count})`,
        booking_type: table_id ? "reservation" : "appointment",
        table_id,
        table_name,
        table_zone,
        guest_count: Math.max(1, Number(guest_count) || 1),
        is_recurring: true,
        recurrence_group_id: groupId,
        recurrence_rule: frequency,
      });
      created.push(apt);
    }

    res.status(201).json({
      success: true,
      message: `${created.length} adet düzenli randevu başarıyla oluşturuldu.`,
      count: created.length,
      data: created,
    });
  })
);

// Tables / Zones & 2D/3D Floor Plan Management (Restoran & Rezervasyon Masaları CRUD)
router.get(
  "/tables",
  asyncHandler(async (req, res) => {
    const business = await Business.findOne({ business_id: req.business_id })
      .select("tables business_type floor_plan")
      .lean();
    res.json({
      success: true,
      business_type: business?.business_type || "appointment",
      data: business?.tables || [],
      floor_plan: business?.floor_plan || { theme: "wood", elements: [] },
    });
  })
);

// Helper: find a clean non-overlapping (x, y) position on the floor plan
function findFreeTableSpot(existingTables = []) {
  const occupied = existingTables
    .filter((t) => typeof t.x === "number" && typeof t.y === "number")
    .map((t) => ({ x: t.x, y: t.y }));

  const candidates = [];
  for (const y of [26, 46, 66, 84]) {
    for (const x of [18, 39, 60, 81]) {
      candidates.push({ x, y });
    }
  }
  for (const y of [36, 56, 76]) {
    for (const x of [28, 49, 70]) {
      candidates.push({ x, y });
    }
  }

  for (const c of candidates) {
    const tooClose = occupied.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 12);
    if (!tooClose) return c;
  }

  const idx = existingTables.length;
  return {
    x: Math.max(12, Math.min(88, 18 + (idx % 4) * 21)),
    y: Math.max(20, Math.min(86, 26 + (Math.floor(idx / 4) % 4) * 19)),
  };
}

router.put(
  "/floor-plan",
  asyncHandler(async (req, res) => {
    const { theme = "wood", elements = [], tablePositions = [] } = req.body || {};
    const business = await Business.findOne({ business_id: req.business_id })
      .select("tables floor_plan")
      .lean();
    if (!business) return res.status(404).json({ success: false, message: "İşletme bulunamadı." });

    const validTheme = ["wood", "marble", "terrace", "dark"].includes(theme) ? theme : "wood";
    const validTypes = new Set(["sea", "pool", "window", "bar", "door", "plant", "stage", "wall"]);

    const cleanElements = (Array.isArray(elements) ? elements : [])
      .filter((el) => el && validTypes.has(el.type))
      .map((el) => ({
        id: String(el.id || `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
        type: el.type,
        label: String(el.label || "").trim().slice(0, 40),
        x: Math.max(0, Math.min(100, Number(el.x) || 50)),
        y: Math.max(0, Math.min(100, Number(el.y) || 50)),
        width: Math.max(4, Math.min(100, Number(el.width) || 16)),
        height: Math.max(4, Math.min(100, Number(el.height) || 10)),
        rotation: Number(el.rotation) || 0,
      }));

    const nextFloorPlan = {
      theme: validTheme,
      elements: cleanElements,
    };

    const existingTables = Array.isArray(business.tables) ? business.tables : [];
    const posMap = new Map(
      (Array.isArray(tablePositions) ? tablePositions : []).map((p) => [String(p._id || p.id), p])
    );

    const updatedTables = existingTables.map((tbl) => {
      const upd = posMap.get(String(tbl._id));
      if (!upd) return tbl;
      return {
        ...tbl,
        x: upd.x !== undefined && upd.x !== null ? Math.max(4, Math.min(96, Number(upd.x))) : tbl.x,
        y: upd.y !== undefined && upd.y !== null ? Math.max(4, Math.min(96, Number(upd.y))) : tbl.y,
        shape: upd.shape && ["round", "rect", "booth", "vip"].includes(upd.shape) ? upd.shape : tbl.shape,
        rotation: upd.rotation !== undefined ? Number(upd.rotation) || 0 : tbl.rotation,
        capacity:
          upd.capacity !== undefined && upd.capacity !== null
            ? Math.max(1, Number(upd.capacity) || 2)
            : tbl.capacity,
        name: upd.name !== undefined && String(upd.name).trim() ? String(upd.name).trim() : tbl.name,
        zone: upd.zone !== undefined && String(upd.zone).trim() ? String(upd.zone).trim() : tbl.zone,
      };
    });

    const updated = await Business.findOneAndUpdate(
      { business_id: req.business_id },
      { $set: { floor_plan: nextFloorPlan, tables: updatedTables } },
      { new: true }
    )
      .select("tables floor_plan")
      .lean();

    res.json({
      success: true,
      message: "Kroki ve masa dizilimi başarıyla kaydedildi!",
      data: updated?.tables || [],
      floor_plan: updated?.floor_plan || nextFloorPlan,
    });
  })
);

router.post(
  "/tables",
  asyncHandler(async (req, res) => {
    const {
      name,
      capacity = 2,
      zone = "Normal / İç Mekan",
      features = [],
      is_active = true,
      x,
      y,
      shape,
      rotation = 0,
    } = req.body || {};
    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: "Masa / alan adı gereklidir." });
    }
    const existing = await Business.findOne({ business_id: req.business_id })
      .select("tables")
      .lean();
    if (!existing) return res.status(404).json({ success: false, message: "İşletme bulunamadı." });

    const cap = Math.max(1, Number(capacity) || 2);
    const validShape = ["round", "rect", "booth", "vip"].includes(shape)
      ? shape
      : cap >= 6
        ? "vip"
        : cap >= 4
          ? "rect"
          : "round";

    const autoSpot = findFreeTableSpot(existing.tables || []);
    const newTable = {
      name: name.trim(),
      capacity: cap,
      zone: String(zone || "Normal / İç Mekan").trim() || "Normal / İç Mekan",
      features: Array.isArray(features) ? features : [],
      is_active: Boolean(is_active),
      x: x !== undefined && x !== null && !Number.isNaN(Number(x)) ? Math.max(4, Math.min(96, Number(x))) : autoSpot.x,
      y: y !== undefined && y !== null && !Number.isNaN(Number(y)) ? Math.max(4, Math.min(96, Number(y))) : autoSpot.y,
      shape: validShape,
      rotation: Number(rotation) || 0,
    };

    const updated = await Business.findOneAndUpdate(
      { business_id: req.business_id },
      { $push: { tables: newTable } },
      { new: true }
    )
      .select("tables")
      .lean();

    const tablesList = updated?.tables || [];
    res.status(201).json({
      success: true,
      data: tablesList,
      created: tablesList[tablesList.length - 1] || null,
    });
  })
);

router.put(
  "/tables/:tableId",
  asyncHandler(async (req, res) => {
    const { name, capacity, zone, features, is_active, x, y, shape, rotation } = req.body || {};
    const setFields = {};
    if (name !== undefined && String(name).trim()) setFields["tables.$.name"] = String(name).trim();
    if (capacity !== undefined) setFields["tables.$.capacity"] = Math.max(1, Number(capacity) || 2);
    if (zone !== undefined) setFields["tables.$.zone"] = String(zone).trim();
    if (features !== undefined && Array.isArray(features)) setFields["tables.$.features"] = features;
    if (is_active !== undefined) setFields["tables.$.is_active"] = Boolean(is_active);
    if (x !== undefined && x !== null && !Number.isNaN(Number(x))) {
      setFields["tables.$.x"] = Math.max(4, Math.min(96, Number(x)));
    }
    if (y !== undefined && y !== null && !Number.isNaN(Number(y))) {
      setFields["tables.$.y"] = Math.max(4, Math.min(96, Number(y)));
    }
    if (shape && ["round", "rect", "booth", "vip"].includes(shape)) setFields["tables.$.shape"] = shape;
    if (rotation !== undefined) setFields["tables.$.rotation"] = Number(rotation) || 0;

    const updated = await Business.findOneAndUpdate(
      { business_id: req.business_id, "tables._id": req.params.tableId },
      { $set: setFields },
      { new: true }
    )
      .select("tables")
      .lean();

    if (!updated) return res.status(404).json({ success: false, message: "Masa bulunamadı." });
    res.json({ success: true, data: updated.tables || [] });
  })
);

router.delete(
  "/tables/:tableId",
  asyncHandler(async (req, res) => {
    const updated = await Business.findOneAndUpdate(
      { business_id: req.business_id },
      { $pull: { tables: { _id: req.params.tableId } } },
      { new: true }
    )
      .select("tables")
      .lean();

    if (!updated) return res.status(404).json({ success: false, message: "İşletme bulunamadı." });
    res.json({ success: true, data: updated.tables || [] });
  })
);

// Data-Driven Campaign Analytics & Monthly Summary Email
router.get(
  "/analytics/insights",
  asyncHandler(async (req, res) => {
    const days = Math.max(7, Math.min(365, Number(req.query.days) || 90));
    const insights = await computeBusinessInsights(req.business_id, days);
    res.json({ success: true, data: insights });
  })
);

router.post(
  "/analytics/send-monthly-summary",
  asyncHandler(async (req, res) => {
    const business = await Business.findOne({ business_id: req.business_id }).lean();
    if (!business) return res.status(404).json({ success: false, message: "İşletme bulunamadı." });
    await sendMonthlySummaryEmail(business);
    res.json({
      success: true,
      message: `Aylık özet e-postası ${business.email} adresine gönderildi!`,
    });
  })
);

// Staff routes
router.get("/staff/appointments", requireRole("staff"), asyncHandler(getStaffAppointments));
router.get("/staff/performance", requireRole("admin", "business", "business_admin", "owner"), asyncHandler(getStaffPerformance));

/**
 * GET /:businessId/calendar.ics
 * Generate ICS feed for all business appointments (tenant-isolated)
 */
router.get("/:businessId/calendar.ics", async (req, res) => {
  try {
    const { businessId } = req.params;
    if (req.user?.role !== "owner" && req.business_id !== businessId) {
      return res.status(403).send("Forbidden");
    }

    // DÜZELTİLDİ: Calendar için sadece business_id araması yapıldı.
    const business = await Business.findOne({ business_id: businessId });
    if (!business) {
      return res.status(404).send("Business not found");
    }

    const appointments = await Appointment.find({
      business_id: businessId.toString(),
    })
      .populate("service_id")
      .sort({ starts_at: 1 });

    const icsEvents = appointments
      .map((appt) => {
        const startDate = new Date(appt.starts_at);
        const endDate = new Date(appt.ends_at);

        // Format dates for ICS: YYYYMMDDTHHMMSSZ
        const formatICSDate = (date) => {
          return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        };

        const customerPhone = appt.customer_phone || "";
        const serviceName = appt.service_id?.name || "Randevu";

        return [
          "BEGIN:VEVENT",
          `UID:${appt._id}@tamvaktinde.com.tr`,
          `DTSTART:${formatICSDate(startDate)}`,
          `DTEND:${formatICSDate(endDate)}`,
          `SUMMARY:${serviceName}`,
          `DESCRIPTION:Müşteri: ${customerPhone}\\nDurum: ${appt.status}`,
          `LOCATION:${business.address || business.name || ""}`,
          `STATUS:${appt.status === "cancelled" ? "CANCELLED" : "CONFIRMED"}`,
          "END:VEVENT",
        ].join("\r\n");
      })
      .join("\r\n");

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Nexa//Next Randevu//TR",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${business.name}`,
      `X-WR-TIMEZONE:Europe/Istanbul`,
      "BEGIN:VTIMEZONE",
      "TZID:Europe/Istanbul",
      "BEGIN:DAYLIGHT",
      "TZOFFSETFROM:+0200",
      "TZOFFSETTO:+0300",
      "DTSTART:19700329T020000",
      "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
      "TZNAME:EEST",
      "END:DAYLIGHT",
      "BEGIN:STANDARD",
      "TZOFFSETFROM:+0300",
      "TZOFFSETTO:+0200",
      "DTSTART:19701025T030000",
      "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
      "TZNAME:EET",
      "END:STANDARD",
      "END:VTIMEZONE",
      icsEvents,
      "END:VCALENDAR",
    ].join("\r\n");

    res.set("Content-Type", "text/calendar; charset=utf-8");
    res.set(
      "Content-Disposition",
      `attachment; filename="${business.name}_calendar.ics"`,
    );
    res.send(icsContent);
  } catch (error) {
    console.error("Calendar ICS generation error:", error);
    res.status(500).send("Server error");
  }
});

export default router;
