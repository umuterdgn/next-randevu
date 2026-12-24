import cron from 'node-cron';
import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.js';
import { Business } from '../models/Business.js';
import { sendMonthlySummaryEmail } from './analytics.service.js';
import axios from 'axios';

/**
 * Start the reminder cron job
 * Runs every minute to check for appointments that need reminders
 */
export const startCronJobs = () => {
  console.log('🕐 Cron job başlatılıyor: Randevu hatırlatıcı sistemi aktif...');

  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const fortyMinutesLater = new Date(now.getTime() + 40 * 60 * 1000);
      const fortyOneMinutesLater = new Date(now.getTime() + 41 * 60 * 1000);

      // Find appointments that are 40-41 minutes away and are approved/confirmed/pending
      const appointments = await Appointment.find({
        starts_at: { $gte: fortyMinutesLater, $lte: fortyOneMinutesLater },
        status: { $in: ['approved', 'confirmed', 'pending'] },
        reminder_sent: { $ne: true } // Only send if reminder not already sent
      }).populate('customer_id');

      for (const appointment of appointments) {
        try {
          // Safely fetch business without ObjectId CastError
          const bizQuery = mongoose.Types.ObjectId.isValid(appointment.business_id)
            ? { $or: [{ _id: appointment.business_id }, { business_id: appointment.business_id }] }
            : { business_id: appointment.business_id };
          const business = await Business.findOne(bizQuery);
          if (!business) continue;

          const rawPhone = appointment.customer_phone || appointment.customer_id?.phone;
          if (!rawPhone) continue;

          // Format phone number
          let cleanPhone = String(rawPhone).replace(/[^0-9]/g, '');
          if (cleanPhone.startsWith('0')) cleanPhone = '90' + cleanPhone.substring(1);

          const waPhoneId = business.whatsapp_phone_number_id || business.wa_phone_number_id || process.env.WA_PHONE_NUMBER_ID;
          const waToken = business.whatsapp_token || process.env.WA_TOKEN;
          if (!waPhoneId || !waToken) continue;

          const frontendUrl = (process.env.FRONTEND_URL || 'https://tamvaktinde.com.tr').replace(/\/$/, '');
          const msg = `Merhaba! ⏳ Hatırlatma: ${business.name} işletmesindeki randevunuzun başlamasına yaklaşık 40 dakika kalmıştır. Sizi bekliyoruz!\n\nDetaylar: ${frontendUrl}/randevu/${appointment._id}`;

          await axios.post(
            `https://graph.facebook.com/v19.0/${waPhoneId}/messages`,
            {
              messaging_product: 'whatsapp',
              to: cleanPhone,
              type: 'text',
              text: { body: msg }
            },
            {
              headers: { Authorization: `Bearer ${waToken}` }
            }
          );

          console.log(`✅ Hatırlatıcı gönderildi: ${appointment._id} - ${cleanPhone}`);

          // Mark reminder as sent
          await Appointment.findByIdAndUpdate(appointment._id, { reminder_sent: true });
        } catch (err) {
          console.error(`❌ Hatırlatıcı gönderme hatası (${appointment._id}):`, err.response?.data || err.message);
        }
      }
    } catch (error) {
      console.error('❌ Cron job hatası:', error);
    }
  });

  // Monthly Performance Summary Email: 1st of every month at 09:00
  cron.schedule('0 9 1 * *', async () => {
    try {
      console.log('📧 Aylık özet e-posta görevi başladı...');
      const businesses = await Business.find({
        is_active: true,
        plan: { $in: ['online', 'full', 'enterprise'] },
      }).lean();

      for (const biz of businesses) {
        try {
          await sendMonthlySummaryEmail(biz);
          console.log(`✅ Aylık özet gönderildi: ${biz.email}`);
        } catch (err) {
          console.error(`❌ Aylık özet gönderilemedi (${biz.email}):`, err.message);
        }
      }
    } catch (error) {
      console.error('❌ Aylık özet cron hatası:', error);
    }
  });

  console.log('✅ Cron job başarıyla başlatıldı.');
};
