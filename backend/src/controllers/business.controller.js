import {
  createAppointment,
  createCustomer,
  createService,
  deleteService,
  generateRewardCode,
  getAppointments,
  getCustomers,
  getDashboardStats,
  getServices,
  updateAppointmentStatus,
  updateRewardThreshold,
  updateService,
  updateBusinessSettings,
} from "../services/business.service.js";
import { logAudit } from "../services/audit.service.js";
import { Appointment } from "../models/Appointment.js";
import { Business } from "../models/Business.js";
import { Customer } from "../models/Customer.js";
import { Cari } from "../models/Cari.js";
import { Transaction } from "../models/Transaction.js";
import { Service } from "../models/Service.js";
import { Staff } from "../models/Staff.js";
import { User } from "../models/User.js";
import { Product } from "../models/Product.js";
import { RewardCode } from "../models/RewardCode.js";
import { signToken } from "../utils/jwt.js";
import crypto from "crypto";

export const dashboard = async (req, res) => {
  const data = await getDashboardStats(req.business_id);
  res.json(data);
};

export const listServices = async (req, res) => {
  const data = await getServices(req.business_id);
  res.json(data);
};

export const addService = async (req, res) => {
  try {
    const data = await createService(req.business_id, req.body);
    await logAudit({
      business_id: req.business_id,
      user_id: req.user?._id || null,
      action: "SERVICE_CREATED",
      method: req.method,
      path: req.originalUrl,
      status_code: 201,
      ip: req.ip || "",
      user_agent: req.headers["user-agent"] || "",
      meta: { service_id: data._id, name: data.name },
    });
    res.status(201).json(data);
  } catch (error) {
    console.error("Service creation error:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Bu isimde bir servis zaten mevcut.",
      });
    }
    res.status(400).json({
      success: false,
      message: error.message || "Servis eklenirken hata oluştu.",
    });
  }
};

export const updateServiceController = async (req, res) => {
  const data = await updateService(req.business_id, req.params.id, req.body);
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "SERVICE_UPDATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 200,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { service_id: req.params.id },
  });
  res.json(data);
};

export const deleteServiceController = async (req, res) => {
  const data = await deleteService(req.business_id, req.params.id);
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "SERVICE_DELETED",
    method: req.method,
    path: req.originalUrl,
    status_code: 200,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { service_id: req.params.id },
  });
  res.json(data);
};

export const listCustomers = async (req, res) => {
  const { phone } = req.query;
  if (phone) {
    const cleanPhone = String(phone).replace(/\D/g, "");
    const variants = [
      String(phone).trim(),
      cleanPhone,
      cleanPhone.startsWith("0") ? "90" + cleanPhone.substring(1) : cleanPhone,
      cleanPhone.startsWith("90") ? "0" + cleanPhone.substring(2) : cleanPhone,
    ].filter(Boolean);
    const matched = await Customer.find({
      business_id: req.business_id,
      phone: { $in: variants },
    }).sort({ createdAt: -1 });
    return res.json(matched);
  }
  const data = await getCustomers(req.business_id);
  res.json(data);
};

export const addCustomer = async (req, res) => {
  const data = await createCustomer(req.business_id, req.body);
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "CUSTOMER_CREATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 201,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { customer_id: data._id, name: data.name },
  });
  res.status(201).json(data);
};

export const listAppointments = async (req, res) => {
  const filters = {
    date: req.query.date,
    search: req.query.search,
    status: req.query.status,
  };
  const data = await getAppointments(req.business_id, filters);
  res.json(data);
};

export const addAppointment = async (req, res) => {
  console.log("🔴 DİKKAT: ADMIN RANDEVU İSTEĞİ BURAYA GELDİ!", req.body);

  const data = await createAppointment(req.business_id, req.body);

  console.log("🚀 ADMIN RANDEVU OLUŞTU, WHATSAPP TETİKLENİYOR...", data._id);

  // WhatsApp notification for admin bookings
  try {
    const { Customer } = await import("../models/Customer.js");
    const { Business } = await import("../models/Business.js");
    const { sendWhatsAppNotification } =
      await import("../utils/whatsapp.util.js");

    const customer = await Customer.findById(req.body.customer_id);
    // DÜZELTİLDİ: $or tuzağı kaldırıldı
    const business = await Business.findOne({ business_id: req.business_id });

    if (customer?.phone && business) {
      const startObj = new Date(data.starts_at);
      const appointmentDate = startObj.toLocaleDateString("tr-TR");
      const appointmentTime = startObj.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      });

      await sendWhatsAppNotification(
        customer.phone,
        data._id,
        business.name,
        appointmentDate,
        appointmentTime,
        business,
      );
      console.log("✅ ADMIN WA BAŞARILI");
    }
  } catch (waError) {
    console.error(
      "❌ ADMIN WHATSAPP HATASI:",
      waError?.response?.data || waError.message,
    );
  }

  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "APPOINTMENT_CREATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 201,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { appointment_id: data._id },
  });
  res.status(201).json(data);
};

