import mongoose from "mongoose";

const transactionItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: Number, default: 1, min: 1 },
    unit_price: { type: Number, required: true, min: 0 },
    purchase_price: { type: Number, default: 0, min: 0 },
    vat_rate: { type: Number, default: 20, min: 0 },
    vat_included: { type: Boolean, default: true },
    vat_amount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    item_type: { type: String, enum: ["service", "product", "custom"], default: "custom" },
    item_id: { type: String, default: "" },
  },
  { _id: false }
);

const paymentSplitSchema = new mongoose.Schema(
  {
    method: {
      type: String,
      enum: ["Nakit", "Kredi Kartı", "IBAN/EFT", "Veresiye"],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const transactionSchema = new mongoose.Schema(
  {
    business_id: { type: String, required: true, index: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    amount: { type: Number, required: true },
    description: { type: String, required: true },
    category: { type: String, default: "Genel", trim: true },
    payment_method: {
      type: String,
      enum: ["Nakit", "Kredi Kartı", "IBAN/EFT", "Parçalı", "Veresiye"],
      default: "Nakit",
    },
    payments: { type: [paymentSplitSchema], default: [] },
    staff_id: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    customer_id: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },
    customer_name: { type: String, default: "" },
    customer_phone: { type: String, default: "" },
    appointment_id: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", default: null },
    discount: { type: Number, default: 0 },
    tip_amount: { type: Number, default: 0 },
    subtotal_ex_vat: { type: Number, default: 0 },
    vat_total: { type: Number, default: 0 },
    cost_total: { type: Number, default: 0 },
    profit_total: { type: Number, default: 0 },
    items: { type: [transactionItemSchema], default: [] },
    receipt_no: { type: String, default: "" },
    session_id: { type: mongoose.Schema.Types.ObjectId, ref: "CashSession", default: null },
  },
  { timestamps: true }
);

transactionSchema.index({ business_id: 1, createdAt: -1 });
transactionSchema.index({ business_id: 1, session_id: 1 });

export const Transaction = mongoose.model("Transaction", transactionSchema);
