import dotenv from "dotenv";
import { Router } from "express";
import { Service } from "../models/Service.js";
import { Appointment } from "../models/Appointment.js";
import { Business } from "../models/Business.js";
import { Customer } from "../models/Customer.js";
import { RewardCode } from "../models/RewardCode.js";
import { getSlotsWithStatus } from "../services/availability.service.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { requireTenant } from "../middleware/tenant.js";
import {
  sendWhatsAppNotification,
  sendRewardNotification,
  sendWhatsAppTemplate,
} from "../utils/whatsapp.util.js";
import { createGoogleEvent } from "../utils/google.util.js";

dotenv.config();

console.log("TOKEN KONTROL:", !!process.env.WA_TOKEN);

const router = Router();

/**
 * GET /services/:slug
 * İlgili işletmenin aktif hizmetlerini listeler (slug ile)
 */
router.get(
  "/services/:slug",
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const business = await Business.findOne({ slug });

    if (!business) {
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı" });
    }

    // DÜZELTME: Sadece business_id (String) kullanıldı.
    const services = await Service.find({
      business_id: business.business_id,
      is_active: true,
    }).select(
      "name duration price currency description critical_points process_steps",
    );

    res.json({ success: true, data: services });
  }),
);

/**
 * GET /business/:slug
 * İşletme bilgilerini döndür (slug ile)
 */
router.get(
  "/business/:slug",
  asyncHandler(async (req, res) => {
    const business = await Business.findOne({ slug: req.params.slug })
      .select("-whatsapp_token -whatsapp_phone_number_id -wa_phone_number_id -google_calendar_tokens");
    if (!business) return res.status(404).json({ error: "İşletme bulunamadı" });

    // DÜZELTME: $or tuzağı temizlendi, sadece business_id araması yapılıyor.
    const services = await Service.find({ business_id: business.business_id, is_active: true });

    res.json({ business, services });
  }),
);

/**
 * GET /availability
 * Müsait saat dilimlerini döndürür
 */
router.get(
  "/availability",
  asyncHandler(async (req, res) => {
    const { slug, date, serviceDuration } = req.query;

    if (!slug || !date || !serviceDuration) {
      return res
        .status(400)
        .json({ success: false, message: "Parametreler eksik" });
    }

    const business = await Business.findOne({ slug });
    if (!business)
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı" });

    const duration = parseInt(serviceDuration, 10);
    if (isNaN(duration) || duration <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "serviceDuration geçerli olmalı" });
    }

    const { availableSlots, slots } = await getSlotsWithStatus(
      business._id,
      date,
      duration,
    );

    res.json({
      success: true,
      data: { slug, date, serviceDuration: duration, availableSlots, slots },
    });
  }),
);

/**
 * GET /tables-availability
 * Restoran/Rezervasyon için seçilen tarih ve saatteki müsait masaları döndürür
 */