export const patchAppointmentStatus = async (req, res) => {
  const oldAppointment = await Appointment.findOne({
    _id: req.params.id,
    business_id: req.business_id,
  });
  if (!oldAppointment) {
    return res.status(404).json({ message: "Randevu bulunamadı" });
  }

  const data = await updateAppointmentStatus(
    req.business_id,
    req.params.id,
    req.body.status,
  );

  const newlyCompleted =
    req.body.status === "completed" && oldAppointment.status !== "completed";

  if (newlyCompleted) {
    // Update customer loyalty points - use business_id to ensure correct customer
    if (data.customer_id) {
      const customer = await Customer.findOneAndUpdate(
        { _id: data.customer_id, business_id: req.business_id },
        { $inc: { loyalty_points: 1, visit_count: 1 } },
        { new: true },
      );
      console.log(
        "DEBUG: Customer loyalty points updated:",
        customer?.loyalty_points,
      );
    }

    // Auto-deduct stock for consumed products
    try {
      const serviceDetails = data.service_id ? await Service.findById(data.service_id) : null;

      if (serviceDetails && serviceDetails.consumed_products && serviceDetails.consumed_products.length > 0) {
        for (const item of serviceDetails.consumed_products) {
          await Product.findByIdAndUpdate(
            item.product_id,
            { $inc: { stock: -item.quantity } }
          );
        }
        console.log("📦 Stoklar otomatik olarak düşüldü!");
      }
    } catch (stockError) {
      console.error("Stok düşürme hatası:", stockError);
    }
  }

  // Handle payment_status and Cari accounting (only once on completion to prevent double-billing)
  if (newlyCompleted && req.body.payment_status && data.customer_id) {
    const primaryService = data.service_id ? await Service.findById(data.service_id) : null;
    const extraServices =
      data.services && data.services.length > 0
        ? await Service.find({ _id: { $in: data.services } })
        : [];
    const extraTotal = extraServices
      .filter((s) => !primaryService || s._id.toString() !== primaryService._id.toString())
      .reduce((sum, s) => sum + (s.price || 0), 0);
    const amount = (primaryService?.price || 0) + extraTotal;
    const serviceLabel = primaryService?.name || "Hizmet";

    if (req.body.payment_status === "unpaid" && amount > 0) {
      // Record debt to Cari
      let cari = await Cari.findOne({
        business_id: req.business_id,
        entity_type: "customer",
        entity_id: data.customer_id,
      });
      if (!cari) {
        cari = await Cari.create({
          business_id: req.business_id,
          entity_type: "customer",
          entity_id: data.customer_id,
          total_debt: 0,
          total_paid: 0,
          total_balance: 0,
          transactions: [],
        });
      }
      cari.total_debt += amount;
      cari.total_balance = cari.total_debt - cari.total_paid;
      cari.transactions.push({
        date: new Date(),
        amount,
        type: "debt",
        description: `Randevu ödemesi - ${serviceLabel}`,
        remaining_amount: amount,
      });
      await cari.save();
    } else if (req.body.payment_status === "paid" && amount > 0) {
      // Handle immediate payment - record debt (fully settled) and payment
      let cari = await Cari.findOne({
        business_id: req.business_id,
        entity_type: "customer",
        entity_id: data.customer_id,
      });
      if (!cari) {
        cari = await Cari.create({
          business_id: req.business_id,
          entity_type: "customer",
          entity_id: data.customer_id,
          total_debt: 0,
          total_paid: 0,
          total_balance: 0,
          transactions: [],
        });
      }

      // Record debt with remaining_amount: 0 since it is paid immediately
      cari.total_debt += amount;
      cari.transactions.push({
        date: new Date(),
        amount,
        type: "debt",
        description: `Randevu ödemesi - ${serviceLabel}`,
        remaining_amount: 0,
      });

      // Record payment immediately
      cari.total_paid += amount;
      cari.total_balance = cari.total_debt - cari.total_paid;
      cari.transactions.push({
        date: new Date(),
        amount,
        type: "payment",
        description: `Nakit ödeme - ${serviceLabel}`,
      });
      await cari.save();

      // Record income to Transaction
      await Transaction.create({
        business_id: req.business_id,
        type: "income",
        amount,
        description: `Randevu ödemesi - ${serviceLabel}`,
      });
    }

    // Update appointment payment_status
    data.payment_status = req.body.payment_status;
    await Appointment.findByIdAndUpdate(req.params.id, {
      payment_status: req.body.payment_status,
    });
  }

  res.json(data);
};

