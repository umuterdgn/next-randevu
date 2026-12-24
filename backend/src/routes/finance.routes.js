import { Router } from "express";
import { Transaction } from "../models/Transaction.js";
import { CashSession } from "../models/CashSession.js";
import { Product } from "../models/Product.js";
import { Appointment } from "../models/Appointment.js";
import { Customer } from "../models/Customer.js";
import { Cari } from "../models/Cari.js";
import { Supplier } from "../models/Supplier.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireRole } from "../middleware/auth.js";
import { requireTenant } from "../middleware/tenant.js";

const PAYMENT_METHOD_MAP = {
  cash: "Nakit",
  credit_card: "Kredi Kartı",
  transfer: "IBAN/EFT",
  Nakit: "Nakit",
  "Kredi Kartı": "Kredi Kartı",
  "IBAN/EFT": "IBAN/EFT",
  Parçalı: "Parçalı",
  Veresiye: "Veresiye",
};

const normalizePaymentMethod = (method) => PAYMENT_METHOD_MAP[method] || "Nakit";

const generateReceiptNo = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `FIS-${y}${m}${d}-${rand}`;
};

const computeSessionStats = async (businessId, session) => {
  const txns = await Transaction.find({
    business_id: businessId,
    $or: [
      { session_id: session._id },
      { session_id: null, createdAt: { $gte: session.opened_at } },
    ],
  }).lean();

  let total_cash_in = 0;
  let total_cash_out = 0;
  let total_card_in = 0;
  let total_transfer_in = 0;
  let total_income = 0;
  let total_expense = 0;

  for (const t of txns) {
    const amt = Number(t.amount) || 0;
    if (t.type === "income") {
      total_income += amt;
      if (Array.isArray(t.payments) && t.payments.length > 0) {
        for (const p of t.payments) {
          const pAmt = Number(p.amount) || 0;
          if (p.method === "Nakit") total_cash_in += pAmt;
          else if (p.method === "Kredi Kartı") total_card_in += pAmt;
          else if (p.method === "IBAN/EFT") total_transfer_in += pAmt;
        }
      } else {
        const method = t.payment_method || "Nakit";
        if (method === "Nakit") total_cash_in += amt;
        else if (method === "Kredi Kartı") total_card_in += amt;
        else if (method === "IBAN/EFT") total_transfer_in += amt;
      }
    } else if (t.type === "expense") {
      total_expense += amt;
      if ((t.payment_method || "Nakit") === "Nakit") total_cash_out += amt;
    }
  }

  const opening = Number(session.opening_balance) || 0;
  const expected_cash = opening + total_cash_in - total_cash_out;

  return {
    total_cash_in,
    total_cash_out,
    total_card_in,
    total_transfer_in,
    total_income,
    total_expense,
    expected_cash,
    transaction_count: txns.length,
  };
};

const router = Router();
// requireAuth is already applied at /api/business mount in app.js
router.use(requireRole("admin", "staff", "cashier", "dealer", "business"), requireTenant);

router.get("/finance", asyncHandler(async (req, res) => {
  const { startDate, endDate, type, payment_method, category, search } = req.query;
  const query = { business_id: req.business_id };

  if (type === "income" || type === "expense") {
    query.type = type;
  }
  if (payment_method && payment_method !== "all") {
    query.payment_method = normalizePaymentMethod(payment_method);
  }
  if (category && category !== "all") {
    query.category = category;
  }
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(`${startDate}T00:00:00+03:00`);
    if (endDate) query.createdAt.$lte = new Date(`${endDate}T23:59:59.999+03:00`);
  }
  if (search && String(search).trim()) {
    const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [
      { description: regex },
      { category: regex },
      { customer_name: regex },
      { receipt_no: regex },
    ];
  }

  const transactions = await Transaction.find(query).sort({ createdAt: -1 }).lean();
  res.json(transactions);
}));