router.get(
  "/tables-availability",
  asyncHandler(async (req, res) => {
    const { slug, date, time, duration = 90, guests = 1 } = req.query;
    if (!slug || !date || !time) {
      return res.status(400).json({ success: false, message: "slug, date ve time gereklidir" });
    }

    const business = await Business.findOne({ slug }).lean();
    if (!business) return res.status(404).json({ success: false, message: "İşletme bulunamadı" });

    const startDate = new Date(`${date}T${time}:00+03:00`);
    const durMin = Math.max(30, Number(duration) || 90);
    const endDate = new Date(startDate.getTime() + durMin * 60000);
    const minGuests = Math.max(1, Number(guests) || 1);

    const overlapping = await Appointment.find({
      business_id: business.business_id,
      starts_at: { $lt: endDate },
      ends_at: { $gt: startDate },
      status: { $nin: ["cancelled", "rejected", "no_show"] },
      table_id: { $ne: "" },
    })
      .select("table_id")
      .lean();

    const bookedIds = new Set(overlapping.map((a) => String(a.table_id)));

    const tables = (business.tables || [])
      .filter((t) => t.is_active !== false)
      .map((t, index) => {
        const idStr = String(t._id);
        const isBooked = bookedIds.has(idStr);
        const tooSmall = Number(t.capacity || 2) < minGuests;
        const defaultX = 18 + (index % 4) * 21;
        const defaultY = 24 + Math.floor(index / 4) * 24;
        return {
          _id: idStr,
          name: t.name,
          capacity: t.capacity,
          zone: t.zone || "Normal / İç Mekan",
          features: t.features || [],
          x: t.x ?? defaultX,
          y: t.y ?? defaultY,
          shape: t.shape || (t.capacity >= 6 ? "vip" : t.capacity >= 4 ? "rect" : "round"),
          rotation: t.rotation || 0,
          available: !isBooked && !tooSmall,
          reason: isBooked ? "booked" : tooSmall ? "capacity" : "available",
        };
      });

    res.json({
      success: true,
      data: tables,
      floor_plan: business.floor_plan || { theme: "wood", elements: [] },
    });
  })
);

/**
 * POST /book
 * Yeni bir randevu veya masa rezervasyonu oluşturur
 */