export const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { staff_id } = req.body;

    const appointment = await Appointment.findOneAndUpdate(
      { _id: id, business_id: req.business_id },
      { staff_id },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ success: false, message: "Randevu bulunamadı" });
    }

    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error("Update appointment error:", error);
    res.status(500).json({ success: false, message: "Randevu güncellenirken hata oluştu" });
  }
};

export const patchRewardThreshold = async (req, res) => {
  const data = await updateRewardThreshold(
    req.business_id,
    req.body.reward_threshold,
  );
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "LOYALTY_THRESHOLD_UPDATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 200,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { reward_threshold: req.body.reward_threshold },
  });
  res.json(data);
};

export const updateBusinessSettingsController = async (req, res) => {
  console.log("🔴 FRONTEND'DEN GELEN HAM BODY:", req.body);

  const {
    name,
    phone,
    address,
    theme_color,
    logo_url,
    reward_threshold,
    is_loyalty_enabled,
    bookingSettings,
    integrations,
    whatsapp_token,
    whatsapp_phone_number_id,
    auto_approve_appointments,
  } = req.body;

  const final_about_text =
    req.body.about_text !== undefined
      ? req.body.about_text
      : req.body.aboutText !== undefined
        ? req.body.aboutText
        : "";
  const final_map_url =
    req.body.map_url !== undefined
      ? req.body.map_url
      : req.body.mapUrl !== undefined
        ? req.body.mapUrl
        : "";

  // DÜZELTİLDİ: $or tuzağı kaldırıldı
  const existingBusiness = await Business.findOne({
    business_id: req.business_id,
  });

  const updateData = {
    name,
    phone,
    address,
    theme_color,
    logo_url,
    reward_threshold,
    about_text: final_about_text || existingBusiness?.about_text || "",
    map_url: final_map_url || existingBusiness?.map_url || "",
    is_loyalty_enabled,
    bookingSettings,
    integrations,
    whatsapp_token:
      whatsapp_token !== undefined
        ? whatsapp_token
        : existingBusiness?.whatsapp_token || "",
    whatsapp_phone_number_id:
      whatsapp_phone_number_id !== undefined
        ? whatsapp_phone_number_id
        : existingBusiness?.whatsapp_phone_number_id || "",
    auto_approve_appointments:
      auto_approve_appointments !== undefined
        ? auto_approve_appointments
        : (existingBusiness?.auto_approve_appointments ?? true),
  };

  console.log("📦 VERİTABANINA GÖNDERİLEN NET DATA:", updateData);

  const data = await updateBusinessSettings(req.business_id, updateData);

  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "BUSINESS_SETTINGS_UPDATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 200,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { settings: updateData },
  });

  res.json(data);
};

export const createRewardCode = async (req, res) => {
  const data = await generateRewardCode(req.business_id, req.params.customerId);
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "REWARD_CODE_CREATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 201,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { reward_code_id: data._id, customer_id: req.params.customerId },
  });
  res.status(201).json(data);
};

export const listStaff = async (req, res) => {
  const staff = await Staff.find({ business_id: req.business_id }).sort({
    createdAt: -1,
  });
  res.json(staff);
};

export const addStaff = async (req, res) => {
  const { name, role, phone, email, password, working_hours } = req.body;
  
  // Hash password if provided
  let hashedPassword;
  if (password) {
    const bcrypt = await import("bcryptjs");
    hashedPassword = await bcrypt.hash(password, 10);
  } else {
    // Generate random password if not provided
    const crypto = await import("crypto");
    const randomPassword = crypto.randomBytes(12).toString('hex');
    const bcrypt = await import("bcryptjs");
    hashedPassword = await bcrypt.hash(randomPassword, 10);
  }

  const staff = await Staff.create({
    business_id: req.business_id,
    name,
    role,
    phone,
    email,
    password: hashedPassword,
    working_hours: working_hours || [],
  });
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "STAFF_CREATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 201,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { staff_id: staff._id, name, role },
  });
  staff.password = undefined;
  res.status(201).json(staff);
};

