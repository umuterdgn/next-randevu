import { Router } from "express";
import { createSupportTicket } from "../controllers/support.controller.js";
import { SupportTicket } from "../models/SupportTicket.js";
import { sendEmail } from "../utils/sendEmail.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { requireTenant } from "../middleware/tenant.js";

const router = Router();

// Public contact form endpoint (İletişim sayfası)
router.post(
  "/contact",
  asyncHandler(async (req, res) => {
    const { name, email, phone, sector = "", city = "", message } = req.body || {};

    if (!name?.trim() || !email?.trim() || !phone?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Lütfen ad, e-posta, telefon ve mesaj alanlarını eksiksiz doldurun.",
      });
    }

    const formattedDetails = [
      `Ad / İşletme: ${name.trim()}`,
      `E-posta: ${email.trim()}`,
      `Telefon: ${phone.trim()}`,
      sector?.trim() ? `Sektör: ${sector.trim()}` : null,
      city?.trim() ? `Şehir: ${city.trim()}` : null,
      `Mesaj:\n${message.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");

    const ticket = await SupportTicket.create({
      business_id: "public_contact",
      business_name: name.trim(),
      message: formattedDetails,
      status: "pending",
      priority: "medium",
    });

    const targetEmail = process.env.CONTACT_EMAIL || "nxaglobalinfo@gmail.com";
    let emailSent = false;

    try {
      await sendEmail({
        email: targetEmail,
        replyTo: email.trim(),
        subject: `Yeni İletişim Mesajı: ${name.trim()}`,
        message: formattedDetails,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #4f46e5; margin-top: 0;">Yeni İletişim Formu Mesajı</h2>
            <p><strong>Ad / İşletme:</strong> ${name.trim()}</p>
            <p><strong>E-posta:</strong> <a href="mailto:${email.trim()}">${email.trim()}</a></p>
            <p><strong>Telefon:</strong> <a href="tel:${phone.trim()}">${phone.trim()}</a></p>
            ${sector?.trim() ? `<p><strong>Sektör:</strong> ${sector.trim()}</p>` : ""}
            ${city?.trim() ? `<p><strong>Şehir:</strong> ${city.trim()}</p>` : ""}
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
            <p><strong>Mesaj:</strong></p>
            <p style="white-space: pre-line; background: #f8fafc; padding: 12px; border-radius: 8px;">${message.trim()}</p>
          </div>
        `,
      });
      emailSent = true;
    } catch (mailErr) {
      console.error("Contact email send error:", mailErr.message);
    }

    res.status(201).json({
      success: true,
      emailSent,
      ticketId: ticket._id,
      message: "Mesajınız başarıyla iletildi! En kısa sürede sizinle iletişime geçeceğiz.",
    });
  })
);

router.post("/", requireAuth, requireTenant, asyncHandler(createSupportTicket));

export default router;
