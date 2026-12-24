import mongoose from "mongoose";

const cashSessionSchema = new mongoose.Schema(
  {
    business_id: { type: String, required: true, index: true },
    status: { type: String, enum: ["open", "closed"], default: "open", index: true },
    opened_at: { type: Date, default: Date.now },
    closed_at: { type: Date, default: null },
    opened_by: { type: String, default: "" },
    closed_by: { type: String, default: "" },
    opening_balance: { type: Number, default: 0 },
    closing_balance_actual: { type: Number, default: null },
    closing_balance_expected: { type: Number, default: null },
    difference: { type: Number, default: 0 },
    total_cash_in: { type: Number, default: 0 },
    total_cash_out: { type: Number, default: 0 },
    total_card_in: { type: Number, default: 0 },
    total_transfer_in: { type: Number, default: 0 },
    total_income: { type: Number, default: 0 },
    total_expense: { type: Number, default: 0 },
    transaction_count: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

cashSessionSchema.index({ business_id: 1, status: 1, opened_at: -1 });

export const CashSession = mongoose.model("CashSession", cashSessionSchema);