export const updateStaff = async (req, res) => {
  const { name, role, phone, email, is_active, password, working_hours } = req.body;
  const updatePayload = {};
  if (name !== undefined) updatePayload.name = name;
  if (role !== undefined) updatePayload.role = role;
  if (phone !== undefined) updatePayload.phone = phone;
  if (email !== undefined) updatePayload.email = email;
  if (is_active !== undefined) updatePayload.is_active = is_active;
  if (working_hours !== undefined) updatePayload.working_hours = working_hours;
  if (password && String(password).trim().length > 0) {
    const bcrypt = await import("bcryptjs");
    updatePayload.password = await bcrypt.hash(String(password), 10);
  }

  const staff = await Staff.findOneAndUpdate(
    { _id: req.params.id, business_id: req.business_id },
    updatePayload,
    { new: true, runValidators: true },
  );
  if (!staff) {
    return res.status(404).json({ error: "Staff not found" });
  }
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "STAFF_UPDATED",
    method: req.method,
    path: req.originalUrl,
    status_code: 200,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { staff_id: staff._id, name: staff.name, role: staff.role },
  });
  res.json(staff);
};

export const deleteStaff = async (req, res) => {
  const staff = await Staff.findOneAndDelete({
    _id: req.params.id,
    business_id: req.business_id,
  });
  if (!staff) {
    return res.status(404).json({ error: "Staff not found" });
  }
  await logAudit({
    business_id: req.business_id,
    user_id: req.user?._id || null,
    action: "STAFF_DELETED",
    method: req.method,
    path: req.originalUrl,
    status_code: 200,
    ip: req.ip || "",
    user_agent: req.headers["user-agent"] || "",
    meta: { staff_id: staff._id, name: staff.name },
  });
  res.json({ success: true });
};

export const getStaffAppointments = async (req, res) => {
  try {
    const { status, date } = req.query;
    const staffId = req.user._id; // Staff member's ID from JWT token
    const business_id = req.user.business_id;

    const query = {
      business_id,
      staff_id: staffId,
    };

    if (status) {
      const statusList = String(status)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      query.status = statusList.length > 1 ? { $in: statusList } : statusList[0];
    }

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.starts_at = { $gte: startDate, $lte: endDate };
    }

    const appointments = await Appointment.find(query)
      .populate('customer_id')
      .populate('service_id')
      .sort({ starts_at: 1 });

    res.json(appointments);
  } catch (error) {
    console.error("Error fetching staff appointments:", error);
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
};

export const getStaffPerformance = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const business_id = req.business_id;

    const matchQuery = { business_id };

    if (start_date && end_date) {
      matchQuery.starts_at = {
        $gte: new Date(start_date),
        $lte: new Date(end_date),
      };
    }

    const performance = await Appointment.aggregate([
      { $match: { ...matchQuery, staff_id: { $ne: null }, status: "completed" } },
      {
        $lookup: {
          from: "staffs",
          localField: "staff_id",
          foreignField: "_id",
          as: "staff",
        },
      },
      { $unwind: "$staff" },
      {
        $lookup: {
          from: "services",
          localField: "service_id",
          foreignField: "_id",
          as: "service",
        },
      },
      {
        $group: {
          _id: "$staff_id",
          staff_name: { $first: "$staff.name" },
          staff_email: { $first: "$staff.email" },
          total_appointments: { $sum: 1 },
          total_revenue: {
            $sum: { $ifNull: [{ $arrayElemAt: ["$service.price", 0] }, 0] },
          },
        },
      },
      { $sort: { total_appointments: -1 } },
    ]);

    // Calculate revenue separately for each staff member using Promise.all
    const performanceWithRevenue = await Promise.all(
      performance.map(async (p) => {
        const appointments = await Appointment.find({
          business_id,
          staff_id: p._id,
          status: "completed",
          ...(start_date && end_date ? {
            starts_at: { $gte: new Date(start_date), $lte: new Date(end_date) }
          } : {})
        }).populate('service_id');

        const revenue = appointments.reduce((sum, apt) => {
          return sum + (apt.service_id?.price || 0);
        }, 0);

        return {
          ...p,
          total_revenue: revenue,
        };
      })
    );

    res.json(performanceWithRevenue);
  } catch (error) {
    console.error("Error fetching staff performance:", error);
    res.status(500).json({ error: "Failed to fetch staff performance" });
  }
};