router.post("/finance", asyncHandler(async (req, res) => {
  const {
    type,
    amount,
    description,
    category,
    payment_method,
    staff_id,
    customer_id,
    customer_name,
    discount,
    items,
  } = req.body;

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ message: "Geçerli bir tutar giriniz" });
  }
  if (!["income", "expense"].includes(type)) {
    return res.status(400).json({ message: "İşlem türü gelir veya gider olmalıdır" });
  }
  if (!description || !String(description).trim()) {
    return res.status(400).json({ message: "Açıklama gereklidir" });
  }

  const openSession = await CashSession.findOne({
    business_id: req.business_id,
    status: "open",
  }).sort({ opened_at: -1 });

  const transaction = await Transaction.create({
    business_id: req.business_id,
    type,
    amount: numericAmount,
    description: String(description).trim(),
    category: (category && String(category).trim()) || (type === "income" ? "Hizmet Satışı" : "Genel Gider"),
    payment_method: normalizePaymentMethod(payment_method),
    staff_id: staff_id || null,
    customer_id: customer_id || null,
    customer_name: customer_name || "",
    discount: Math.max(0, Number(discount) || 0),
    items: Array.isArray(items) ? items : [],
    receipt_no: generateReceiptNo(),
    session_id: openSession ? openSession._id : null,
  });

  res.status(201).json(transaction);
}));

