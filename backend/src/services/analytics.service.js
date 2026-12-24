import { Appointment } from "../models/Appointment.js";
import { Service } from "../models/Service.js";
import { sendEmail } from "../utils/sendEmail.js";

const TR_OFFSET_MS = 180 * 60 * 1000;
const DAY_LABELS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

/**
 * Computes rich operational & campaign insights for a business:
 * - Hourly & Weekday occupancy (popular vs quiet/empty hours)
 * - New vs Returning customer ratio (retention)
 * - Top revenue-generating services
 * - Completion rate & monthly totals
 */
export async function computeBusinessInsights(businessId, daysBack = 90) {
  const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [appointments, services] = await Promise.all([
    Appointment.find({
      business_id: businessId,
      starts_at: { $gte: since },
      status: { $ne: "blocked" },
    })
      .populate("service_id")
      .lean(),
    Service.find({ business_id: businessId }).lean(),
  ]);

  const servicePriceMap = new Map(services.map((s) => [s._id.toString(), s]));

  // 1. Hourly distribution (09:00 - 22:00)
  const hourCounts = {};
  for (let h = 9; h <= 22; h++) {
    hourCounts[h] = 0;
  }

  // 2. Weekday distribution (Mon..Sun)
  const dayCounts = [0, 0, 0, 0, 0, 0, 0];

  // 3. Customer visit frequency (New vs Returning)
  const customerVisitCount = new Map();

  // 4. Service performance
  const serviceStatsMap = new Map();

  let totalAppointments = 0;
  let completedCount = 0;
  let cancelledCount = 0;
  let thisMonthCount = 0;
  let thisMonthCompleted = 0;

  for (const apt of appointments) {
    totalAppointments++;
    if (apt.status === "completed") completedCount++;
    if (apt.status === "cancelled" || apt.status === "rejected") cancelledCount++;

    const startDate = new Date(apt.starts_at);
    if (startDate >= monthStart) {
      thisMonthCount++;
      if (apt.status === "completed") thisMonthCompleted++;
    }

    if (apt.status !== "cancelled" && apt.status !== "rejected") {
      // Shift to Turkey local time (UTC+3)
      const trDate = new Date(startDate.getTime() + TR_OFFSET_MS);
      const hour = trDate.getUTCHours();
      const weekday = trDate.getUTCDay();

      if (hour >= 9 && hour <= 22) {
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      }
      dayCounts[weekday] = (dayCounts[weekday] || 0) + 1;

      const custKey = apt.customer_id?.toString() || apt.customer_phone || `anon_${apt._id}`;
      customerVisitCount.set(custKey, (customerVisitCount.get(custKey) || 0) + 1);

      const svcObj =
        typeof apt.service_id === "object" && apt.service_id
          ? apt.service_id
          : apt.service_id
            ? servicePriceMap.get(apt.service_id.toString())
            : null;
      const svcName = svcObj?.name || apt.table_name || "Genel Hizmet";
      const svcPrice = Number(svcObj?.price) || 0;
      const prev = serviceStatsMap.get(svcName) || { name: svcName, count: 0, revenue: 0 };
      prev.count += 1;
      prev.revenue += svcPrice;
      serviceStatsMap.set(svcName, prev);
    }
  }

  const hourlyDistribution = Object.entries(hourCounts).map(([h, count]) => ({
    hour: `${String(h).padStart(2, "0")}:00`,
    hourNum: Number(h),
    count,
  }));

  // Order weekdays Monday -> Sunday
  const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];
  const weekdayDistribution = weekdayOrder.map((idx) => ({
    day: DAY_LABELS_TR[idx],
    short: DAY_LABELS_TR[idx].slice(0, 3),
    count: dayCounts[idx],
  }));

  // Identify busiest & quietest hours (working window 09:00 - 20:00)
  const workingHoursSlice = hourlyDistribution.filter((x) => x.hourNum >= 9 && x.hourNum <= 20);
  const sortedByBusy = [...workingHoursSlice].sort((a, b) => b.count - a.count);
  const busiestHours = sortedByBusy.slice(0, 3);
  const quietestHours = [...workingHoursSlice].sort((a, b) => a.count - b.count).slice(0, 3);

  const sortedDays = [...weekdayDistribution].sort((a, b) => b.count - a.count);
  const busiestDay = sortedDays[0] || { day: "Cumartesi", count: 0 };
  const quietestDay = sortedDays[sortedDays.length - 1] || { day: "Salı", count: 0 };

  let newCustomers = 0;
  let returningCustomers = 0;
  for (const visits of customerVisitCount.values()) {
    if (visits >= 2) returningCustomers++;
    else newCustomers++;
  }
  const uniqueCustomers = newCustomers + returningCustomers;
  const returningRate = uniqueCustomers > 0 ? Math.round((returningCustomers / uniqueCustomers) * 100) : 0;

  const topServices = Array.from(serviceStatsMap.values())
    .sort((a, b) => b.revenue - a.revenue || b.count - a.count)
    .slice(0, 6);

  const completionRate =
    totalAppointments > 0 ? Math.round((completedCount / totalAppointments) * 100) : 0;

  return {
    periodDays: daysBack,
    summary: {
      totalAppointments,
      completedCount,
      cancelledCount,
      completionRate,
      thisMonthCount,
      thisMonthCompleted,
      uniqueCustomers,
      newCustomers,
      returningCustomers,
      returningRate,
    },
    hourlyDistribution,
    weekdayDistribution,
    busiestHours,
    quietestHours,
    busiestDay,
    quietestDay,
    topServices,
    campaignSuggestion: `En sakin zamanınız ${quietestDay.day} günleri ${quietestHours[0]?.hour || "14:00"} civarı. Bu saatlere özel %15 indirim kampanyası açarak boş saatlerinizi doldurabilirsiniz.`,
  };
}