export const redeemReward = async (req, res) => {
  try {
    const { reward_code, customer_id } = req.body;
    const business_id = req.business_id;

    // DÜZELTİLDİ: $or tuzağı kaldırıldı
    const business = await Business.findOne({ business_id: business_id });
    if (!business) {
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı" });
    }

    const customer = await Customer.findOne({ _id: customer_id, business_id });
    if (!customer) {
      return res
        .status(404)
        .json({ success: false, message: "Müşteri bulunamadı" });
    }

    // If a reward_code is provided, validate and consume it
    if (reward_code && String(reward_code).trim()) {
      const rewardDoc = await RewardCode.findOne({
        business_id,
        code: String(reward_code).trim(),
        is_used: false,
      });
      if (!rewardDoc) {
        return res.status(400).json({
          success: false,
          message: "Geçersiz veya daha önce kullanılmış ödül kodu",
        });
      }
      rewardDoc.is_used = true;
      await rewardDoc.save();
    } else {
      if (customer.loyalty_points < business.reward_threshold) {
        return res.status(400).json({
          success: false,
          message: "Müşterinin yeterli sadakat puanı yok",
        });
      }
      customer.loyalty_points -= business.reward_threshold;
      await customer.save();
    }

    await logAudit({
      business_id: req.business_id,
      user_id: req.user?._id || null,
      action: "REWARD_REDEEMED",
      method: req.method,
      path: req.originalUrl,
      status_code: 200,
      ip: req.ip || "",
      user_agent: req.headers["user-agent"] || "",
      meta: {
        customer_id: customer._id,
        reward_code,
        points_deducted: business.reward_threshold,
      },
    });

    res.json({
      success: true,
      message: "Ödül başarıyla kullanıldı ve puanlar güncellendi",
      new_points: customer.loyalty_points,
    });
  } catch (error) {
    console.error("Ödül kullanım hatası:", error);
    res
      .status(500)
      .json({ success: false, message: "Ödül kullanılırken hata oluştu" });
  }
};

export const uploadLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Lütfen bir dosya seçin." });
    }

    const idToUse = req.business_id || req.user?.business_id;

    if (!idToUse) {
      return res.status(401).json({
        success: false,
        message: "Yetkisiz işlem: İşletme kimliği bulunamadı.",
      });
    }

    // DÜZELTİLDİ: $or tuzağı kaldırıldı
    const business = await Business.findOneAndUpdate(
      { business_id: idToUse },
      { logo_url: req.file.path },
      { new: true },
    );

    if (!business) {
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı." });
    }

    res.json({
      success: true,
      message: "Logo başarıyla yüklendi!",
      data: { logo_url: business.logo_url },
    });
  } catch (error) {
    console.error("Logo yükleme controller hatası:", error);
    res.status(500).json({ success: false, message: "Sunucu hatası oluştu." });
  }
};