// POS / Hızlı Kasa Satış Checkout (Parçalı Ödeme, KDV, Veresiye/Cari, Randevu Kapatma, Kâr Hesabı)
router.post("/finance/pos-checkout", asyncHandler(async (req, res) => {
  const {
    items = [],
    discount = 0,
    tip_amount = 0,
    payment_method = "Nakit",
    payments = [],
    staff_id = null,
    customer_id = null,
    customer_name = "",
    customer_phone = "",
    appointment_id = null,
    note = "",
  } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Sepette en az bir kalem bulunmalıdır" });
  }

  let subtotalGross = 0;
  let subtotalExVat = 0;
  let vatTotal = 0;
  let costTotal = 0;

  const normalizedItems = [];
  for (const item of items) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitPrice = Math.max(0, Number(item.unit_price) || 0);
    const vatRate = Math.max(0, Number(item.vat_rate ?? 20) || 0);
    const vatIncluded = item.vat_included !== false;
    let purchasePrice = Math.max(0, Number(item.purchase_price) || 0);

    // Deduct stock & fetch true purchase_price for products
    if (item.item_type === "product" && item.item_id) {
      try {
        const prod = await Product.findOne({ _id: item.item_id, business_id: req.business_id });
        if (prod) {
          if (purchasePrice === 0 && prod.purchase_price > 0) {
            purchasePrice = prod.purchase_price;
          }
          if (typeof prod.stock === "number") {
            prod.stock = Math.max(0, prod.stock - qty);
            await prod.save();
          }
        }
      } catch {
        // continue checkout
      }
    }

    const lineRaw = qty * unitPrice;
    const lineGross = vatIncluded ? lineRaw : lineRaw * (1 + vatRate / 100);
    const lineExVat = vatIncluded ? lineGross / (1 + vatRate / 100) : lineRaw;
    const lineVat = lineGross - lineExVat;

    subtotalGross += lineGross;
    subtotalExVat += lineExVat;
    vatTotal += lineVat;
    costTotal += purchasePrice * qty;

    normalizedItems.push({
      name: String(item.name || "Kalem").trim(),
      quantity: qty,
      unit_price: Number(unitPrice.toFixed(2)),
      purchase_price: Number(purchasePrice.toFixed(2)),
      vat_rate: vatRate,
      vat_included: vatIncluded,
      vat_amount: Number(lineVat.toFixed(2)),
      total: Number(lineGross.toFixed(2)),
      item_type: ["service", "product", "custom"].includes(item.item_type) ? item.item_type : "custom",
      item_id: item.item_id ? String(item.item_id) : "",
    });
  }

  const numericDiscount = Math.max(0, Math.min(subtotalGross, Number(discount) || 0));
  const numericTip = Math.max(0, Number(tip_amount) || 0);
  const finalTotal = Number(Math.max(0, subtotalGross - numericDiscount + numericTip).toFixed(2));

  if (finalTotal <= 0) {
    return res.status(400).json({ message: "Toplam satış tutarı 0'dan büyük olmalıdır" });
  }

  // Scale VAT proportionally if discount applied
  const discountRatio = subtotalGross > 0 ? Math.max(0, (subtotalGross - numericDiscount) / subtotalGross) : 1;
  const adjustedVat = Number((vatTotal * discountRatio).toFixed(2));
  const adjustedExVat = Number((subtotalExVat * discountRatio).toFixed(2));
  const profitTotal = Number((adjustedExVat - costTotal).toFixed(2));

  // Normalize payments (single or split)
  let normalizedPayments = [];
  if (Array.isArray(payments) && payments.length > 0) {
    normalizedPayments = payments
      .map((p) => ({
        method: normalizePaymentMethod(p.method),
        amount: Number((Number(p.amount) || 0).toFixed(2)),
      }))
      .filter((p) => p.amount > 0);
  }
  if (normalizedPayments.length === 0) {
    normalizedPayments = [{ method: normalizePaymentMethod(payment_method), amount: finalTotal }];
  }

  const primaryMethod =
    normalizedPayments.length > 1 ? "Parçalı" : normalizedPayments[0].method;

  // Handle Veresiye (on-account) portion -> add to Customer Cari debt automatically
  const veresiyeAmount = normalizedPayments
    .filter((p) => p.method === "Veresiye")
    .reduce((sum, p) => sum + p.amount, 0);

  if (veresiyeAmount > 0 && customer_id) {
    let cari = await Cari.findOne({
      business_id: req.business_id,
      entity_type: "customer",
      entity_id: customer_id,
    });
    if (!cari) {
      cari = await Cari.create({
        business_id: req.business_id,
        entity_type: "customer",
        entity_id: customer_id,
        total_debt: 0,
        total_paid: 0,
        total_balance: 0,
        transactions: [],
      });
    }
    cari.total_debt += veresiyeAmount;
    cari.total_balance = cari.total_debt - cari.total_paid;
    cari.transactions.push({
      date: new Date(),
      amount: veresiyeAmount,
      type: "debt",
      description: `Kasa Veresiye: ${normalizedItems.map((i) => i.name).join(", ")}`,
      remaining_amount: veresiyeAmount,
    });
    await cari.save();
  }

  // If linked to an appointment, mark appointment completed & increment loyalty
  if (appointment_id) {
    try {
      const apt = await Appointment.findOne({ _id: appointment_id, business_id: req.business_id });
      if (apt && apt.status !== "completed") {
        apt.status = "completed";
        await apt.save();
        if (apt.customer_id) {
          await Customer.findByIdAndUpdate(apt.customer_id, { $inc: { loyalty_points: 1 } });
        }
      }
    } catch {
      // ignore if appointment not found
    }
  }

  const hasProduct = normalizedItems.some((i) => i.item_type === "product");
  const hasService = normalizedItems.some((i) => i.item_type === "service");
  const category = hasService && !hasProduct ? "Hizmet Satışı" : hasProduct && !hasService ? "Ürün Satışı" : "Kasa Satışı";

  const summaryText = normalizedItems
    .map((i) => (i.quantity > 1 ? `${i.name} x${i.quantity}` : i.name))
    .join(", ");
  const description = note
    ? `Kasa: ${summaryText} (${String(note).trim()})`
    : `Kasa Satışı: ${summaryText}`;

  const openSession = await CashSession.findOne({
    business_id: req.business_id,
    status: "open",
  }).sort({ opened_at: -1 });

  const paidNowTotal = Number(
    normalizedPayments
      .filter((p) => p.method !== "Veresiye")
      .reduce((sum, p) => sum + p.amount, 0)
      .toFixed(2)
  );

  const transaction = await Transaction.create({
    business_id: req.business_id,
    type: "income",
    amount: paidNowTotal > 0 ? paidNowTotal : finalTotal,
    description,
    category,
    payment_method: primaryMethod,
    payments: normalizedPayments,
    staff_id: staff_id || null,
    customer_id: customer_id || null,
    customer_name: customer_name || "",
    customer_phone: customer_phone || "",
    appointment_id: appointment_id || null,
    discount: numericDiscount,
    tip_amount: numericTip,
    subtotal_ex_vat: adjustedExVat,
    vat_total: adjustedVat,
    cost_total: Number(costTotal.toFixed(2)),
    profit_total: profitTotal,
    items: normalizedItems,
    receipt_no: generateReceiptNo(),
    session_id: openSession ? openSession._id : null,
  });

  res.status(201).json({ success: true, transaction });
}));

