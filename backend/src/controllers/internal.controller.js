import mongoose from "mongoose";
import { Business } from "../models/Business.js";
import { Agent } from "../models/Agent.js";
import { NexaFinance } from "../models/NexaFinance.js";

export const activateAccount = async (req, res) => {
  try {
    const { business_id, plan, amount, payment_method, agent_id, type, credits_amount } = req.body;

    if (!business_id) {
      return res.status(400).json({ success: false, message: "business_id gereklidir" });
    }

    // Safely query by _id (only if valid ObjectId) or string business_id
    const query = mongoose.Types.ObjectId.isValid(business_id)
      ? { $or: [{ _id: business_id }, { business_id }] }
      : { business_id };

    const business = await Business.findOne(query);
    if (!business) {
      return res.status(404).json({ success: false, message: "İşletme bulunamadı" });
    }

    // Handle AI Credits purchase
    if (type === 'ai_credits') {
      const creditsToAdd = Number(credits_amount) || 50; // Default 50 credits
      business.ai_token_balance = (business.ai_token_balance || 0) + creditsToAdd;
      await business.save();

      return res.status(200).json({ 
        success: true, 
        message: `${creditsToAdd} kredi başarıyla yüklendi`,
        creditsAdded: creditsToAdd,
        currentCredits: business.ai_token_balance
      });
    }

    // Handle subscription activation (default behavior)
    business.is_active = true;
    business.payment_status = "paid";
    if (plan) {
      const normalizedPlan = plan === "fiziksel" ? "physical" : plan;
      if (["physical", "online", "full", "enterprise"].includes(normalizedPlan)) {
        business.plan = normalizedPlan;
      }
    }
    await business.save();

    // Process agent commission if agent_id is provided
    if (agent_id) {
      const agent = await Agent.findById(agent_id);
      if (!agent) {
        return res.status(404).json({ success: false, message: "Bayi bulunamadı" });
      }

      const numericAmount = Number(amount) || 0;
      const commission_amount = numericAmount * agent.commission_rate;

      // Create sale record using business.business_id for consistency
      await NexaFinance.create({
        agent_id: agent._id,
        business_id: business.business_id,
        amount: numericAmount,
        payment_method,
        commission_amount,
        status: "completed",
      });
    }

    res.status(200).json({ success: true, message: "Hesap başarıyla aktifleştirildi" });
  } catch (error) {
    console.error("Activate account error:", error);
    res.status(500).json({ success: false, message: "Hesap aktivasyonu sırasında hata oluştu" });
  }
};