export const createBusinessFromUser = async (req, res) => {
  try {
    const { business_name, phone, email, sector, city } = req.body;
    const userId = req.user?._id;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Yetkisiz işlem" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Kullanıcı bulunamadı" });
    }

    if (user.business_id && user.business_id !== "pending") {
      // Sadece ID'si var mı diye bakma, gerçekten öyle bir işletme kurulmuş mu diye veritabanına sor!
      const existingBiz = await Business.findOne({
        business_id: user.business_id,
      });
      if (existingBiz) {
        return res.status(400).json({
          success: false,
          message: "Kullanıcı zaten bir işletmeye sahip",
        });
      }
    }

    const planType = user.sso_plan_type || "physical";
    const businessId = crypto.randomBytes(16).toString("hex");
    const slug =
      business_name?.toLowerCase().replace(/[^a-z0-9]/g, "-") +
        "-" +
        businessId.substring(0, 8) || "business-" + businessId.substring(0, 8);

    let extraFeatures = {};
    if (planType === "online" || planType === "full") {
      extraFeatures.onlineUnlocked = true;
    }
    if (planType === "full") {
      extraFeatures.physicalUnlocked = true;
    }

    const business = await Business.create({
      business_id: businessId,
      slug: slug,
      name: business_name,
      sector: sector || "Diğer",
      phone: phone || user.phone || "",
      email: email || user.email,
      city: city || "",
      address: "",
      about_text: "",
      theme_color: "#3B82F6",
      is_active: true,
      plan: planType,
      extraFeatures: extraFeatures,
    });

    user.business_id = business.business_id;
    user.business_ref = business._id;
    await user.save();

    await logAudit({
      business_id: business.business_id,
      user_id: user._id,
      action: "BUSINESS_CREATED_FROM_SSO",
      method: req.method,
      path: req.originalUrl,
      status_code: 201,
      ip: req.ip || "",
      user_agent: req.headers["user-agent"] || "",
    });

    user.password = undefined;

    const freshToken = signToken({
      id: user._id,
      role: user.role,
      business_id: user.business_id,
    });

    res.status(201).json({
      success: true,
      user,
      business,
      token: freshToken,
    });
  } catch (error) {
    console.error("Create business from user error:", error);
    res.status(500).json({
      success: false,
      message: "İşletme oluşturulurken bir hata oluştu",
    });
  }
};
export const sendCampaignMessageController = async (req, res) => {
  try {
    const { campaignText, segment } = req.body;
    const businessId = req.user?.business_id;

    if (!campaignText) {
      return res
        .status(400)
        .json({ success: false, message: "Kampanya metni gerekli." });
    }

    const business = await Business.findOne({ business_id: businessId });
    if (!business) {
      return res
        .status(404)
        .json({ success: false, message: "İşletme bulunamadı" });
    }

    const customers = await Customer.find({ business_id: businessId });

    if (!customers || customers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Gönderilecek müşteri bulunamadı.",
      });
    }

    const hasOfficialApi =
      business.whatsapp_token && business.whatsapp_phone_number_id;
    const QR_BOT_URL =
      process.env.QR_BOT_URL || "http://localhost:3001/api/send-message";

    let successCount = 0;
    let failCount = 0;

    for (const customer of customers) {
      if (!customer.phone) continue;

      const cleanPhone = customer.phone.replace(/[^0-9]/g, "");

      try {
        if (hasOfficialApi) {
          await axios.post(
            `https://graph.facebook.com/v19.0/${business.whatsapp_phone_number_id}/messages`,
            {
              messaging_product: "whatsapp",
              recipient_type: "individual",
              to: cleanPhone,
              type: "text",
              text: { preview_url: false, body: campaignText },
            },
            {
              headers: {
                Authorization: `Bearer ${business.whatsapp_token}`,
                "Content-Type": "application/json",
              },
            },
          );
        } else {
          await axios.post(QR_BOT_URL, {
            phone: cleanPhone,
            message: campaignText,
          });
        }

        successCount++;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      } catch (error) {
        console.error(
          `Mesaj İletilemedi (${cleanPhone}):`,
          error.response?.data || error.message,
        );
        failCount++;
      }
    }

    res.json({
      success: true,
      message: `Kampanya tamamlandı! Başarılı: ${successCount}, Başarısız: ${failCount}`,
    });
  } catch (error) {
    console.error("Kampanya Gönderim Hatası:", error);
    res.status(500).json({
      success: false,
      message: "Kampanya gönderilirken sunucu hatası oluştu.",
    });
  }
};

// Helper to compute customer-facing VAT-included price for POS compatibility
const computeFinalSalePrice = (salePrice, vatIncluded, vatRate) => {
  const sp = Math.max(0, Number(salePrice) || 0);
  const vr = Math.max(0, Number(vatRate) || 0);
  if (vatIncluded) return Number(sp.toFixed(2));
  return Number((sp * (1 + vr / 100)).toFixed(2));
};

// Product CRUD Controllers
export const listProducts = async (req, res) => {
  try {
    const products = await Product.find({ business_id: req.business_id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ success: false, message: "Ürünler getirilemedi." });
  }
};