router.put("/finance/:id", asyncHandler(async (req, res) => {
  const { type, amount, description, category, payment_method, staff_id, customer_name } = req.body;
  const existing = await Transaction.findOne({ _id: req.params.id, business_id: req.business_id });
  if (!existing) {
    return res.status(404).json({ message: "İşlem bulunamadı" });
  }

  if (type && ["income", "expense"].includes(type)) existing.type = type;
  if (amount !== undefined) {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: "Geçerli bir tutar giriniz" });
    }
    existing.amount = numericAmount;
  }
  if (description !== undefined && String(description).trim()) {
    existing.description = String(description).trim();
  }
  if (category !== undefined) {
    existing.category = String(category).trim() || "Genel";
  }
  if (payment_method !== undefined) {
    existing.payment_method = normalizePaymentMethod(payment_method);
  }
  if (staff_id !== undefined) {
    existing.staff_id = staff_id || null;
  }
  if (customer_name !== undefined) {
    existing.customer_name = String(customer_name || "").trim();
  }

  await existing.save();
  res.json(existing);
}));

router.delete("/finance/:id", asyncHandler(async (req, res) => {
  const deleted = await Transaction.findOneAndDelete({
    _id: req.params.id,
    business_id: req.business_id,
  });
  if (!deleted) {
    return res.status(404).json({ message: "İşlem bulunamadı" });
  }
  res.json({ success: true, id: req.params.id });
}));

// Cash Register (Günlük Kasa & Z-Raporu) Routes
router.get("/finance/cash-session/current", asyncHandler(async (req, res) => {
  const openSession = await CashSession.findOne({
    business_id: req.business_id,
    status: "open",
  }).sort({ opened_at: -1 }).lean();

  let liveStats = null;
  if (openSession) {
    liveStats = await computeSessionStats(req.business_id, openSession);
  }

  const history = await CashSession.find({
    business_id: req.business_id,
    status: "closed",
  })
    .sort({ closed_at: -1 })
    .limit(15)
    .lean();

  res.json({
    session: openSession ? { ...openSession, liveStats } : null,
    history,
  });
}));

router.post("/finance/cash-session/open", asyncHandler(async (req, res) => {
  const existingOpen = await CashSession.findOne({
    business_id: req.business_id,
    status: "open",
  });
  if (existingOpen) {
    return res.status(400).json({ message: "Zaten açık bir kasa vardiyası bulunuyor." });
  }

  const openingBalance = Math.max(0, Number(req.body.opening_balance) || 0);
  const session = await CashSession.create({
    business_id: req.business_id,
    status: "open",
    opened_at: new Date(),
    opened_by: req.user?.name || req.user?.email || "Yetkili",
    opening_balance: openingBalance,
    notes: String(req.body.notes || "").trim(),
  });

  const liveStats = await computeSessionStats(req.business_id, session);
  res.status(201).json({ success: true, session: { ...session.toObject(), liveStats } });
}));

