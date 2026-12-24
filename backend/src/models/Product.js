import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    business_id: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    sku: { type: String, default: "", trim: true },
    barcode: { type: String, default: "", trim: true, index: true },
    category: { type: String, default: "Genel", trim: true },
    product_type: {
      type: String,
      enum: ["retail", "consumable"],
      default: "retail",
    },
    stock: { type: Number, required: true, default: 0 },
    min_stock: { type: Number, default: 5 },
    unit: { type: String, required: true, default: "adet" },
    purchase_price: { type: Number, default: 0, min: 0 },
    sale_price: { type: Number, default: 0, min: 0 },
    price: { type: Number, default: 0, min: 0 }, // alias synced with customer-facing VAT-included price
    vat_included: { type: Boolean, default: true },
    vat_rate: { type: Number, default: 20, min: 0, max: 100 },
    supplier_name: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

productSchema.index({ business_id: 1, barcode: 1 });

export const Product = mongoose.model("Product", productSchema);