export const addProduct = async (req, res) => {
  try {
    const {
      name,
      sku = "",
      barcode = "",
      category = "Genel",
      product_type = "retail",
      stock = 0,
      min_stock = 5,
      unit = "adet",
      purchase_price = 0,
      sale_price = 0,
      vat_included = true,
      vat_rate = 20,
      supplier_name = "",
      notes = "",
    } = req.body;

    const finalPrice = computeFinalSalePrice(sale_price, vat_included, vat_rate);

    const newProduct = await Product.create({
      business_id: req.business_id,
      name,
      sku,
      barcode,
      category,
      product_type: ["retail", "consumable"].includes(product_type) ? product_type : "retail",
      stock: Math.max(0, Number(stock) || 0),
      min_stock: Math.max(0, Number(min_stock) || 0),
      unit,
      purchase_price: Math.max(0, Number(purchase_price) || 0),
      sale_price: Math.max(0, Number(sale_price) || 0),
      price: finalPrice,
      vat_included: Boolean(vat_included),
      vat_rate: Math.max(0, Math.min(100, Number(vat_rate) || 0)),
      supplier_name,
      notes,
    });
    res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    res.status(400).json({ success: false, message: "Ürün eklenemedi." });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const existing = await Product.findOne({ _id: req.params.id, business_id: req.business_id });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Ürün bulunamadı." });
    }

    const {
      name = existing.name,
      sku = existing.sku,
      barcode = existing.barcode,
      category = existing.category,
      product_type = existing.product_type,
      stock = existing.stock,
      min_stock = existing.min_stock,
      unit = existing.unit,
      purchase_price = existing.purchase_price,
      sale_price = existing.sale_price,
      vat_included = existing.vat_included,
      vat_rate = existing.vat_rate,
      supplier_name = existing.supplier_name,
      notes = existing.notes,
    } = req.body;

    const finalPrice = computeFinalSalePrice(sale_price, vat_included, vat_rate);

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, business_id: req.business_id },
      {
        name,
        sku,
        barcode,
        category,
        product_type: ["retail", "consumable"].includes(product_type) ? product_type : "retail",
        stock: Math.max(0, Number(stock) || 0),
        min_stock: Math.max(0, Number(min_stock) || 0),
        unit,
        purchase_price: Math.max(0, Number(purchase_price) || 0),
        sale_price: Math.max(0, Number(sale_price) || 0),
        price: finalPrice,
        vat_included: Boolean(vat_included),
        vat_rate: Math.max(0, Math.min(100, Number(vat_rate) || 0)),
        supplier_name,
        notes,
      },
      { new: true }
    );
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: "Ürün güncellenemedi." });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    await Product.findOneAndDelete({ _id: req.params.id, business_id: req.business_id });
    res.json({ success: true, message: "Ürün silindi." });
  } catch (error) {
    res.status(400).json({ success: false, message: "Ürün silinemedi." });
  }
};

export const uploadContacts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Lütfen bir CSV dosyası seçin." });
    }

    const { default: csv } = await import('csv-parser');
    const { Readable } = await import('stream');

    const results = [];
    const readableStream = Readable.from(req.file.buffer.toString('utf-8'));

    await new Promise((resolve, reject) => {
      readableStream
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    let importedCount = 0;
    let duplicateCount = 0;

    for (const row of results) {
      // Try to find name and phone from various possible column names
      const name = row['Name'] || row['İsim'] || row['name'] || row['isim'] || '';
      let phone = row['Phone'] || row['Telefon'] || row['phone'] || row['telefon'] || '';

      if (!name || !phone) {
        continue;
      }

      // Clean phone number - remove spaces, dashes, parentheses
      phone = phone.replace(/[\s\-\(\)]/g, '');

      // Ensure country code for Turkey if not present
      if (phone.startsWith('0')) {
        phone = '90' + phone.substring(1);
      } else if (!phone.startsWith('90') && phone.length === 10) {
        phone = '90' + phone;
      }

      try {
        // Use findOneAndUpdate with upsert to avoid duplicates
        await Customer.findOneAndUpdate(
          { business_id: req.business_id, phone },
          { name, phone, business_id: req.business_id },
          { upsert: true, new: true }
        );
        importedCount++;
      } catch (error) {
        if (error.code === 11000) {
          duplicateCount++;
        }
      }
    }

    await logAudit({
      business_id: req.business_id,
      user_id: req.user?._id || null,
      action: "CONTACTS_IMPORTED",
      method: req.method,
      path: req.originalUrl,
      status_code: 200,
      ip: req.ip || "",
      user_agent: req.headers["user-agent"] || "",
      meta: { imported_count: importedCount, duplicate_count: duplicateCount },
    });

    res.json({
      success: true,
      message: `${importedCount} müşteri başarıyla içe aktarıldı.`,
      importedCount,
      duplicateCount,
    });
  } catch (error) {
    console.error("CSV upload error:", error);
    res.status(500).json({ success: false, message: "CSV yüklenirken bir hata oluştu." });
  }
};