router.post("/finance/cash-session/close", asyncHandler(async (req, res) => {
  const openSession = await CashSession.findOne({
    business_id: req.business_id,
    status: "open",
  }).sort({ opened_at: -1 });

  if (!openSession) {
    return res.status(400).json({ message: "Kapatılacak açık bir kasa vardiyası bulunamadı." });
  }

  const actualCash = Number(req.body.closing_balance_actual);
  if (!Number.isFinite(actualCash) || actualCash < 0) {
    return res.status(400).json({ message: "Lütfen kasada sayılan geçerli nakit tutarını girin." });
  }

  const stats = await computeSessionStats(req.business_id, openSession);

  openSession.status = "closed";
  openSession.closed_at = new Date();
  openSession.closed_by = req.user?.name || req.user?.email || "Yetkili";
  openSession.closing_balance_actual = actualCash;
  openSession.closing_balance_expected = stats.expected_cash;
  openSession.difference = actualCash - stats.expected_cash;
  openSession.total_cash_in = stats.total_cash_in;
  openSession.total_cash_out = stats.total_cash_out;
  openSession.total_card_in = stats.total_card_in;
  openSession.total_transfer_in = stats.total_transfer_in;
  openSession.total_income = stats.total_income;
  openSession.total_expense = stats.total_expense;
  openSession.transaction_count = stats.transaction_count;
  if (req.body.notes) {
    openSession.notes = String(req.body.notes).trim();
  }

  await openSession.save();
  res.json({ success: true, report: openSession });
}));

// Supplier routes
router.get("/suppliers", asyncHandler(async (req, res) => {
  const suppliers = await Supplier.find({ business_id: req.business_id }).sort({ createdAt: -1 });
  res.json(suppliers);
}));

router.post("/suppliers", asyncHandler(async (req, res) => {
  const { name, phone, email, address, note } = req.body;
  const supplier = await Supplier.create({
    business_id: req.business_id,
    name,
    phone,
    email,
    address,
    note,
  });
  res.status(201).json(supplier);
}));

router.delete("/suppliers/:id", asyncHandler(async (req, res) => {
  await Supplier.findOneAndDelete({ _id: req.params.id, business_id: req.business_id });
  res.json({ success: true });
}));

// Cari routes
router.get("/cari", asyncHandler(async (req, res) => {
  const cari = await Cari.find({ business_id: req.business_id }).sort({ total_balance: -1 });
  res.json(cari);
}));

router.get("/cari/:entityType/:entityId", asyncHandler(async (req, res) => {
  const { entityType, entityId } = req.params;
  const cari = await Cari.findOne({ 
    business_id: req.business_id, 
    entity_type: entityType, 
    entity_id: entityId 
  });
  if (!cari) {
    return res.json({ 
      total_debt: 0, 
      total_paid: 0, 
      total_balance: 0, 
      transactions: [],
      entity_type: entityType,
      entity_id: entityId
    });
  }
  res.json(cari);
}));

router.post("/cari/debt", asyncHandler(async (req, res) => {
  const { entity_type, entity_id, amount, description } = req.body;
  const numericAmount = Number(amount);

  // Validate required fields
  if (!entity_type || !entity_id) {
    return res.status(400).json({
      error: "ValidationError",
      message: "entity_type and entity_id are required",
      received: { entity_type, entity_id }
    });
  }
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({
      error: "ValidationError",
      message: "Geçerli ve pozitif bir borç tutarı giriniz",
    });
  }

  let cari = await Cari.findOne({
    business_id: req.business_id,
    entity_type,
    entity_id
  });
  if (!cari) {
    cari = await Cari.create({
      business_id: req.business_id,
      entity_type,
      entity_id,
      total_debt: 0,
      total_paid: 0,
      total_balance: 0,
      transactions: [],
    });
  }

  cari.total_debt += numericAmount;
  cari.total_balance = cari.total_debt - cari.total_paid;
  cari.transactions.push({
    date: new Date(),
    amount: numericAmount,
    type: "debt",
    description: description || "Borç kaydı",
    remaining_amount: numericAmount,
  });
  await cari.save();

  res.json(cari);
}));