router.post(
  "/book",
  asyncHandler(async (req, res) => {
    const {
      slug,
      serviceId,
      starts_at,
      ends_at,
      customer,
      is_online,
      table_id = "",
      table_name = "",
      table_zone = "",
      guest_count = 1,
      booking_type = "appointment",
      note = "",
    } = req.body;

    if (!slug || !starts_at || !ends_at || !customer || (!serviceId && !table_id)) {
      return res
        .status(400)
        .json({ success: false, message: "Eksik parametre" });
    }

    const business = await Business.findOne({ slug });
    if (!business)
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı" });

    if (
      !customer.firstName ||
      !customer.lastName ||
      !customer.phone
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Müşteri bilgileri eksik" });
    }

    const startDate = new Date(starts_at);
    const endDate = new Date(ends_at);

    if (
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      startDate < new Date()
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Geçersiz veya geçmiş tarih" });
    }

    // Table reservation conflict check vs standard service capacity check
    if (table_id) {
      const tableConflict = await Appointment.countDocuments({
        business_id: business.business_id,
        table_id: String(table_id),
        starts_at: { $lt: endDate },
        ends_at: { $gt: startDate },
        status: { $nin: ["cancelled", "rejected", "no_show"] },
      });
      if (tableConflict > 0) {
        return res
          .status(400)
          .json({ success: false, message: "Seçilen masa bu saatte doludur, lütfen başka bir masa seçin." });
      }
    } else {
      const maxAllowed = business?.bookingSettings?.maxConcurrent || 1;
      const activeAppointmentsCount = await Appointment.countDocuments({
        business_id: business.business_id,
        starts_at: { $lt: endDate },
        ends_at: { $gt: startDate },
        status: { $nin: ["cancelled", "rejected", "no_show"] },
      });

      if (activeAppointmentsCount >= maxAllowed) {
        return res
          .status(400)
          .json({ success: false, message: "Seçilen saat doludur" });
      }
    }

    let existingCustomer = await Customer.findOne({
      business_id: business.business_id,
      phone: customer.phone,
    });

    if (!existingCustomer) {
      existingCustomer = await Customer.create({
        business_id: business.business_id,
        name: `${customer.firstName} ${customer.lastName}`,
        phone: customer.phone,
        email: customer.email || "",
      });
    }

    let appointment;
    try {
      const appointmentStatus =
        business.auto_approve_appointments !== false ? "approved" : "pending";

      appointment = await Appointment.create({
        business_id: business.business_id,
        customer_id: existingCustomer._id,
        customer_phone: customer.phone,
        service_id: serviceId || undefined,
        starts_at: startDate,
        ends_at: endDate,
        status: appointmentStatus,
        booking_type: table_id || booking_type === "reservation" ? "reservation" : "appointment",
        table_id: table_id ? String(table_id) : "",
        table_name: table_name || "",
        table_zone: table_zone || "",
        guest_count: Math.max(1, Number(guest_count) || 1),
        note: note || "",
      });
    } catch (error) {
      console.error("Appointment creation error:", error);
      return res.status(400).json({ success: false, message: error.message });
    }

    try {
      const dateStr = startDate.toISOString().split("T")[0];
      const timeStr = startDate.toTimeString().substring(0, 5);

      if (appointment.status === "approved") {
        const approvedMsg = `Merhaba ${customer.firstName} ${customer.lastName}, ${business.name} işletmesinden ${dateStr} - ${timeStr} için randevunuz başarıyla oluşturulmuş ve onaylanmıştır. Bizi tercih ettiğiniz için teşekkür ederiz.\n\nDetaylar, iptal ve takvim için tıklayın: https://tamvaktinde.com.tr/randevu/${appointment._id}`;
        await sendWhatsAppNotification(
          customer.phone,
          appointment._id.toString(),
          business.name || "İşletme",
          dateStr,
          timeStr,
          business,
          approvedMsg,
        );
      } else {
        const pendingMsg = `Merhaba ${customer.firstName} ${customer.lastName}, ${business.name} işletmesinden ${dateStr} - ${timeStr} için randevu talebiniz alınmıştır. İşletme onayladığında size tekrar bilgi verilecektir.\n\nDetaylar, iptal ve takvim için tıklayın: https://tamvaktinde.com.tr/randevu/${appointment._id}`;
        await sendWhatsAppNotification(
          customer.phone,
          appointment._id.toString(),
          business.name || "İşletme",
          dateStr,
          timeStr,
          business,
          pendingMsg,
        );
      }
    } catch (err) {
      console.error("WhatsApp bildirim hatası:", err);
    }

    try {
      if (is_online && business.google_calendar_tokens) {
        const service = await Service.findById(serviceId);
        const googleResponse = await createGoogleEvent(
          business.google_calendar_tokens,
          {
            serviceName: service?.name || "Randevu",
            phone: customer.phone,
            starts_at: startDate.toISOString(),
            ends_at: endDate.toISOString(),
          },
        );

        if (googleResponse?.data?.hangoutLink) {
          appointment.meet_url = googleResponse.data.hangoutLink;
          await appointment.save();
        }
      }
    } catch (err) {}

    try {
      if (
        business.integrations?.whatsappEnabled &&
        business.whatsapp_token &&
        business.whatsapp_phone_number_id &&
        business.phone
      ) {
        const service = await Service.findById(serviceId);
        const dateStr = startDate.toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        const timeStr = startDate.toLocaleTimeString("tr-TR", {
          hour: "2-digit",
          minute: "2-digit",
        });

        const parameters = [
          `${customer.firstName} ${customer.lastName}`,
          service?.name || "Randevu",
          `${dateStr} - ${timeStr}`,
        ];
        if (appointment.meet_url) parameters.push(appointment.meet_url);

        await sendWhatsAppTemplate(
          business.phone,
          "yeni_randevu_bildirimi",
          parameters,
          business,
        );
      }
    } catch (err) {}

    return res
      .status(201)
      .json({ success: true, message: "Randevu alındı", data: appointment });
  }),
);

/**
 * GET /track/:appointmentId
 */
