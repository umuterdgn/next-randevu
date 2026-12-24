import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Plus,
  Minus,
  Edit3,
  Trash2,
  Save,
  X,
  Search,
  AlertTriangle,
  TrendingUp,
  Barcode,
  Download,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import { getProducts, addProduct, updateProduct, deleteProduct } from "../api/product";

const VAT_RATES = [0, 1, 10, 20];
const UNITS = ["adet", "ml", "litre", "gram", "kg", "paket", "kutu", "tüp", "şişe"];
const CATEGORIES = ["Bakım Ürünü", "Saç & Boya", "Cilt Bakımı", "Medikal / Sarf", "Aksesuar", "Genel"];

const formatTL = (val) =>
  `₺${(Number(val) || 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const computePricing = (purchasePrice, salePrice, vatIncluded, vatRate) => {
  const buy = Math.max(0, Number(purchasePrice) || 0);
  const sale = Math.max(0, Number(salePrice) || 0);
  const rate = Math.max(0, Number(vatRate) || 0);

  let priceExVat = 0;
  let priceIncVat = 0;
  let vatAmount = 0;

  if (vatIncluded) {
    priceIncVat = sale;
    priceExVat = rate > 0 ? sale / (1 + rate / 100) : sale;
    vatAmount = priceIncVat - priceExVat;
  } else {
    priceExVat = sale;
    vatAmount = sale * (rate / 100);
    priceIncVat = sale + vatAmount;
  }

  const netProfit = priceExVat - buy;
  const marginPct = priceExVat > 0 ? (netProfit / priceExVat) * 100 : 0;

  return {
    buy,
    priceExVat,
    vatAmount,
    priceIncVat,
    netProfit,
    marginPct,
  };
};

const EMPTY_FORM = {
  name: "",
  barcode: "",
  sku: "",
  category: "Genel",
  product_type: "retail",
  stock: 0,
  min_stock: 5,
  unit: "adet",
  purchase_price: "",
  sale_price: "",
  vat_included: true,
  vat_rate: 20,
  supplier_name: "",
  notes: "",
};

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Ürünler yüklenirken hata:", error);
      toast.error("Ürünler yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleAdd = () => {
    setEditingProduct(null);
    setFormData(EMPTY_FORM);
    setShowModal(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      barcode: product.barcode || "",
      sku: product.sku || "",
      category: product.category || "Genel",
      product_type: product.product_type || "retail",
      stock: product.stock ?? 0,
      min_stock: product.min_stock ?? 5,
      unit: product.unit || "adet",
      purchase_price: product.purchase_price ?? "",
      sale_price: product.sale_price ?? product.price ?? "",
      vat_included: product.vat_included !== false,
      vat_rate: product.vat_rate ?? 20,
      supplier_name: product.supplier_name || "",
      notes: product.notes || "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        ...formData,
        stock: Math.max(0, Number(formData.stock) || 0),
        min_stock: Math.max(0, Number(formData.min_stock) || 0),
        purchase_price: Math.max(0, Number(formData.purchase_price) || 0),
        sale_price: Math.max(0, Number(formData.sale_price) || 0),
        vat_rate: Math.max(0, Number(formData.vat_rate) || 0),
      };

      if (editingProduct) {
        await updateProduct(editingProduct._id, payload);
        toast.success("Ürün güncellendi");
      } else {
        await addProduct(payload);
        toast.success("Ürün eklendi");
      }
      setShowModal(false);
      await loadProducts();
    } catch (error) {
      console.error("Ürün kaydedilirken hata:", error);
      toast.error(editingProduct ? "Ürün güncellenemedi" : "Ürün eklenemedi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`"${product.name}" ürününü silmek istediğinize emin misiniz?`)) return;
    try {
      await deleteProduct(product._id);
      toast.success("Ürün silindi");
      await loadProducts();
    } catch {
      toast.error("Ürün silinemedi");
    }
  };

  const handleQuickStockDelta = async (product, delta) => {
    const nextStock = Math.max(0, (Number(product.stock) || 0) + delta);
    try {
      await updateProduct(product._id, { stock: nextStock });
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, stock: nextStock } : p))
      );
    } catch {
      toast.error("Stok güncellenemedi");
    }
  };

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const minStock = p.min_stock ?? 5;
      if (typeFilter !== "all" && (p.product_type || "retail") !== typeFilter) return false;
      if (statusFilter === "low" && !(p.stock > 0 && p.stock <= minStock)) return false;
      if (statusFilter === "out" && p.stock > 0) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const hay = `${p.name || ""} ${p.barcode || ""} ${p.sku || ""} ${p.category || ""} ${p.supplier_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, typeFilter, statusFilter]);

  // Inventory valuation summary
  const summary = useMemo(() => {
    let totalCost = 0;
    let totalSaleIncVat = 0;
    let totalPotentialProfit = 0;
    let criticalCount = 0;
    let retailCount = 0;
    let consumableCount = 0;

    for (const p of products) {
      const stock = Number(p.stock) || 0;
      const minStock = p.min_stock ?? 5;
      if (stock <= minStock) criticalCount++;
      if ((p.product_type || "retail") === "consumable") consumableCount++;
      else retailCount++;

      const calc = computePricing(
        p.purchase_price,
        p.sale_price ?? p.price,
        p.vat_included !== false,
        p.vat_rate ?? 20
      );
      totalCost += stock * calc.buy;
      totalSaleIncVat += stock * calc.priceIncVat;
      if ((p.product_type || "retail") === "retail") {
        totalPotentialProfit += stock * calc.netProfit;
      }
    }

    return {
      totalCost,
      totalSaleIncVat,
      totalPotentialProfit,
      criticalCount,
      retailCount,
      consumableCount,
    };
  }, [products]);

  const exportInventoryExcel = () => {
    const rows = filteredProducts.map((p) => {
      const calc = computePricing(
        p.purchase_price,
        p.sale_price ?? p.price,
        p.vat_included !== false,
        p.vat_rate ?? 20
      );
      return {
        "Ürün Adı": p.name,
        Barkod: p.barcode || "-",
        Tip: (p.product_type || "retail") === "retail" ? "Perakende" : "Sarf",
        Kategori: p.category || "Genel",
        Stok: p.stock,
        Birim: p.unit,
        "Alış Fiyatı (₺)": calc.buy,
        "KDV Durumu": p.vat_included !== false ? "KDV Dahil" : "KDV Hariç",
        "KDV Oranı (%)": p.vat_rate ?? 20,
        "KDV Hariç Satış (₺)": Number(calc.priceExVat.toFixed(2)),
        "KDV Dahil Satış (₺)": Number(calc.priceIncVat.toFixed(2)),
        "Birim Net Kâr (₺)": Number(calc.netProfit.toFixed(2)),
        Tedarikçi: p.supplier_name || "-",
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stok");
    XLSX.writeFile(wb, "stok-envanter.xlsx");
  };

  const livePreview = computePricing(
    formData.purchase_price,
    formData.sale_price,
    formData.vat_included,
    formData.vat_rate
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Package className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Stok &amp; Fiyat / KDV Yönetimi
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Perakende ürünleri ve sarf malzemelerini alış/satış fiyatı, KDV oranı ve net kâr marjıyla yönetin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportInventoryExcel}
            className="btn-secondary text-xs sm:text-sm py-2 px-3.5 min-h-10 gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="btn-primary text-xs sm:text-sm py-2 px-4 min-h-10 gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Ürün Ekle</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Toplam Ürün</p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {products.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {summary.retailCount} perakende • {summary.consumableCount} sarf
          </p>
        </div>

        <div className="card">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Stok Maliyeti (Alış)</p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {formatTL(summary.totalCost)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Mevcut envanter alış değeri</p>
        </div>

        <div className="card border-emerald-200/80 dark:border-emerald-500/25">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <span>Satış Değeri (KDV Dahil)</span>
            <TrendingUp className="h-4 w-4" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {formatTL(summary.totalSaleIncVat)}
          </p>
          <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 mt-0.5">
            Tahmini Net Kâr: {formatTL(summary.totalPotentialProfit)}
          </p>
        </div>

        <div className="card border-amber-200/80 dark:border-amber-500/25">
          <div className="flex items-center justify-between text-xs font-medium text-amber-600 dark:text-amber-400">
            <span>Kritik / Tükenen</span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-700 dark:text-amber-300 tabular-nums">
            {summary.criticalCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Eşik altındaki ürünler</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ürün adı, barkod, kategori, tedarikçi ara..."
            className="input pl-9 py-2 text-sm"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input py-2 text-sm"
        >
          <option value="all">Tüm Ürün Tipleri</option>
          <option value="retail">Perakende Satış Ürünleri (POS)</option>
          <option value="consumable">Sarf Malzemeleri (İç Kullanım)</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input py-2 text-sm"
        >
          <option value="all">Tüm Stok Durumları</option>
          <option value="low">Kritik Stok</option>
          <option value="out">Tükenenler</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <p className="text-center py-12 text-sm text-slate-500">Yükleniyor...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-center py-12 text-sm text-slate-500">
            Kriterlere uygun ürün bulunamadı.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-[#1C1F29] border-b border-slate-200 dark:border-white/[0.08]">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Ürün / Barkod</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Stok</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Alış</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Satış &amp; KDV</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Net Kâr</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {filteredProducts.map((product) => {
                  const minStock = product.min_stock ?? 5;
                  const isOut = (product.stock || 0) <= 0;
                  const isLow = !isOut && product.stock <= minStock;
                  const calc = computePricing(
                    product.purchase_price,
                    product.sale_price ?? product.price,
                    product.vat_included !== false,
                    product.vat_rate ?? 20
                  );

                  return (
                    <tr key={product._id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900 dark:text-white">
                            {product.name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              (product.product_type || "retail") === "retail"
                                ? "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300"
                                : "bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {(product.product_type || "retail") === "retail" ? "Perakende" : "Sarf"}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                          <span>{product.category || "Genel"}</span>
                          {product.barcode && (
                            <span className="inline-flex items-center gap-1 font-mono">
                              <Barcode className="h-3 w-3" /> {product.barcode}
                            </span>
                          )}
                          {product.supplier_name && <span>• {product.supplier_name}</span>}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleQuickStockDelta(product, -1)}
                            className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/[0.08] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/[0.15]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[48px] text-center text-sm font-bold tabular-nums">
                            {product.stock} {product.unit}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQuickStockDelta(product, 1)}
                            className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-white/[0.08] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/[0.15]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isOut
                              ? "bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300"
                              : isLow
                                ? "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300"
                                : "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {isOut ? "Tükendi" : isLow ? `Kritik (≤${minStock})` : "Stokta"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-sm font-medium tabular-nums">
                        {formatTL(calc.buy)}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatTL(calc.priceIncVat)}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {product.vat_included !== false ? "KDV Dahil" : "KDV Hariç"} • %{product.vat_rate ?? 20}{" "}
                          (KDV: {formatTL(calc.vatAmount)})
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p
                          className={`text-sm font-bold tabular-nums ${
                            calc.netProfit >= 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {calc.netProfit >= 0 ? "+" : ""}
                          {formatTL(calc.netProfit)}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          Marj: %{Math.round(calc.marginPct)}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15"
                            title="Düzenle"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                            title="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto animate-ios-zoom">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-white/[0.08]">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Tag className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                {editingProduct ? "Ürünü Düzenle" : "Yeni Ürün / Stok Kartı"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Product Type Switch */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "retail", label: "Perakende Satış Ürünü (Kasada Görünür)" },
                  { id: "consumable", label: "Sarf Malzemesi (İç Kullanım)" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, product_type: opt.id }))}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      formData.product_type === opt.id
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Ürün Adı *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    className="input"
                    placeholder="Örn: Keratin Bakım Şampuanı 500ml"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Barkod / SKU (POS Okuyucu)</label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData((p) => ({ ...p, barcode: e.target.value }))}
                    className="input font-mono"
                    placeholder="8690000000001"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Kategori</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                    className="input"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Mevcut Stok *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={(e) => setFormData((p) => ({ ...p, stock: e.target.value }))}
                    className="input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Birim</label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData((p) => ({ ...p, unit: e.target.value }))}
                      className="input"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Kritik Eşik</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.min_stock}
                      onChange={(e) => setFormData((p) => ({ ...p, min_stock: e.target.value }))}
                      className="input"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing & VAT Section */}
              <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/25 bg-indigo-50/40 dark:bg-indigo-500/10 p-4 space-y-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Fiyatlandırma &amp; KDV Ayarları
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Alış Fiyatı (Maliyet - ₺)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.purchase_price}
                      onChange={(e) => setFormData((p) => ({ ...p, purchase_price: e.target.value }))}
                      className="input font-semibold"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Satış Fiyatı (₺)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.sale_price}
                      onChange={(e) => setFormData((p) => ({ ...p, sale_price: e.target.value }))}
                      className="input font-semibold"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">KDV Durumu</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, vat_included: true }))}
                        className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                          formData.vat_included
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1]"
                        }`}
                      >
                        KDV Dahil
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, vat_included: false }))}
                        className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                          !formData.vat_included
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1]"
                        }`}
                      >
                        KDV Hariç
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">KDV Oranı (%)</label>
                    <div className="flex items-center gap-1.5">
                      {VAT_RATES.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, vat_rate: rate }))}
                          className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                            Number(formData.vat_rate) === rate
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-white dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1]"
                          }`}
                        >
                          %{rate}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Calculation Preview */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-indigo-200/70 dark:border-indigo-500/20 text-xs">
                  <div className="rounded-xl bg-white dark:bg-[#16181F] p-2.5">
                    <p className="text-[10px] text-slate-500">KDV Hariç</p>
                    <p className="font-bold tabular-nums">{formatTL(livePreview.priceExVat)}</p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#16181F] p-2.5">
                    <p className="text-[10px] text-slate-500">KDV (%{formData.vat_rate})</p>
                    <p className="font-bold tabular-nums">{formatTL(livePreview.vatAmount)}</p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#16181F] p-2.5">
                    <p className="text-[10px] text-slate-500">Müşteri Fiyatı</p>
                    <p className="font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {formatTL(livePreview.priceIncVat)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#16181F] p-2.5">
                    <p className="text-[10px] text-slate-500">Birim Net Kâr</p>
                    <p
                      className={`font-extrabold tabular-nums ${
                        livePreview.netProfit >= 0 ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {formatTL(livePreview.netProfit)} (%{Math.round(livePreview.marginPct)})
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Tedarikçi (Opsiyonel)</label>
                <input
                  type="text"
                  value={formData.supplier_name}
                  onChange={(e) => setFormData((p) => ({ ...p, supplier_name: e.target.value }))}
                  className="input"
                  placeholder="Örn: Loreal Distribütör"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-soft"
                >
                  İptal
                </button>
                <button type="submit" disabled={saving} className="btn-primary gap-1.5">
                  <Save className="w-4 h-4" />
                  <span>{saving ? "Kaydediliyor..." : editingProduct ? "Güncelle" : "Ürünü Kaydet"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
