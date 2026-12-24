import mongoose from "mongoose";

const transactionItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: Number, default: 1, min: 1 },
    unit_price: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    item_type: { type: String, enum: ["service", "product", "custom"], default: "custom" },
    item_id: { type: String, default: "" },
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
    payment_method: { type: String, enum: ["Nakit", "Kredi Kartı", "IBAN/EFT"], default: "Nakit" },
    staff_id: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    customer_id: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },
    customer_name: { type: String, default: "" },
    discount: { type: Number, default: 0 },
    items: { type: [transactionItemSchema], default: [] },
    receipt_no: { type: String, default: "" },
    session_id: { type: mongoose.Schema.Types.ObjectId, ref: "CashSession", default: null },
  },
  { timestamps: true }
);

transactionSchema.index({ business_id: 1, createdAt: -1 });
transactionSchema.index({ business_id: 1, session_id: 1 });

export const Transaction = mongoose.model("Transaction", transactionSchema);