router.get(
  "/track/:appointmentId",
  asyncHandler(async (req, res) => {
    try {
      const { appointmentId } = req.params;
      const appointment = await Appointment.findById(appointmentId);

      if (!appointment)
        return res
          .status(404)
          .json({ success: false, message: "Randevu bulunamadı" });

      // DÜZELTME: Sadece business_id araması
      const business = await Business.findOne({
        business_id: appointment.business_id,
      });

      let service = null;
      if (appointment.service_id) {
        service = await Service.findById(appointment.service_id);
      }

      let customer = null;
      if (appointment.customer_id) {
        customer = await Customer.findById(appointment.customer_id);
      }

      res.json({
        success: true,
        data: {
          appointment: {
            id: appointment._id,
            starts_at: appointment.starts_at,
            ends_at: appointment.ends_at,
            status: appointment.status,
            business_id: appointment.business_id,
            meet_url: appointment.meet_url || "",
            booking_type: appointment.booking_type || "appointment",
            table_name: appointment.table_name || "",
            table_zone: appointment.table_zone || "",
            guest_count: appointment.guest_count || 1,
          },
          service: service
            ? {
                id: service._id,
                name: service.name,
                duration: service.duration_minutes || service.duration,
                price: service.price,
              }
            : null,
          business: {
            name: business?.name || "İşletme",
            phone: business?.phone || "",
            slug: business?.slug || "",
            theme_color: business?.theme_color || "",
            reward_threshold: business?.reward_threshold || 10,
            bookingSettings: business?.bookingSettings || {
              cancellationBuffer: 120,
            },
            address: business?.address || "",
            map_url: business?.map_url || "",
            about_text: business?.about_text || "",
            logo_url: business?.logo_url || "",
            is_loyalty_enabled: business?.is_loyalty_enabled !== false,
          },
          customer: customer
            ? {
                _id: customer._id,
                name: customer.name,
                phone: customer.phone,
                loyalty_points: customer.loyalty_points || 0,
              }
            : null,
        },
      });
    } catch (error) {
      console.error("Track appointment error:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }),
);

router.patch(
  "/track/:appointmentId/cancel",
  asyncHandler(async (req, res) => {
    const { appointmentId } = req.params;
    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status: "cancelled" },
      { new: true },
    );
    if (!appointment)
      return res
        .status(404)
        .json({ success: false, message: "Randevu bulunamadı" });
    res.json({
      success: true,
      message: "Randevu iptal edildi",
      data: appointment,
    });
  }),
);

router.patch(
  "/track/:appointmentId/update",
  asyncHandler(async (req, res) => {
    const { appointmentId } = req.params;
    const { starts_at, ends_at } = req.body;

    if (!starts_at || !ends_at)
      return res.status(400).json({ success: false, message: "Tarih gerekli" });

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment)
      return res
        .status(404)
        .json({ success: false, message: "Randevu bulunamadı" });

    const existing = await Appointment.findOne({
      business_id: appointment.business_id,
      _id: { $ne: appointmentId },
      starts_at: { $lt: new Date(ends_at) },
      ends_at: { $gt: new Date(starts_at) },
      status: { $in: ["pending", "approved", "confirmed"] },
    });

    if (existing)
      return res.status(400).json({ success: false, message: "Saat doludur." });

    const updated = await Appointment.findByIdAndUpdate(
      appointmentId,
      { starts_at: new Date(starts_at), ends_at: new Date(ends_at) },
      { new: true },
    );

    res.json({ success: true, message: "Güncellendi.", data: updated });
  }),
);

router.get(
  "/customer/:phone",
  asyncHandler(async (req, res) => {
    const rawPhone = decodeURIComponent(req.params.phone || "").trim();
    const digits = rawPhone.replace(/\D/g, "");

    if (digits.length < 7) {
      return res.status(400).json({
        success: false,
        message: "Lütfen geçerli bir telefon numarası girin.",
      });
    }

    // Extract last 10 digits (standard TR mobile format: 5XXXXXXXXX)
    const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
    const phoneVariants = Array.from(
      new Set([
        rawPhone,
        digits,
        last10,
        `0${last10}`,
        `90${last10}`,
        `+90${last10}`,
        `+90 ${last10.slice(0, 3)} ${last10.slice(3, 6)} ${last10.slice(6, 8)} ${last10.slice(8)}`,
        `0${last10.slice(0, 3)} ${last10.slice(3, 6)} ${last10.slice(6, 8)} ${last10.slice(8)}`,
      ])
    );

    // Match either exact variants or regex ending with last10 digits
    const escapedLast10 = last10.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const flexiblePattern = new RegExp(escapedLast10.split("").join("\\D*") + "$");

    const matchingCustomers = await Customer.find({
      $or: [
        { phone: { $in: phoneVariants } },
        { phone: { $regex: flexiblePattern } },
      ],
    }).lean();

    const customerIds = matchingCustomers.map((c) => c._id);

    const appointments = await Appointment.find({
      $or: [
        { customer_phone: { $in: phoneVariants } },
        { customer_phone: { $regex: flexiblePattern } },
        ...(customerIds.length > 0 ? [{ customer_id: { $in: customerIds } }] : []),
      ],
    })
      .populate("service_id")
      .sort({ starts_at: -1 })
      .lean();

    // Enrich appointments with business details
    const businessIds = Array.from(new Set(appointments.map((a) => a.business_id).filter(Boolean)));
    const businesses = await Business.find({ business_id: { $in: businessIds } })
      .select("business_id name slug logo_url phone address theme_color reward_threshold bookingSettings")
      .lean();
    const businessMap = new Map(businesses.map((b) => [b.business_id, b]));

    const customerMap = new Map(matchingCustomers.map((c) => [c._id.toString(), c]));

    const enriched = appointments.map((apt) => {
      const biz = businessMap.get(apt.business_id) || null;
      const cust = apt.customer_id ? customerMap.get(apt.customer_id.toString()) : null;
      return {
        ...apt,
        business: biz
          ? {
              business_id: biz.business_id,
              name: biz.name,
              slug: biz.slug,
              logo_url: biz.logo_url || "",
              phone: biz.phone || "",
              address: biz.address || "",
              theme_color: biz.theme_color || "#3B82F6",
              reward_threshold: biz.reward_threshold || 10,
              bookingSettings: biz.bookingSettings || { cancellationBuffer: 120 },
            }
          : null,
        customer_name: cust?.name || "",
        customer_loyalty_points: cust?.loyalty_points || 0,
      };
    });

    const primaryCustomer = matchingCustomers[0]
      ? {
          name: matchingCustomers[0].name,
          phone: matchingCustomers[0].phone,
          total_loyalty_points: matchingCustomers.reduce((sum, c) => sum + (c.loyalty_points || 0), 0),
        }
      : null;

    res.json({
      success: true,
      count: enriched.length,
      customer: primaryCustomer,
      data: enriched,
    });
  }),
);

router.patch(
  "/:appointmentId/complete",
  requireAuth,
  requireRole("admin", "staff", "cashier", "dealer", "business"),
  requireTenant,
  asyncHandler(async (req, res) => {
    const { appointmentId } = req.params;
    const existing = await Appointment.findOne({
      _id: appointmentId,
      business_id: req.business_id,
    });

    if (!existing)
      return res.status(404).json({ success: false, message: "Bulunamadı" });

    if (existing.status === "completed") {
      return res.json({ success: true, message: "Zaten tamamlandı", data: existing });
    }

    existing.status = "completed";
    const appointment = await existing.save();

    let business = await Business.findOne({
      business_id: appointment.business_id,
    });
    let customer = await Customer.findById(appointment.customer_id);

    if (business && customer) {
      customer.loyalty_points = (customer.loyalty_points || 0) + 1;
      const threshold = business.reward_threshold || 10;

      if (customer.loyalty_points >= threshold) {
        const codeString = `NXA-WIN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        await RewardCode.create({
          business_id: business.business_id || business._id.toString(),
          customer_id: customer._id,
          code: codeString,
          discount_amount: 20,
          is_used: false,
        });
        customer.loyalty_points = 0;
        await sendRewardNotification(customer.phone, business.name, codeString, business);
      }
      await customer.save();
    }

    res.json({ success: true, message: "Tamamlandı", data: appointment });
  }),
);

export default router;
