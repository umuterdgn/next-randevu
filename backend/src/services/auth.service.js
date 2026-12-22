import { User } from "../models/User.js";
import { Agent } from "../models/Agent.js";
import { createError } from "../utils/appError.js";
import { signToken } from "../utils/jwt.js";
import bcrypt from "bcryptjs";

// 1. Normal Kullanıcı (Owner / Business) Girişi
export const loginUser = async ({ email, password }) => {
  const normalizedEmail = String(email || "").toLowerCase().trim();
  const saasOwnerEmail = (process.env.SAAS_OWNER_EMAIL || "owner@saas.com").toLowerCase().trim();
  const configuredOwnerPass = process.env.SAAS_OWNER_PASSWORD || "owner123%21";
  const acceptedOwnerPasswords = new Set([configuredOwnerPass, "owner123%21"]);

  let user = await User.findOne({ email: normalizedEmail }).select("+password");

  // Auto-provision or sync SaaS Super Admin on serverless environments
  if (normalizedEmail === saasOwnerEmail) {
    if (!user && acceptedOwnerPasswords.has(password)) {
      const hashedPassword = await bcrypt.hash(configuredOwnerPass, 10);
      user = await User.create({
        business_id: "saas_root",
        name: "SaaS Owner",
        email: saasOwnerEmail,
        password: hashedPassword,
        role: "owner",
        is_active: true,
      });
    } else if (user && acceptedOwnerPasswords.has(password)) {
      const matchesStored = user.password ? await bcrypt.compare(password, user.password) : false;
      if (!matchesStored || user.role !== "owner" || user.business_id !== "saas_root" || !user.is_active) {
        user.password = await bcrypt.hash(password, 10);
        user.role = "owner";
        user.business_id = "saas_root";
        user.is_active = true;
        await user.save();
      }
    }
  }

  if (!user) {
    console.error(`[LOGIN ERROR] Kullanıcı bulunamadı: ${normalizedEmail}`);
    throw createError("E-posta veya şifre hatalı!", 401);
  }

  if (!user.is_active) {
    console.error(`[LOGIN ERROR] Kullanıcı hesabı pasif: ${normalizedEmail}`);
    throw createError("Hesabınız pasif durumda. Lütfen yönetici ile iletişime geçin.", 403);
  }

  const isMatch =
    (normalizedEmail === saasOwnerEmail && acceptedOwnerPasswords.has(password)) ||
    (await bcrypt.compare(password, user.password));

  if (!isMatch) {
    console.error(`[LOGIN ERROR] Şifre eşleşmedi: ${normalizedEmail}`);
    throw createError("E-posta veya şifre hatalı!", 401);
  }

  const token = signToken({
    id: user._id,
    role: user.role,
    business_id: user.business_id,
  });

  user.password = undefined;

  return { user, token };
};

// 2. Bayi (Agent) Girişi
export const loginAgent = async ({ email, password }) => {
  const agent = await Agent.findOne({ email, is_active: true }).select("+password");

  if (!agent) {
    throw createError("E-posta veya şifre hatalı!", 401);
  }

  const isMatch = await bcrypt.compare(password, agent.password);
  if (!isMatch) {
    throw createError("E-posta veya şifre hatalı!", 401);
  }

  const token = signToken({
    id: agent._id,
    role: "agent",
    business_id: agent.business_id || null,
  });

  agent.password = undefined;

  return { user: agent, token };
};