router.post("/cari/payment", asyncHandler(async (req, res) => {
  const { entity_type, entity_id, amount, payment_method, description, debt_date, target_debt_id, staff_id } = req.body;
  const numericAmount = Number(amount);
  const normalizedMethod = normalizePaymentMethod(payment_method);

  // Validate required fields
  if (!entity_type || !entity_id) {
    return res.status(400).json({
      error: "ValidationError",
      message: "entity_type and entity_id are required",
      received: { entity_type, entity_id }
    });
  }
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({
      error: "ValidationError",
      message: "Geçerli ve pozitif bir ödeme tutarı giriniz",
    });
  }

  let cari = await Cari.findOne({
    business_id: req.business_id,
    entity_type,
    entity_id
  });
  if (!cari) {
    cari = await Cari.create({
      business_id: req.business_id,
      entity_type,
      entity_id,
      total_debt: 0,
      total_paid: 0,
      total_balance: 0,
      transactions: [],
    });
  }

  // Build description based on whether this is a debt payment
  let paymentDescription = description;
  if (debt_date) {
    const dateObj = new Date(debt_date);
    const formattedDate = dateObj.toLocaleDateString('tr-TR');
    paymentDescription = `${formattedDate} tarihli borç ödemesi`;
  } else {
    paymentDescription = description || `Ödeme alındı - ${normalizedMethod}`;
  }

  // If target_debt_id is provided, deduct from that specific debt's remaining_amount
  if (target_debt_id) {
    const targetDebt = cari.transactions.id(target_debt_id);
    if (targetDebt && targetDebt.type === 'debt') {
      targetDebt.remaining_amount -= numericAmount;
      if (targetDebt.remaining_amount < 0) {
        targetDebt.remaining_amount = 0;
      }
    }
  }

  cari.total_paid += numericAmount;
  cari.total_balance = cari.total_debt - cari.total_paid;
  cari.transactions.push({
    date: new Date(),
    amount: numericAmount,
    type: "payment",
    description: paymentDescription,
    payment_method: normalizedMethod,
    staff_id,
  });
  await cari.save();

  await Transaction.create({
    business_id: req.business_id,
    type: entity_type === "supplier" ? "expense" : "income",
    amount: numericAmount,
    description: paymentDescription,
    payment_method: normalizedMethod,
    staff_id,
  });

  res.json(cari);
}));

router.delete("/cari/transaction/:cariId/:transactionId", asyncHandler(async (req, res) => {
  const { cariId, transactionId } = req.params;
  
  const cari = await Cari.findOne({ 
    _id: cariId, 
    business_id: req.business_id 
  });
  
  if (!cari) {
    return res.status(404).json({ 
      error: "NotFound", 
      message: "Cari record not found" 
    });
  }

  // Find the transaction to get its details before deletion
  const transaction = cari.transactions.id(transactionId);
  
  if (!transaction) {
    return res.status(404).json({ 
      error: "NotFound", 
      message: "Transaction not found" 
    });
  }

  // Store transaction details
  const transactionType = transaction.type;
  const transactionAmount = transaction.amount;

  // Remove the transaction from the array
  cari.transactions.pull(transactionId);

  // Update totals based on transaction type
  if (transactionType === "debt") {
    cari.total_debt -= transactionAmount;
  } else if (transactionType === "payment") {
    cari.total_paid -= transactionAmount;
  }

  // Recalculate balance
  cari.total_balance = cari.total_debt - cari.total_paid;

  await cari.save();

  res.json(cari);
}));

export default router;