export const createBranch = async (req, res) => {
  try {
    const { name, phone, email, city, address } = req.body;
    const parentBusinessId = req.business_id || req.user?.business_id;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: "İsim ve telefon zorunludur." });
    }

    // Verify parent business exists and is enterprise
    const parentBusiness = await Business.findOne({ business_id: parentBusinessId });
    if (!parentBusiness) {
      return res.status(404).json({ success: false, message: "Ana işletme bulunamadı." });
    }

    if (parentBusiness.plan !== 'enterprise') {
      return res.status(403).json({ success: false, message: "Bu özellik sadece Enterprise paketi için kullanılabilir." });
    }

    // Generate unique business_id and slug for branch
    const branchId = `BIZ-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || "sube";
    const branchSlug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;

    const branch = await Business.create({
      business_id: branchId,
      slug: branchSlug,
      parent_business_id: parentBusiness._id,
      name,
      phone,
      email: email || parentBusiness.email,
      city: city || "",
      address: address || "",
      sector: parentBusiness.sector,
      plan: parentBusiness.plan,
      theme_color: parentBusiness.theme_color,
      is_active: true,
    });

    await logAudit({
      business_id: parentBusinessId,
      user_id: req.user?._id || null,
      action: "BRANCH_CREATED",
      method: req.method,
      path: req.originalUrl,
      status_code: 200,
      ip: req.ip || "",
      user_agent: req.headers["user-agent"] || "",
      meta: { branch_id: branch.business_id, branch_name: name },
    });

    res.json({
      success: true,
      message: "Şube başarıyla oluşturuldu.",
      branch,
    });
  } catch (error) {
    console.error("Branch creation error:", error);
    res.status(500).json({ success: false, message: "Şube oluşturulurken bir hata oluştu." });
  }
};

export const listBranches = async (req, res) => {
  try {
    const parentBusinessId = req.business_id || req.user?.business_id;

    const parentBusiness = await Business.findOne({ business_id: parentBusinessId });
    if (!parentBusiness) {
      return res.status(404).json({ success: false, message: "İşletme bulunamadı." });
    }

    const branches = await Business.find({ parent_business_id: parentBusiness._id })
      .select('business_id name phone email city address is_active createdAt')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      branches,
      count: branches.length,
    });
  } catch (error) {
    console.error("Branch listing error:", error);
    res.status(500).json({ success: false, message: "Şubeler listelenirken bir hata oluştu." });
  }
};

export const addExtraServices = async (req, res) => {
  try {
    const { service_ids } = req.body;
    const appointmentId = req.params.id;

    if (!service_ids || !Array.isArray(service_ids) || service_ids.length === 0) {
      return res.status(400).json({ success: false, message: "Geçerli hizmet ID'leri gerekli." });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      business_id: req.business_id,
    });
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Randevu bulunamadı." });
    }

    // Get service details (tenant-scoped) for price and duration calculation
    const services = await Service.find({
      _id: { $in: service_ids },
      business_id: req.business_id,
    });
    if (services.length === 0) {
      return res.status(404).json({ success: false, message: "Hizmetler bulunamadı." });
    }

    // Add new services to the services array (compare as strings to avoid ObjectId duplicates)
    const currentServices = (appointment.services || []).map((id) => id.toString());
    const validNewIds = services
      .map((s) => s._id.toString())
      .filter((id) => !currentServices.includes(id));
    appointment.services = [...(appointment.services || []), ...validNewIds];

    // Recalculate end time including primary service_id + extra services
    const allServiceIds = new Set(appointment.services.map((id) => id.toString()));
    if (appointment.service_id) {
      allServiceIds.add(appointment.service_id.toString());
    }
    const allServices = await Service.find({
      _id: { $in: Array.from(allServiceIds) },
      business_id: req.business_id,
    });

    let totalDuration = 0;
    let totalPrice = 0;
    for (const svc of allServices) {
      totalDuration += svc.duration || 0;
      totalPrice += svc.price || 0;
    }

    // Update end time
    const startTime = new Date(appointment.starts_at);
    appointment.ends_at = new Date(startTime.getTime() + totalDuration * 60000);

    await appointment.save();

    await logAudit({
      business_id: req.business_id,
      user_id: req.user?._id || null,
      action: "EXTRA_SERVICES_ADDED",
      method: req.method,
      path: req.originalUrl,
      status_code: 200,
      ip: req.ip || "",
      user_agent: req.headers["user-agent"] || "",
      meta: { appointment_id: appointmentId, service_ids, total_duration: totalDuration, total_price: totalPrice },
    });

    res.json({
      success: true,
      message: "Ek hizmetler başarıyla eklendi.",
      appointment,
      total_duration: totalDuration,
      total_price: totalPrice,
    });
  } catch (error) {
    console.error("Extra services addition error:", error);
    res.status(500).json({ success: false, message: "Ek hizmetler eklenirken bir hata oluştu." });
  }
};