/**
 * Sends the monthly performance summary email to the business owner
 */
export async function sendMonthlySummaryEmail(business) {
  if (!business?.email) {
    throw new Error("İşletme e-posta adresi tanımlı değil.");
  }

  const insights = await computeBusinessInsights(business.business_id, 30);
  const monthLabel = new Date().toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

  const topServicesHtml =
    insights.topServices.length > 0
      ? insights.topServices
          .slice(0, 5)
          .map(
            (s, i) =>
              `<tr><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;">${i + 1}. ${s.name}</td><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:center;">${s.count} kez</td><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:bold;">₺${s.revenue.toLocaleString("tr-TR")}</td></tr>`
          )
          .join("")
      : `<tr><td colspan="3" style="padding:10px 0;color:#64748b;">Henüz hizmet kaydı bulunmuyor.</td></tr>`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #4f46e5, #007aff); color: #ffffff; padding: 24px;">
        <p style="margin: 0; font-size: 12px; opacity: 0.85; text-transform: uppercase; letter-spacing: 1px;">Tam Vaktinde • Aylık Performans Özeti</p>
        <h1 style="margin: 8px 0 0; font-size: 22px;">${business.name} — ${monthLabel}</h1>
      </div>
      <div style="padding: 24px; color: #1e293b;">
        <table style="width: 100%; border-collapse: separate; border-spacing: 8px;">
          <tr>
            <td style="background:#f8fafc;border-radius:10px;padding:14px;text-align:center;">
              <div style="font-size:12px;color:#64748b;">Toplam Randevu</div>
              <div style="font-size:24px;font-weight:bold;color:#0f172a;">${insights.summary.totalAppointments}</div>
            </td>
            <td style="background:#ecfdf5;border-radius:10px;padding:14px;text-align:center;">
              <div style="font-size:12px;color:#047857;">Gerçekleşme Oranı</div>
              <div style="font-size:24px;font-weight:bold;color:#065f46;">%${insights.summary.completionRate}</div>
            </td>
            <td style="background:#eef2ff;border-radius:10px;padding:14px;text-align:center;">
              <div style="font-size:12px;color:#4338ca;">Geri Dönen Oranı</div>
              <div style="font-size:24px;font-weight:bold;color:#3730a3;">%${insights.summary.returningRate}</div>
            </td>
          </tr>
        </table>

        <div style="margin-top: 20px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 12px; padding: 14px;">
          <strong style="color: #92400e;">💡 Kampanya Önerisi:</strong>
          <p style="margin: 6px 0 0; font-size: 14px; color: #78350f;">${insights.campaignSuggestion}</p>
        </div>

        <h3 style="margin: 22px 0 8px; font-size: 16px;">En Popüler &amp; En Çok Kazandıran Hizmetler</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          ${topServicesHtml}
        </table>

        <p style="margin-top: 24px; font-size: 12px; color: #94a3b8; text-align: center;">
          Bu özet Tam Vaktinde tarafından her ayın 1'inde otomatik olarak gönderilir.
        </p>
      </div>
    </div>
  `;

  await sendEmail({
    email: business.email,
    subject: `📊 ${business.name} — ${monthLabel} Aylık Performans Özeti`,
    message: `${business.name} aylık özeti: ${insights.summary.totalAppointments} randevu, %${insights.summary.completionRate} gerçekleşme, %${insights.summary.returningRate} geri dönen müşteri.`,
    html,
  });

  return insights;
}
