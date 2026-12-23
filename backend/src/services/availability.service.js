import mongoose from "mongoose";
import { Business } from "../models/Business.js";
import { Appointment } from "../models/Appointment.js";

// Turkey operates permanently on UTC+3 (no DST)
const TR_OFFSET_MINUTES = 180;
const TR_OFFSET_MS = TR_OFFSET_MINUTES * 60 * 1000;
const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/**
 * Parse YYYY-MM-DD into { year, month, day } safely regardless of server timezone
 */
function parseDateParts(dateInput) {
  if (typeof dateInput === "string") {
    const m = dateInput.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
    }
  }
  const d = new Date(dateInput);
  const tr = new Date(d.getTime() + TR_OFFSET_MS);
  return {
    year: tr.getUTCFullYear(),
    month: tr.getUTCMonth() + 1,
    day: tr.getUTCDate(),
  };
}

/**
 * Convert a JS Date (UTC instant) into Turkey local minutes from midnight of the target day
 */
function getTurkeyMinutesRelativeToDay(dateObj, dayStartUtcMs) {
  return Math.round((dateObj.getTime() - dayStartUtcMs) / 60000);
}

/**
 * Belirli bir tarih ve hizmet süresi için işletmenin tüm slot durumlarını hesaplar
 * (UTC+3 Türkiye saatine göre deterministik çalışır)
 */
export async function getSlotsWithStatus(businessId, date, serviceDuration) {
  const { year, month, day } = parseDateParts(date);

  // Day start in Turkey local time (YYYY-MM-DDT00:00:00+03:00) expressed as UTC ms
  const dayStartUtcMs = Date.UTC(year, month - 1, day, 0, 0, 0, 0) - TR_OFFSET_MS;
  const dayEndUtcMs = dayStartUtcMs + 24 * 60 * 60 * 1000 - 1;

  // Determine weekday in Turkey local time
  const dayOfWeekIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const dayName = DAY_NAMES[dayOfWeekIndex];

  // Fetch business
  let business = null;
  if (mongoose.Types.ObjectId.isValid(businessId)) {
    business = await Business.findOne({ _id: businessId });
  }
  if (!business) {
    business = await Business.findOne({ business_id: businessId });
  }

  const defaultWorkingHours = {
    monday: { isClosed: false, open: "09:00", close: "18:00", breaks: [{ start: "12:00", end: "13:00" }] },
    tuesday: { isClosed: false, open: "09:00", close: "18:00", breaks: [{ start: "12:00", end: "13:00" }] },
    wednesday: { isClosed: false, open: "09:00", close: "18:00", breaks: [{ start: "12:00", end: "13:00" }] },
    thursday: { isClosed: false, open: "09:00", close: "18:00", breaks: [{ start: "12:00", end: "13:00" }] },
    friday: { isClosed: false, open: "09:00", close: "18:00", breaks: [{ start: "12:00", end: "13:00" }] },
    saturday: { isClosed: false, open: "09:00", close: "18:00", breaks: [{ start: "12:00", end: "13:00" }] },
    sunday: { isClosed: true, open: "09:00", close: "18:00", breaks: [] },
  };

  const workingHours = business?.workingHours || defaultWorkingHours;
  const daySchedule = workingHours?.[dayName];

  if (!daySchedule || daySchedule.isClosed) {
    return { availableSlots: [], slots: [] };
  }

  const dateStart = new Date(dayStartUtcMs);
  const dateEnd = new Date(dayEndUtcMs);

  const actualBusinessId = business?.business_id || businessId;

  // Match the exact same active statuses checked by POST /booking/book
  const existingAppointments = await Appointment.find({
    business_id: actualBusinessId,
    starts_at: { $lt: dateEnd },
    ends_at: { $gt: dateStart },
    status: { $nin: ["cancelled", "rejected", "no_show"] },
  }).lean();

  const openMinutes = timeToMinutes(daySchedule.open || "09:00");
  const closeMinutes = timeToMinutes(daySchedule.close || "18:00");
  const slotStep = Math.max(5, Number(business?.bookingSettings?.slotInterval) || 15);
  const bufferTime = Math.max(0, Number(business?.bookingSettings?.bufferTime) || 0);
  const maxConcurrent = Math.max(1, Number(business?.bookingSettings?.maxConcurrent) || 1);

  const breakRanges = (daySchedule.breaks || [])
    .filter((b) => b?.start && b?.end)
    .map((breakTime) => ({
      start: timeToMinutes(breakTime.start),
      end: timeToMinutes(breakTime.end),
    }));

  const appointmentRanges = existingAppointments.map((apt) => ({
    start: getTurkeyMinutesRelativeToDay(new Date(apt.starts_at), dayStartUtcMs),
    end: getTurkeyMinutesRelativeToDay(new Date(apt.ends_at), dayStartUtcMs) + bufferTime,
    isBlocked: apt.status === "blocked",
  }));

  // Current instant in UTC ms (to disable past slots for today)
  const nowUtcMs = Date.now();

  const availableSlots = [];
  const slots = [];

  for (
    let currentMinutes = openMinutes;
    currentMinutes + serviceDuration <= closeMinutes;
    currentMinutes += slotStep
  ) {
    const slotEnd = currentMinutes + serviceDuration;
    const timeStr = minutesToTime(currentMinutes);
    const slotStartUtcMs = dayStartUtcMs + currentMinutes * 60000;

    const isPast = slotStartUtcMs <= nowUtcMs;
    const overlapsWithBreak = breakRanges.some((breakRange) =>
      hasOverlap(currentMinutes, slotEnd, breakRange.start, breakRange.end)
    );

    const overlappingAppointments = appointmentRanges.filter((aptRange) =>
      hasOverlap(currentMinutes, slotEnd, aptRange.start, aptRange.end)
    );
    const hasBlocked = overlappingAppointments.some((apt) => apt.isBlocked);
    const capacityExceeded = overlappingAppointments.length >= maxConcurrent;

    let reason = "available";
    if (overlapsWithBreak) reason = "break";
    else if (isPast) reason = "past";
    else if (hasBlocked || capacityExceeded) reason = "booked";

    const available = reason === "available";
    slots.push({ time: timeStr, available, reason });
    if (available) {
      availableSlots.push(timeStr);
    }
  }

  return { availableSlots, slots };
}

/**
 * Backward-compatible wrapper returning only available "HH:MM" strings
 */
export async function getAvailableSlots(businessId, date, serviceDuration) {
  const { availableSlots } = await getSlotsWithStatus(businessId, date, serviceDuration);
  return availableSlots;
}

function timeToMinutes(timeStr) {
  const [hours, minutes] = String(timeStr || "00:00").split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
}

function hasOverlap(start1, end1, start2, end2) {
  return start1 < end2 && end1 > start2;
}
