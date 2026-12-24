import { useEffect, useMemo, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Minus,
  Download,
  ShoppingCart,
  Wallet,
  CreditCard,
  Landmark,
  Banknote,
  Receipt,
  Trash2,
  Edit3,
  Search,
  BarChart3,
  ListOrdered,
  Lock,
  Unlock,
  CheckCircle2,
  Printer,
  Package,
  Scissors,
  X,
  RefreshCw,
  Barcode,
  CalendarCheck2,
  PauseCircle,
  PlayCircle,
  MessageCircle,
  Split,
  Percent,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import toast from "react-hot-toast";
import api from "../api/client";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const INCOME_CATEGORIES = [
  "Hizmet Satışı",
  "Ürün Satışı",
  "Kasa Satışı",
  "Cari Tahsilat",
  "Kasa Girişi",
  "Diğer Gelir",
];

const EXPENSE_CATEGORIES = [
  "Malzeme / Stok",
  "Personel / Maaş",
  "Kira",
  "Fatura (Elektrik/Su/İnternet)",
  "Pazarlama / Reklam",
  "Vergi / Muhasebe",
  "Kasa Çıkışı",
  "Genel Gider",
];

const ALL_CATEGORIES = Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES, "Genel"]));

const PAYMENT_METHODS = [
  { id: "Nakit", label: "Nakit", icon: Banknote },
  { id: "Kredi Kartı", label: "Kredi Kartı", icon: CreditCard },
  { id: "IBAN/EFT", label: "IBAN / EFT", icon: Landmark },
];

const formatCurrency = (val) =>
  `₺${(Number(val) || 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const toDateInput = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export default function FinanceComponent() {
  const [activeTab, setActiveTab] = useState("pos");
  const [loading, setLoading] = useState(true);

  // Core Data
  const [transactions, setTransactions] = useState([]);
  const [staff, setStaff] = useState([]);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [cashSession, setCashSession] = useState(null);
  const [sessionHistory, setSessionHistory] = useState([]);

  // Filters
  const [datePreset, setDatePreset] = useState("month");
  const [dateRange, setDateRange] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { startDate: toDateInput(start), endDate: toDateInput(now) };
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // POS / Kasa Cart State
  const [catalogTab, setCatalogTab] = useState("services");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [cart, setCart] = useState([]);
  const [customItem, setCustomItem] = useState({ name: "", price: "", vat_rate: 20 });
  const [discountMode, setDiscountMode] = useState("amount"); // "amount" | "percent"
  const [posDiscount, setPosDiscount] = useState("");
  const [posTip, setPosTip] = useState("");
  const [posMethod, setPosMethod] = useState("Nakit");
  const [splitMode, setSplitMode] = useState(false);
  const [splitPayments, setSplitPayments] = useState([
    { method: "Nakit", amount: "" },
    { method: "Kredi Kartı", amount: "" },
  ]);
  const [posCustomerId, setPosCustomerId] = useState("");
  const [posStaffId, setPosStaffId] = useState("");
  const [posAppointmentId, setPosAppointmentId] = useState(null);
  const [posNote, setPosNote] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [posSubmitting, setPosSubmitting] = useState(false);
  const [parkedTickets, setParkedTickets] = useState(() => {
    try {
      const raw = localStorage.getItem("pos_parked_tickets");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Receipt Modal
  const [activeReceipt, setActiveReceipt] = useState(null);

  // Add / Edit Transaction Modal
  const [showTxModal, setShowTxModal] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [txForm, setTxForm] = useState({
    type: "income",
    amount: "",
    description: "",
    category: "Hizmet Satışı",
    payment_method: "Nakit",
    staff_id: "",
    customer_name: "",
  });
  const [txSaving, setTxSaving] = useState(false);

  // Cash Session Modals / Forms
  const [openingBalance, setOpeningBalance] = useState("0");
  const [openNotes, setOpenNotes] = useState("");
  const [actualClosingCash, setActualClosingCash] = useState("");
  const [closeNotes, setCloseNotes] = useState("");
  const [sessionSubmitting, setSessionSubmitting] = useState(false);

  const applyDatePreset = (preset) => {
    setDatePreset(preset);
    const now = new Date();
    if (preset === "today") {
      const todayStr = toDateInput(now);
      setDateRange({ startDate: todayStr, endDate: todayStr });
    } else if (preset === "week") {
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      setDateRange({ startDate: toDateInput(start), endDate: toDateInput(now) });
    } else if (preset === "month") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      setDateRange({ startDate: toDateInput(start), endDate: toDateInput(now) });
    } else if (preset === "year") {
      const start = new Date(now.getFullYear(), 0, 1);
      setDateRange({ startDate: toDateInput(start), endDate: toDateInput(now) });
    } else {
      setDateRange({ startDate: "", endDate: "" });
    }
  };

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [txRes, staffRes, svcRes, prodRes, custRes, sessionRes, aptRes] = await Promise.allSettled([
        api.get("/business/finance"),
        api.get("/business/staff"),
        api.get("/business/services"),
        api.get("/business/products"),
        api.get("/business/customers"),
        api.get("/business/finance/cash-session/current"),
        api.get("/business/appointments"),
      ]);

      if (txRes.status === "fulfilled") setTransactions(Array.isArray(txRes.value.data) ? txRes.value.data : []);
      if (staffRes.status === "fulfilled") setStaff(Array.isArray(staffRes.value.data) ? staffRes.value.data : []);
      if (svcRes.status === "fulfilled") setServices(Array.isArray(svcRes.value.data) ? svcRes.value.data : []);
      if (prodRes.status === "fulfilled") {
        const pData = prodRes.value.data;
        setProducts(Array.isArray(pData) ? pData : Array.isArray(pData?.products) ? pData.products : []);
      }
      if (custRes.status === "fulfilled") setCustomers(Array.isArray(custRes.value.data) ? custRes.value.data : []);
      if (sessionRes.status === "fulfilled") {
        setCashSession(sessionRes.value.data?.session || null);
        setSessionHistory(sessionRes.value.data?.history || []);
      }
      if (aptRes.status === "fulfilled") {
        const aData = aptRes.value.data;
        setAppointments(Array.isArray(aData) ? aData : Array.isArray(aData?.data) ? aData.data : []);
      }
    } catch (err) {
      console.error("Finance load error:", err);
      toast.error("Finans verileri yüklenirken hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const created = new Date(t.createdAt);
      if (dateRange.startDate) {
        const start = new Date(`${dateRange.startDate}T00:00:00`);
        if (created < start) return false;
      }
      if (dateRange.endDate) {
        const end = new Date(`${dateRange.endDate}T23:59:59.999`);
        if (created > end) return false;
      }
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      if (methodFilter !== "all" && (t.payment_method || "Nakit") !== methodFilter) return false;
      if (categoryFilter !== "all" && (t.category || "Genel") !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hay = `${t.description || ""} ${t.category || ""} ${t.customer_name || ""} ${t.receipt_no || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, dateRange, typeFilter, methodFilter, categoryFilter, searchQuery]);

  // Metrics
  const metrics = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byMethod = {
      Nakit: { in: 0, out: 0 },
      "Kredi Kartı": { in: 0, out: 0 },
      "IBAN/EFT": { in: 0, out: 0 },
    };
    const byCategory = {};
    const byDay = {};

    for (const t of filteredTransactions) {
      const amt = Number(t.amount) || 0;
      const m = byMethod[t.payment_method] ? t.payment_method : "Nakit";
      const cat = t.category || (t.type === "income" ? "Hizmet Satışı" : "Genel Gider");
      const dayKey = new Date(t.createdAt).toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "2-digit",
      });

      if (!byDay[dayKey]) byDay[dayKey] = { date: dayKey, gelir: 0, gider: 0 };

      if (t.type === "income") {
        income += amt;
        byMethod[m].in += amt;
        byDay[dayKey].gelir += amt;
        byCategory[cat] = (byCategory[cat] || { name: cat, type: "income", total: 0 });
        byCategory[cat].total += amt;
      } else {
        expense += amt;
        byMethod[m].out += amt;
        byDay[dayKey].gider += amt;
        const expKey = `exp_${cat}`;
        byCategory[expKey] = (byCategory[expKey] || { name: cat, type: "expense", total: 0 });
        byCategory[expKey].total += amt;
      }
    }

    const net = income - expense;
    const margin = income > 0 ? Math.round((net / income) * 100) : 0;
    const chartData = Object.values(byDay).reverse().slice(-14);
    const categoriesList = Object.values(byCategory).sort((a, b) => b.total - a.total);

    return { income, expense, net, margin, byMethod, chartData, categoriesList };
  }, [filteredTransactions]);

  // Today's active appointments ready to pull into POS
  const todayAppointments = useMemo(() => {
    const todayStr = toDateInput(new Date());
    return appointments
      .filter((a) => {
        if (!a.starts_at) return false;
        if (["cancelled", "rejected", "completed", "no_show"].includes(a.status)) return false;
        return toDateInput(new Date(a.starts_at)) === todayStr;
      })
      .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  }, [appointments]);

  // POS Cart Calculations (with VAT breakdown, % or TL discount, tip, and split payment)
  const cartBreakdown = useMemo(() => {
    let gross = 0;
    let exVat = 0;
    let vat = 0;
    for (const item of cart) {
      const qty = item.quantity || 1;
      const rate = Number(item.vat_rate ?? 20) || 0;
      const inc = item.vat_included !== false;
      const raw = (Number(item.unit_price) || 0) * qty;
      const lineGross = inc ? raw : raw * (1 + rate / 100);
      const lineEx = inc ? (rate > 0 ? lineGross / (1 + rate / 100) : lineGross) : raw;
      gross += lineGross;
      exVat += lineEx;
      vat += lineGross - lineEx;
    }
    const rawDisc = Number(posDiscount) || 0;
    const discountAmount =
      discountMode === "percent"
        ? Math.min(gross, (gross * Math.max(0, Math.min(100, rawDisc))) / 100)
        : Math.min(gross, Math.max(0, rawDisc));
    const tipAmount = Math.max(0, Number(posTip) || 0);
    const ratio = gross > 0 ? Math.max(0, (gross - discountAmount) / gross) : 1;
    const total = Math.max(0, gross - discountAmount + tipAmount);

    return {
      subtotalGross: gross,
      exVat: exVat * ratio,
      vatTotal: vat * ratio,
      discountAmount,
      tipAmount,
      total,
    };
  }, [cart, posDiscount, discountMode, posTip]);

  const cartSubtotal = cartBreakdown.subtotalGross;
  const cartDiscountNum = cartBreakdown.discountAmount;
  const cartTotal = cartBreakdown.total;
  const changeDue =
    !splitMode && posMethod === "Nakit" && Number(cashReceived) > 0
      ? Math.max(0, Number(cashReceived) - cartTotal)
      : 0;

  const splitSum = useMemo(
    () => splitPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0),
    [splitPayments]
  );
  const splitRemaining = Number((cartTotal - splitSum).toFixed(2));

  const saveParked = (next) => {
    setParkedTickets(next);
    try {
      localStorage.setItem("pos_parked_tickets", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleParkCurrentTicket = () => {
    if (cart.length === 0) {
      toast.error("Bekletilecek adisyon boş.");
      return;
    }
    const cust = customers.find((c) => c._id === posCustomerId);
    const label = cust?.name || posNote || `Adisyon #${parkedTickets.length + 1}`;
    const ticket = {
      id: Date.now(),
      label,
      createdAt: new Date().toISOString(),
      cart,
      posCustomerId,
      posStaffId,
      posAppointmentId,
      posDiscount,
      discountMode,
      posTip,
      posNote,
    };
    saveParked([ticket, ...parkedTickets]);
    setCart([]);
    setPosCustomerId("");
    setPosAppointmentId(null);
    setPosDiscount("");
    setPosTip("");
    setPosNote("");
    toast.success(`"${label}" bekleyen adisyonlara alındı.`);
  };

  const handleResumeTicket = (ticket) => {
    setCart(ticket.cart || []);
    setPosCustomerId(ticket.posCustomerId || "");
    setPosStaffId(ticket.posStaffId || "");
    setPosAppointmentId(ticket.posAppointmentId || null);
    setPosDiscount(ticket.posDiscount || "");
    setDiscountMode(ticket.discountMode || "amount");
    setPosTip(ticket.posTip || "");
    setPosNote(ticket.posNote || "");
    saveParked(parkedTickets.filter((t) => t.id !== ticket.id));
    toast.success(`"${ticket.label}" kasaya geri alındı.`);
  };

  const handleLoadAppointmentToPos = (apt) => {
    const svcId = typeof apt.service_id === "object" ? apt.service_id?._id : apt.service_id;
    const svcObj =
      (typeof apt.service_id === "object" && apt.service_id) ||
      services.find((s) => s._id === svcId);
    const custId = typeof apt.customer_id === "object" ? apt.customer_id?._id : apt.customer_id;

    setCart([
      {
        item_type: "service",
        item_id: svcObj?._id || svcId || `apt-${apt._id}`,
        name: svcObj?.name || "Randevu Hizmeti",
        unit_price: Number(svcObj?.price) || 0,
        vat_rate: 20,
        vat_included: true,
        quantity: 1,
      },
    ]);
    if (custId) setPosCustomerId(custId);
    setPosAppointmentId(apt._id);
    setPosNote(`Randevu ${new Date(apt.starts_at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`);
    toast.success("Randevu adisyona aktarıldı! Ek ürün ekleyip tahsilatı kapatabilirsiniz.");
  };

  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = barcodeInput.trim().toLowerCase();
    if (!code) return;
    const found = products.find(
      (p) =>
        (p.barcode && String(p.barcode).toLowerCase() === code) ||
        (p.sku && String(p.sku).toLowerCase() === code)
    );
    if (!found) {
      toast.error(`Barkod bulunamadı: ${barcodeInput}`);
      return;
    }
    const unitPrice = found.sale_price ?? found.price ?? 0;
    addToCart({
      item_type: "product",
      item_id: found._id,
      name: found.name,
      unit_price: Number(unitPrice) || 0,
      purchase_price: Number(found.purchase_price) || 0,
      vat_rate: found.vat_rate ?? 20,
      vat_included: found.vat_included !== false,
    });
    setBarcodeInput("");
    toast.success(`${found.name} sepete eklendi`);
  };

  const addToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.item_type === item.item_type && c.item_id === item.item_id && c.name === item.name
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateCartQty = (index, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddCustomItem = (e) => {
    e.preventDefault();
    const price = Number(customItem.price);
    if (!customItem.name.trim() || !Number.isFinite(price) || price <= 0) {
      toast.error("Geçerli bir kalem adı ve tutar girin.");
      return;
    }
    addToCart({
      item_type: "custom",
      item_id: `custom-${Date.now()}`,
      name: customItem.name.trim(),
      unit_price: price,
      vat_rate: Number(customItem.vat_rate ?? 20),
      vat_included: true,
    });
    setCustomItem({ name: "", price: "", vat_rate: 20 });
  };

  const handlePosCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Sepete en az bir hizmet veya ürün ekleyin.");
      return;
    }

    const selectedCust = customers.find((c) => c._id === posCustomerId);

    let paymentsPayload = [];
    if (splitMode) {
      paymentsPayload = splitPayments
        .map((p) => ({ method: p.method, amount: Number(p.amount) || 0 }))
        .filter((p) => p.amount > 0);

      if (paymentsPayload.length === 0) {
        toast.error("Parçalı ödeme tutarlarını girin.");
        return;
      }
      if (Math.abs(splitRemaining) > 0.5) {
        toast.error(`Parçalı ödeme toplamı ödenecek tutara eşit olmalıdır (Kalan: ${formatCurrency(splitRemaining)})`);
        return;
      }
      if (paymentsPayload.some((p) => p.method === "Veresiye") && !posCustomerId) {
        toast.error("Veresiye / Cari kaydı için lütfen bir müşteri seçin.");
        return;
      }
    } else {
      if (posMethod === "Veresiye" && !posCustomerId) {
        toast.error("Veresiye / Cari kaydı için lütfen bir müşteri seçin.");
        return;
      }
      paymentsPayload = [{ method: posMethod, amount: Number(cartTotal.toFixed(2)) }];
    }

    try {
      setPosSubmitting(true);
      const { data } = await api.post("/business/finance/pos-checkout", {
        items: cart,
        discount: Number(cartDiscountNum.toFixed(2)),
        tip_amount: Number(cartBreakdown.tipAmount.toFixed(2)),
        payment_method: splitMode ? "Parçalı" : posMethod,
        payments: paymentsPayload,
        staff_id: posStaffId || null,
        customer_id: posCustomerId || null,
        customer_name: selectedCust?.name || "",
        customer_phone: selectedCust?.phone || "",
        appointment_id: posAppointmentId || null,
        note: posNote,
      });

      if (data.success && data.transaction) {
        toast.success(`Satış tamamlandı! (${formatCurrency(cartTotal)})`);
        setActiveReceipt(data.transaction);
        setCart([]);
        setPosDiscount("");
        setPosTip("");
        setPosNote("");
        setPosAppointmentId(null);
        setCashReceived("");
        setSplitMode(false);
        setSplitPayments([
          { method: "Nakit", amount: "" },
          { method: "Kredi Kartı", amount: "" },
        ]);
        await loadAllData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Satış tamamlanırken hata oluştu.");
    } finally {
      setPosSubmitting(false);
    }
  };

  // Manual Income / Expense Modal Handlers
  const openNewTxModal = (defaultType = "income", defaultCategory = null) => {
    setEditingTx(null);
    setTxForm({
      type: defaultType,
      amount: "",
      description: "",
      category: defaultCategory || (defaultType === "income" ? "Hizmet Satışı" : "Genel Gider"),
      payment_method: "Nakit",
      staff_id: "",
      customer_name: "",
    });
    setShowTxModal(true);
  };

  const openEditTxModal = (tx) => {
    setEditingTx(tx);
    setTxForm({
      type: tx.type || "income",
      amount: String(tx.amount || ""),
      description: tx.description || "",
      category: tx.category || "Genel",
      payment_method: tx.payment_method || "Nakit",
      staff_id: tx.staff_id || "",
      customer_name: tx.customer_name || "",
    });
    setShowTxModal(true);
  };

  const handleSaveTx = async (e) => {
    e.preventDefault();
    const numericAmount = Number(txForm.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      toast.error("Geçerli bir tutar girin.");
      return;
    }
    try {
      setTxSaving(true);
      const payload = {
        ...txForm,
        amount: numericAmount,
        staff_id: txForm.staff_id || null,
      };
      if (editingTx) {
        await api.put(`/business/finance/${editingTx._id}`, payload);
        toast.success("İşlem güncellendi.");
      } else {
        await api.post("/business/finance", payload);
        toast.success("İşlem eklendi.");
      }
      setShowTxModal(false);
      await loadAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "İşlem kaydedilemedi.");
    } finally {
      setTxSaving(false);
    }
  };

  const handleDeleteTx = async (tx) => {
    if (!window.confirm(`"${tx.description}" (${formatCurrency(tx.amount)}) işlemini silmek istediğinize emin misiniz?`)) {
      return;
    }
    try {
      await api.delete(`/business/finance/${tx._id}`);
      toast.success("İşlem silindi.");
      await loadAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "İşlem silinemedi.");
    }
  };

  // Cash Register Session Handlers
  const handleOpenCashSession = async (e) => {
    e.preventDefault();
    try {
      setSessionSubmitting(true);
      await api.post("/business/finance/cash-session/open", {
        opening_balance: Number(openingBalance) || 0,
        notes: openNotes,
      });
      toast.success("Günlük kasa açıldı!");
      setOpenNotes("");
      await loadAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Kasa açılamadı.");
    } finally {
      setSessionSubmitting(false);
    }
  };

  const handleCloseCashSession = async (e) => {
    e.preventDefault();
    const actual = Number(actualClosingCash);
    if (!Number.isFinite(actual) || actual < 0) {
      toast.error("Lütfen kasada sayılan nakit tutarını girin.");
      return;
    }
    try {
      setSessionSubmitting(true);
      await api.post("/business/finance/cash-session/close", {
        closing_balance_actual: actual,
        notes: closeNotes,
      });
      toast.success("Gün sonu Z-Raporu kaydedildi ve kasa kapatıldı!");
      setActualClosingCash("");
      setCloseNotes("");
      await loadAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Kasa kapatılamadı.");
    } finally {
      setSessionSubmitting(false);
    }
  };

  // PDF & Excel Exports
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Finans ve Kasa Raporu", 14, 18);
    doc.setFontSize(10);
    doc.text(`Rapor Tarihi: ${new Date().toLocaleDateString("tr-TR")}`, 14, 26);
    doc.text(
      `Aralik: ${dateRange.startDate || "Baslangic"} - ${dateRange.endDate || "Bugun"}`,
      14,
      32
    );
    doc.text(
      `Gelir: ${metrics.income.toLocaleString("tr-TR")} TL  |  Gider: ${metrics.expense.toLocaleString("tr-TR")} TL  |  Net: ${metrics.net.toLocaleString("tr-TR")} TL`,
      14,
      40
    );

    const rows = filteredTransactions.map((t) => [
      new Date(t.createdAt).toLocaleString("tr-TR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      t.receipt_no || "-",
      t.type === "income" ? "Gelir" : "Gider",
      t.category || "Genel",
      t.description || "",
      t.payment_method || "Nakit",
      `${t.type === "income" ? "+" : "-"}${Number(t.amount).toLocaleString("tr-TR")} TL`,
    ]);

    autoTable(doc, {
      startY: 48,
      head: [["Tarih", "Fis No", "Tur", "Kategori", "Aciklama", "Odeme", "Tutar"]],
      body: rows,
      theme: "striped",
      headStyles: { fillColor: [79, 70, 229], textColor: 255, fontSize: 9 },
      bodyStyles: { fontSize: 8.5 },
    });

    doc.save(`finans-raporu-${toDateInput(new Date())}.pdf`);
  };

  const exportExcel = () => {
    const data = filteredTransactions.map((t) => {
      const staffMember = staff.find((s) => s._id === t.staff_id);
      return {
        Tarih: new Date(t.createdAt).toLocaleString("tr-TR"),
        "Fiş No": t.receipt_no || "-",
        Tür: t.type === "income" ? "Gelir" : "Gider",
        Kategori: t.category || "Genel",
        Açıklama: t.description,
        Müşteri: t.customer_name || "-",
        "Ödeme Yöntemi": t.payment_method || "Nakit",
        Personel: staffMember?.name || "-",
        Tutar: t.type === "income" ? t.amount : -t.amount,
      };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Finans");
    XLSX.writeFile(wb, `finans-raporu-${toDateInput(new Date())}.xlsx`);
  };

  const downloadReceiptPDF = (tx) => {
    const doc = new jsPDF({ unit: "mm", format: [80, 140] });
    doc.setFontSize(12);
    doc.text("SATIS FISI", 40, 12, { align: "center" });
    doc.setFontSize(8);
    doc.text(`Fis No: ${tx.receipt_no || tx._id?.slice(-6)}`, 6, 20);
    doc.text(`Tarih: ${new Date(tx.createdAt).toLocaleString("tr-TR")}`, 6, 25);
    doc.text(`Odeme: ${tx.payment_method || "Nakit"}`, 6, 30);
    if (tx.customer_name) doc.text(`Musteri: ${tx.customer_name}`, 6, 35);

    let y = tx.customer_name ? 42 : 37;
    doc.line(6, y, 74, y);
    y += 5;

    if (tx.items && tx.items.length > 0) {
      tx.items.forEach((item) => {
        doc.text(`${item.name} x${item.quantity}`, 6, y);
        doc.text(`${Number(item.total).toLocaleString("tr-TR")} TL`, 74, y, { align: "right" });
        y += 5;
      });
    } else {
      doc.text(String(tx.description || "").slice(0, 32), 6, y);
      doc.text(`${Number(tx.amount).toLocaleString("tr-TR")} TL`, 74, y, { align: "right" });
      y += 5;
    }

    y += 2;
    doc.line(6, y, 74, y);
    y += 6;
    if (tx.discount > 0) {
      doc.text(`Indirim: -${Number(tx.discount).toLocaleString("tr-TR")} TL`, 74, y, { align: "right" });
      y += 5;
    }
    doc.setFontSize(10);
    doc.text(`TOPLAM: ${Number(tx.amount).toLocaleString("tr-TR")} TL`, 74, y, { align: "right" });

    doc.save(`${tx.receipt_no || "fis"}.pdf`);
  };

  // Filtered Catalog for POS
  const filteredServices = useMemo(() => {
    const q = catalogSearch.toLowerCase().trim();
    return services.filter((s) => !q || String(s.name || "").toLowerCase().includes(q));
  }, [services, catalogSearch]);

  const filteredProducts = useMemo(() => {
    const q = catalogSearch.toLowerCase().trim();
    return products.filter((p) => !q || String(p.name || "").toLowerCase().includes(q));
  }, [products, catalogSearch]);

  const expectedCashNow = cashSession?.liveStats?.expected_cash ?? 0;
  const closingDiffPreview =
    actualClosingCash !== "" && cashSession
      ? Number(actualClosingCash) - expectedCashNow
      : null;

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Finans &amp; Kasa Merkezi
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab("kasa")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                cashSession
                  ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                  : "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
              }`}
            >
              {cashSession ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Kasa Açık • Nakit: {formatCurrency(expectedCashNow)}</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Kasa Kapalı — Aç</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Hızlı satış (POS), gelir-gider defteri, günlük kasa takibi ve Z-raporu yönetimi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openNewTxModal("income")}
            className="btn-success text-xs sm:text-sm py-2 px-3.5 min-h-10 gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>Gelir Ekle</span>
          </button>
          <button
            type="button"
            onClick={() => openNewTxModal("expense")}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <Minus className="h-4 w-4" />
            <span>Gider Ekle</span>
          </button>
          <button
            type="button"
            onClick={exportPDF}
            className="btn-secondary text-xs sm:text-sm py-2 px-3 min-h-10 gap-1.5"
          >
            <Download className="h-4 w-4" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={exportExcel}
            className="btn-secondary text-xs sm:text-sm py-2 px-3 min-h-10 gap-1.5"
          >
            <Download className="h-4 w-4" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={loadAllData}
            aria-label="Yenile"
            className="btn-soft p-2.5 min-h-10"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: "pos", label: "Hızlı Kasa (POS)", icon: ShoppingCart },
          { id: "overview", label: "Finans Özeti & Grafikler", icon: BarChart3 },
          { id: "ledger", label: `İşlem Defteri (${filteredTransactions.length})`, icon: ListOrdered },
          { id: "kasa", label: "Günlük Kasa & Z-Raporu", icon: Wallet },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white dark:bg-[#16181F] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.06]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: HIZLI KASA (POS) ==================== */}
      {activeTab === "pos" && (
        <div className="space-y-4">
          {/* Today's Appointments -> 1-Click Pull to Register (Fresha / Clinyo style) */}
          {todayAppointments.length > 0 && (
            <div className="card py-3.5 px-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  <CalendarCheck2 className="h-4 w-4" />
                  Bugünün Randevularından Kasaya Al ({todayAppointments.length})
                </span>
                {posAppointmentId && (
                  <button
                    type="button"
                    onClick={() => setPosAppointmentId(null)}
                    className="text-[11px] font-semibold text-rose-500 hover:underline"
                  >
                    Randevu Bağlantısını Kaldır
                  </button>
                )}
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {todayAppointments.map((apt) => {
                  const custName =
                    apt.customer_id?.name ||
                    customers.find((c) => c._id === apt.customer_id)?.name ||
                    apt.customer_phone ||
                    "Müşteri";
                  const svcName =
                    apt.service_id?.name ||
                    services.find((s) => s._id === apt.service_id)?.name ||
                    "Hizmet";
                  const active = posAppointmentId === apt._id;
                  return (
                    <button
                      key={apt._id}
                      type="button"
                      onClick={() => handleLoadAppointmentToPos(apt)}
                      className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition-all ${
                        active
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                          : "border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] hover:border-indigo-400"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="tabular-nums">
                          {new Date(apt.starts_at).toLocaleTimeString("tr-TR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="truncate max-w-[130px]">{custName}</span>
                      </div>
                      <p className={`text-[11px] truncate max-w-[180px] ${active ? "text-indigo-100" : "text-slate-500"}`}>
                        {svcName}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Parked / Held Tickets Bar */}
          {parkedTickets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <PauseCircle className="h-4 w-4" /> Bekleyen Adisyonlar:
              </span>
              {parkedTickets.map((t) => (
                <div
                  key={t.id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300"
                >
                  <button
                    type="button"
                    onClick={() => handleResumeTicket(t)}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>{t.label} ({t.cart?.length || 0})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => saveParked(parkedTickets.filter((x) => x.id !== t.id))}
                    className="ml-1 opacity-60 hover:opacity-100"
                    title="Bekleyen adisyonu sil"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Service & Retail Product Catalog + Barcode Scanner */}
            <div className="lg:col-span-7 space-y-4">
              <div className="card space-y-4">
                {/* Barcode Scanner Bar */}
                <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Barcode className="h-4 w-4 text-indigo-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      placeholder="Barkod okutun veya SKU yazıp Enter'a basın..."
                      className="input pl-9 py-2 text-sm font-mono"
                    />
                  </div>
                  <button type="submit" className="btn-secondary py-2 px-3.5 min-h-10 text-xs">
                    Okut / Ekle
                  </button>
                </form>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCatalogTab("services")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                        catalogTab === "services"
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      <Scissors className="h-4 w-4" />
                      <span>Hizmetler ({services.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatalogTab("products")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                        catalogTab === "products"
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      <Package className="h-4 w-4" />
                      <span>
                        Perakende Ürünler (
                        {products.filter((p) => (p.product_type || "retail") === "retail").length})
                      </span>
                    </button>
                  </div>

                  <div className="relative flex-1 sm:max-w-[220px]">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Hizmet / ürün ara..."
                      className="input pl-9 py-2 text-sm"
                    />
                  </div>
                </div>

                {catalogTab === "services" ? (
                  filteredServices.length === 0 ? (
                    <p className="text-center py-8 text-sm text-slate-500">Hizmet bulunamadı.</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                      {filteredServices.map((svc) => (
                        <button
                          key={svc._id}
                          type="button"
                          onClick={() =>
                            addToCart({
                              item_type: "service",
                              item_id: svc._id,
                              name: svc.name,
                              unit_price: Number(svc.price) || 0,
                              vat_rate: 20,
                              vat_included: true,
                            })
                          }
                          className="ios-press rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] hover:border-indigo-500 p-3.5 text-left transition-all flex flex-col justify-between gap-2"
                        >
                          <span className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                            {svc.name}
                          </span>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs text-slate-500">{svc.duration || 30} dk</span>
                            <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                              {formatCurrency(svc.price)}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )
                ) : filteredProducts.filter((p) => (p.product_type || "retail") === "retail").length === 0 ? (
                  <p className="text-center py-8 text-sm text-slate-500">
                    Satışa açık perakende ürün bulunamadı. Stok Yönetimi sayfasından ürün ekleyip satış fiyatı tanımlayabilirsiniz.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {filteredProducts
                      .filter((p) => (p.product_type || "retail") === "retail")
                      .map((prod) => {
                        const rawSale = Number(prod.sale_price ?? prod.price) || 0;
                        const vatRate = prod.vat_rate ?? 20;
                        const vatInc = prod.vat_included !== false;
                        const displayPrice = vatInc ? rawSale : rawSale * (1 + vatRate / 100);
                        return (
                          <button
                            key={prod._id}
                            type="button"
                            disabled={(prod.stock || 0) <= 0}
                            onClick={() =>
                              addToCart({
                                item_type: "product",
                                item_id: prod._id,
                                name: prod.name,
                                unit_price: rawSale,
                                purchase_price: Number(prod.purchase_price) || 0,
                                vat_rate: vatRate,
                                vat_included: vatInc,
                              })
                            }
                            className="ios-press rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] hover:border-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed p-3.5 text-left transition-all flex flex-col justify-between gap-2"
                          >
                            <div>
                              <span className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                                {prod.name}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                %{vatRate} {vatInc ? "KDV Dahil" : "+KDV"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] text-slate-500">Stok: {prod.stock ?? 0}</span>
                              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                                {formatCurrency(displayPrice)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}

                {/* Custom Quick Item */}
                <form
                  onSubmit={handleAddCustomItem}
                  className="pt-3 border-t border-slate-200 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-12 gap-2.5"
                >
                  <input
                    type="text"
                    value={customItem.name}
                    onChange={(e) => setCustomItem((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Serbest kalem / ek işlem..."
                    className="input sm:col-span-5 py-2.5 text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={customItem.price}
                    onChange={(e) => setCustomItem((p) => ({ ...p, price: e.target.value }))}
                    placeholder="Tutar (₺)"
                    className="input sm:col-span-3 py-2.5 text-sm"
                  />
                  <select
                    value={customItem.vat_rate}
                    onChange={(e) => setCustomItem((p) => ({ ...p, vat_rate: Number(e.target.value) }))}
                    className="input sm:col-span-2 py-2.5 text-xs"
                  >
                    <option value={0}>%0 KDV</option>
                    <option value={1}>%1 KDV</option>
                    <option value={10}>%10 KDV</option>
                    <option value={20}>%20 KDV</option>
                  </select>
                  <button
                    type="submit"
                    className="btn-secondary sm:col-span-2 py-2.5 min-h-10 text-xs gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Ekle</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Right: POS Cart / Adisyon Checkout */}
            <div className="lg:col-span-5">
              <div className="card space-y-4 sticky top-20">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
                  <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    Adisyon
                  </h3>
                  <div className="flex items-center gap-2">
                    {cart.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={handleParkCurrentTicket}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300"
                        >
                          <PauseCircle className="h-3.5 w-3.5" />
                          <span>Beklet</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCart([]);
                            setPosAppointmentId(null);
                          }}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Temizle
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {cart.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    <ShoppingCart className="h-9 w-9 mx-auto mb-2 opacity-30" />
                    Yukarıdan bugünün randevusunu çekin veya soldan hizmet/ürün ekleyin.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                    {cart.map((item, idx) => {
                      const rate = Number(item.vat_rate ?? 20);
                      const inc = item.vat_included !== false;
                      const lineGross = (inc ? item.unit_price : item.unit_price * (1 + rate / 100)) * item.quantity;
                      return (
                        <div
                          key={`${item.item_id}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-[#1C1F29] px-3 py-2 border border-slate-200/70 dark:border-white/[0.06]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-500 tabular-nums">
                              {formatCurrency(item.unit_price)} × {item.quantity} (%{rate} KDV) ={" "}
                              <strong className="text-slate-800 dark:text-slate-200">
                                {formatCurrency(lineGross)}
                              </strong>
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateCartQty(idx, -1)}
                              className="h-7 w-7 rounded-lg bg-white dark:bg-[#252936] border border-slate-200 dark:border-white/[0.1] flex items-center justify-center"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(idx, 1)}
                              className="h-7 w-7 rounded-lg bg-white dark:bg-[#252936] border border-slate-200 dark:border-white/[0.1] flex items-center justify-center"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(idx)}
                              className="h-7 w-7 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15 flex items-center justify-center ml-0.5"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Customer, Staff, Discount (% / TL), Tip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-white/[0.08]">
                  <select
                    value={posCustomerId}
                    onChange={(e) => setPosCustomerId(e.target.value)}
                    className="input py-2 text-xs"
                  >
                    <option value="">Müşteri (Veresiye için zorunlu)</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} {c.phone ? `(${c.phone})` : ""}
                      </option>
                    ))}
                  </select>
                  <select
                    value={posStaffId}
                    onChange={(e) => setPosStaffId(e.target.value)}
                    className="input py-2 text-xs"
                  >
                    <option value="">Personel (Opsiyonel)</option>
                    {staff
                      .filter((s) => s.is_active !== false)
                      .map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                  </select>

                  <div className="flex gap-1">
                    <input
                      type="number"
                      min="0"
                      value={posDiscount}
                      onChange={(e) => setPosDiscount(e.target.value)}
                      placeholder={discountMode === "percent" ? "İndirim (%)" : "İndirim (₺)"}
                      className="input py-2 text-xs flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => setDiscountMode((m) => (m === "amount" ? "percent" : "amount"))}
                      className="rounded-xl border border-slate-200 dark:border-white/[0.12] bg-slate-100 dark:bg-[#1C1F29] px-2.5 text-xs font-bold"
                      title="İndirim türünü değiştir (₺ / %)"
                    >
                      {discountMode === "percent" ? <Percent className="h-3.5 w-3.5" /> : "₺"}
                    </button>
                  </div>

                  <input
                    type="number"
                    min="0"
                    value={posTip}
                    onChange={(e) => setPosTip(e.target.value)}
                    placeholder="Bahşiş / Ekstra (₺)"
                    className="input py-2 text-xs"
                  />
                </div>

                {/* Single vs Split Payment Mode */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Ödeme Yöntemi
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSplitMode((v) => !v);
                        if (!splitMode && cartTotal > 0) {
                          setSplitPayments([
                            { method: "Nakit", amount: String(Math.floor(cartTotal / 2)) },
                            { method: "Kredi Kartı", amount: String(cartTotal - Math.floor(cartTotal / 2)) },
                          ]);
                        }
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        splitMode
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <Split className="h-3.5 w-3.5" />
                      <span>{splitMode ? "Parçalı Ödeme Aktif" : "Parçalı Ödeme"}</span>
                    </button>
                  </div>

                  {!splitMode ? (
                    <div className="grid grid-cols-4 gap-1.5">
                      {[...PAYMENT_METHODS, { id: "Veresiye", label: "Veresiye", icon: Wallet }].map((pm) => {
                        const Icon = pm.icon;
                        const active = posMethod === pm.id;
                        return (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setPosMethod(pm.id)}
                            className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 px-1 text-[11px] font-semibold transition-all ${
                              active
                                ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                                : "border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            <span>{pm.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2 rounded-xl bg-slate-50 dark:bg-[#1C1F29] p-3 border border-slate-200/80 dark:border-white/[0.08]">
                      {splitPayments.map((sp, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <select
                            value={sp.method}
                            onChange={(e) =>
                              setSplitPayments((prev) =>
                                prev.map((row, idx) => (idx === i ? { ...row, method: e.target.value } : row))
                              )
                            }
                            className="input py-1.5 text-xs flex-1"
                          >
                            <option value="Nakit">Nakit</option>
                            <option value="Kredi Kartı">Kredi Kartı</option>
                            <option value="IBAN/EFT">IBAN / EFT</option>
                            <option value="Veresiye">Veresiye (Cari)</option>
                          </select>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={sp.amount}
                            onChange={(e) =>
                              setSplitPayments((prev) =>
                                prev.map((row, idx) => (idx === i ? { ...row, amount: e.target.value } : row))
                              )
                            }
                            placeholder="₺"
                            className="input py-1.5 text-xs w-24 text-right font-bold tabular-nums"
                          />
                          {splitPayments.length > 2 && (
                            <button
                              type="button"
                              onClick={() => setSplitPayments((prev) => prev.filter((_, idx) => idx !== i))}
                              className="text-rose-500 p-1"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      <div className="flex items-center justify-between pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setSplitPayments((prev) => [...prev, { method: "IBAN/EFT", amount: String(Math.max(0, splitRemaining)) }])
                          }
                          className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                        >
                          + Ödeme Satırı Ekle
                        </button>
                        <span
                          className={`font-bold tabular-nums ${
                            Math.abs(splitRemaining) <= 0.5 ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {Math.abs(splitRemaining) <= 0.5
                            ? "Tutar Eşit ✓"
                            : `Kalan: ${formatCurrency(splitRemaining)}`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Cash Change Calculator */}
                {!splitMode && posMethod === "Nakit" && cartTotal > 0 && (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#1C1F29] border border-slate-200/80 dark:border-white/[0.08] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Alınan Nakit (₺)
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        placeholder={String(cartTotal)}
                        className="input w-28 py-1.5 px-2.5 text-right text-sm font-bold tabular-nums"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[cartTotal, 100, 200, 500, 1000].map((val, i) => (
                        <button
                          key={`${val}-${i}`}
                          type="button"
                          onClick={() => setCashReceived(String(val))}
                          className="rounded-lg bg-white dark:bg-[#252936] border border-slate-200 dark:border-white/[0.1] px-2.5 py-1 text-[11px] font-semibold hover:border-indigo-500"
                        >
                          {i === 0 ? "Tam" : `₺${val}`}
                        </button>
                      ))}
                    </div>
                    {Number(cashReceived) >= cartTotal && (
                      <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-white/[0.08] text-xs">
                        <span className="font-medium text-slate-600 dark:text-slate-300">Para Üstü:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm tabular-nums">
                          {formatCurrency(changeDue)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* VAT & Totals Breakdown */}
                <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/25 p-4 space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>KDV Hariç Matrah</span>
                    <span className="tabular-nums">{formatCurrency(cartBreakdown.exVat)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>Toplam KDV</span>
                    <span className="tabular-nums">{formatCurrency(cartBreakdown.vatTotal)}</span>
                  </div>
                  {cartDiscountNum > 0 && (
                    <div className="flex justify-between text-xs text-rose-600 dark:text-rose-400">
                      <span>İndirim</span>
                      <span className="tabular-nums">-{formatCurrency(cartDiscountNum)}</span>
                    </div>
                  )}
                  {cartBreakdown.tipAmount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                      <span>Bahşiş / Ekstra</span>
                      <span className="tabular-nums">+{formatCurrency(cartBreakdown.tipAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-extrabold text-slate-900 dark:text-white pt-1.5 mt-1 border-t border-indigo-200/70 dark:border-indigo-500/20">
                    <span>Ödenecek Tutar</span>
                    <span className="tabular-nums">{formatCurrency(cartTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cart.length === 0 || posSubmitting}
                  onClick={handlePosCheckout}
                  className="btn-primary w-full py-3.5 text-base gap-2 shadow-md"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>
                    {posSubmitting
                      ? "İşleniyor..."
                      : posAppointmentId
                        ? "Randevuyu Kapat & Tahsil Et"
                        : "Satışı Tamamla & Fiş Kes"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: FİNANS ÖZETİ & GRAFİKLER ==================== */}
      {activeTab === "overview" && (
        <div className="space-y-5">
          {/* Date Filter Bar */}
          <div className="card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "today", label: "Bugün" },
                { id: "week", label: "Son 7 Gün" },
                { id: "month", label: "Bu Ay" },
                { id: "year", label: "Bu Yıl" },
                { id: "all", label: "Tümü" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyDatePreset(p.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    datePreset === p.id
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => {
                  setDatePreset("custom");
                  setDateRange((p) => ({ ...p, startDate: e.target.value }));
                }}
                className="input w-auto py-1.5 text-xs"
              />
              <span className="text-xs text-slate-400">—</span>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => {
                  setDatePreset("custom");
                  setDateRange((p) => ({ ...p, endDate: e.target.value }));
                }}
                className="input w-auto py-1.5 text-xs"
              />
            </div>
          </div>

          {/* 4 Main KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card border-emerald-200/80 dark:border-emerald-500/25">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span>Toplam Gelir</span>
                <TrendingUp className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(metrics.income)}
              </p>
            </div>

            <div className="card border-rose-200/80 dark:border-rose-500/25">
              <div className="flex items-center justify-between text-xs font-semibold text-rose-600 dark:text-rose-400">
                <span>Toplam Gider</span>
                <TrendingDown className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(metrics.expense)}
              </p>
            </div>

            <div className="card border-indigo-200/80 dark:border-indigo-500/25">
              <div className="flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>Net Bakiye / Kâr</span>
                <Wallet className="h-4 w-4" />
              </div>
              <p
                className={`mt-2 text-2xl font-extrabold tabular-nums ${
                  metrics.net >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {formatCurrency(metrics.net)}
              </p>
            </div>

            <div className="card">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Kâr Marjı &amp; İşlem</span>
                <BarChart3 className="h-4 w-4 text-sky-500" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                %{metrics.margin}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{filteredTransactions.length} kayıt</p>
            </div>
          </div>

          {/* Payment Method Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PAYMENT_METHODS.map((pm) => {
              const Icon = pm.icon;
              const stats = metrics.byMethod[pm.id] || { in: 0, out: 0 };
              return (
                <div key={pm.id} className="card flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{pm.label}</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatCurrency(stats.in - stats.out)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-[11px] tabular-nums">
                    <p className="text-emerald-600 dark:text-emerald-400">+{formatCurrency(stats.in)}</p>
                    <p className="text-rose-500 dark:text-rose-400">-{formatCurrency(stats.out)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="card lg:col-span-7">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">
                Günlük Gelir vs Gider Trendi
              </h3>
              {metrics.chartData.length === 0 ? (
                <p className="text-sm text-slate-500 py-14 text-center">
                  Seçili tarih aralığında grafik verisi yok.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.chartData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip
                        formatter={(value) => formatCurrency(value)}
                        contentStyle={{
                          borderRadius: "12px",
                          border: "none",
                          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
                        }}
                      />
                      <Bar dataKey="gelir" name="Gelir" fill="#10b981" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="gider" name="Gider" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="card lg:col-span-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">
                Kategori Dağılımı
              </h3>
              {metrics.categoriesList.length === 0 ? (
                <p className="text-sm text-slate-500 py-14 text-center">Veri bulunamadı.</p>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {metrics.categoriesList.map((cat, i) => {
                    const base = cat.type === "income" ? metrics.income : metrics.expense;
                    const pct = base > 0 ? Math.round((cat.total / base) * 100) : 0;
                    return (
                      <div key={`${cat.name}-${i}`} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {cat.name}{" "}
                            <span className="text-[10px] opacity-60">
                              ({cat.type === "income" ? "Gelir" : "Gider"})
                            </span>
                          </span>
                          <span className="font-bold tabular-nums">
                            {formatCurrency(cat.total)} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              cat.type === "income" ? "bg-emerald-500" : "bg-rose-500"
                            }`}
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: İŞLEM DEFTERİ ==================== */}
      {activeTab === "ledger" && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Açıklama, müşteri, fiş no ara..."
                className="input pl-9 py-2 text-sm"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input py-2 text-sm"
            >
              <option value="all">Tüm Türler</option>
              <option value="income">Sadece Gelirler</option>
              <option value="expense">Sadece Giderler</option>
            </select>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="input py-2 text-sm"
            >
              <option value="all">Tüm Ödeme Yöntemleri</option>
              <option value="Nakit">Nakit</option>
              <option value="Kredi Kartı">Kredi Kartı</option>
              <option value="IBAN/EFT">IBAN/EFT</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input py-2 text-sm"
            >
              <option value="all">Tüm Kategoriler</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Table */}
          <div className="card p-0 overflow-hidden">
            {filteredTransactions.length === 0 ? (
              <p className="text-slate-500 text-center py-12 text-sm">
                Seçili filtrelere uygun işlem bulunamadı.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-[#1C1F29] border-b border-slate-200 dark:border-white/[0.08]">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Tarih / Fiş</th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Tür &amp; Kategori</th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Açıklama</th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-500">Ödeme</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">Tutar</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {filteredTransactions.map((t) => {
                      const staffMember = staff.find((s) => s._id === t.staff_id);
                      return (
                        <tr key={t._id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                          <td className="px-4 py-3 text-xs whitespace-nowrap">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              {new Date(t.createdAt).toLocaleDateString("tr-TR")}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {new Date(t.createdAt).toLocaleTimeString("tr-TR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                              {t.receipt_no ? ` • ${t.receipt_no}` : ""}
                            </p>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                t.type === "income"
                                  ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                                  : "bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300"
                              }`}
                            >
                              {t.type === "income" ? "Gelir" : "Gider"}
                            </span>
                            <p className="text-[11px] text-slate-500 mt-0.5">{t.category || "Genel"}</p>
                          </td>
                          <td className="px-4 py-3 text-sm max-w-[260px]">
                            <p className="font-medium text-slate-900 dark:text-white truncate">
                              {t.description}
                            </p>
                            {(t.customer_name || staffMember) && (
                              <p className="text-xs text-slate-500 truncate">
                                {t.customer_name ? `Müşteri: ${t.customer_name}` : ""}
                                {t.customer_name && staffMember ? " • " : ""}
                                {staffMember ? `Personel: ${staffMember.name}` : ""}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {t.payment_method || "Nakit"}
                          </td>
                          <td
                            className={`px-4 py-3 text-right font-bold tabular-nums whitespace-nowrap ${
                              t.type === "income"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {t.type === "income" ? "+" : "-"}
                            {formatCurrency(t.amount)}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setActiveReceipt(t)}
                                title="Fiş Görüntüle"
                                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-500"
                              >
                                <Receipt className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditTxModal(t)}
                                title="Düzenle"
                                className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTx(t)}
                                title="Sil"
                                className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/15 text-rose-600 dark:text-rose-400"
                              >
                                <Trash2 className="h-4 w-4" />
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
        </div>
      )}

      {/* ==================== TAB 4: GÜNLÜK KASA & Z-RAPORU ==================== */}
      {activeTab === "kasa" && (
        <div className="space-y-5">
          {!cashSession ? (
            <div className="card max-w-xl mx-auto space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Lock className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Günlük Kasa Vardiyası Kapalı
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Kasa takibi ve gün sonu Z-Raporu için açılış nakit tutarını girerek kasayı açın.
                  </p>
                </div>
              </div>

              <form onSubmit={handleOpenCashSession} className="space-y-4 pt-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    Açılış Nakit Bakiyesi (₺)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    required
                    className="input text-lg font-bold tabular-nums"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                    Vardiya Notu (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={openNotes}
                    onChange={(e) => setOpenNotes(e.target.value)}
                    className="input"
                    placeholder="Örn: Sabah vardiyası açılışı"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sessionSubmitting}
                  className="btn-success w-full gap-2 py-3.5 text-base"
                >
                  <Unlock className="h-5 w-5" />
                  <span>{sessionSubmitting ? "Açılıyor..." : "Günlük Kasayı Aç"}</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Live Cash Drawer */}
              <div className="card lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <Unlock className="h-3.5 w-3.5" /> AKTİF KASA VARDİYASI
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Açılış: {new Date(cashSession.opened_at).toLocaleString("tr-TR")} •{" "}
                      {cashSession.opened_by}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openNewTxModal("income", "Kasa Girişi")}
                      className="btn-soft text-xs py-1.5 px-3 min-h-9 text-emerald-600 dark:text-emerald-400"
                    >
                      + Nakit Giriş
                    </button>
                    <button
                      type="button"
                      onClick={() => openNewTxModal("expense", "Kasa Çıkışı")}
                      className="btn-soft text-xs py-1.5 px-3 min-h-9 text-rose-600 dark:text-rose-400"
                    >
                      - Nakit Çıkış
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 dark:bg-[#1C1F29] p-3.5">
                    <p className="text-xs text-slate-500">Açılış Nakit</p>
                    <p className="text-lg font-bold tabular-nums mt-1">
                      {formatCurrency(cashSession.opening_balance)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 p-3.5">
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">Nakit Giriş</p>
                    <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-1">
                      +{formatCurrency(cashSession.liveStats?.total_cash_in)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 p-3.5">
                    <p className="text-xs text-rose-700 dark:text-rose-300">Nakit Çıkış</p>
                    <p className="text-lg font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-1">
                      -{formatCurrency(cashSession.liveStats?.total_cash_out)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-indigo-50/80 dark:bg-indigo-500/15 p-3.5 border border-indigo-200 dark:border-indigo-500/30">
                    <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      Beklenen Nakit
                    </p>
                    <p className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums mt-1">
                      {formatCurrency(expectedCashNow)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#1C1F29] p-3.5">
                    <p className="text-xs text-slate-500">Kredi Kartı</p>
                    <p className="text-lg font-bold tabular-nums mt-1">
                      {formatCurrency(cashSession.liveStats?.total_card_in)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#1C1F29] p-3.5">
                    <p className="text-xs text-slate-500">IBAN / EFT</p>
                    <p className="text-lg font-bold tabular-nums mt-1">
                      {formatCurrency(cashSession.liveStats?.total_transfer_in)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Close Shift / Z-Report Form */}
              <div className="card lg:col-span-5 space-y-4">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Lock className="h-5 w-5 text-rose-500" />
                  Gün Sonu Kapat (Z-Raporu)
                </h3>
                <form onSubmit={handleCloseCashSession} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Kasada Sayılan Gerçek Nakit (₺) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={actualClosingCash}
                      onChange={(e) => setActualClosingCash(e.target.value)}
                      required
                      placeholder={String(expectedCashNow)}
                      className="input text-lg font-bold tabular-nums"
                    />
                  </div>

                  {closingDiffPreview !== null && (
                    <div
                      className={`rounded-xl p-3 text-xs font-semibold flex items-center justify-between ${
                        closingDiffPreview === 0
                          ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : closingDiffPreview > 0
                            ? "bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300"
                            : "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      <span>Kasa Farkı:</span>
                      <span className="text-sm font-bold tabular-nums">
                        {closingDiffPreview === 0
                          ? "Tam Eşleşti (₺0)"
                          : `${closingDiffPreview > 0 ? "+" : ""}${formatCurrency(closingDiffPreview)}`}
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Kapanış Notu (Opsiyonel)
                    </label>
                    <input
                      type="text"
                      value={closeNotes}
                      onChange={(e) => setCloseNotes(e.target.value)}
                      placeholder="Gün sonu açıklaması..."
                      className="input text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sessionSubmitting}
                    className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition-colors disabled:opacity-50"
                  >
                    {sessionSubmitting ? "Kapatılıyor..." : "Kasayı Kapat & Z-Raporu Kaydet"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Z-Report History */}
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.08]">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Geçmiş Z-Raporları ({sessionHistory.length})
              </h3>
            </div>
            {sessionHistory.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-10">
                Henüz kapatılmış kasa vardiyası / Z-raporu yok.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 dark:bg-[#1C1F29]">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-slate-500">Kapanış Tarihi</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Açılış</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Beklenen Nakit</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Sayılan Nakit</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Fark</th>
                      <th className="px-4 py-3 font-semibold text-slate-500">Kart / IBAN</th>
                      <th className="px-4 py-3 text-right font-semibold text-slate-500">Toplam Gelir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {sessionHistory.map((s) => (
                      <tr key={s._id}>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-semibold">
                            {new Date(s.closed_at || s.updatedAt).toLocaleDateString("tr-TR")}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {new Date(s.closed_at || s.updatedAt).toLocaleTimeString("tr-TR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">{formatCurrency(s.opening_balance)}</td>
                        <td className="px-4 py-3 tabular-nums">
                          {formatCurrency(s.closing_balance_expected)}
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums">
                          {formatCurrency(s.closing_balance_actual)}
                        </td>
                        <td
                          className={`px-4 py-3 font-bold tabular-nums ${
                            s.difference === 0
                              ? "text-emerald-600"
                              : s.difference > 0
                                ? "text-sky-600"
                                : "text-rose-600"
                          }`}
                        >
                          {s.difference > 0 ? "+" : ""}
                          {formatCurrency(s.difference)}
                        </td>
                        <td className="px-4 py-3 text-xs tabular-nums">
                          Kart: {formatCurrency(s.total_card_in)} / IBAN:{" "}
                          {formatCurrency(s.total_transfer_in)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-emerald-600 tabular-nums">
                          {formatCurrency(s.total_income)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== ADD / EDIT TRANSACTION MODAL ==================== */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl max-w-lg w-full p-6 animate-ios-zoom">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.08] mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingTx ? "İşlemi Düzenle" : "Yeni Finansal İşlem"}
              </h3>
              <button
                type="button"
                onClick={() => setShowTxModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTx} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "income", label: "Gelir", color: "bg-emerald-600 text-white" },
                  { id: "expense", label: "Gider", color: "bg-rose-600 text-white" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setTxForm((p) => ({
                        ...p,
                        type: opt.id,
                        category: opt.id === "income" ? "Hizmet Satışı" : "Genel Gider",
                      }))
                    }
                    className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                      txForm.type === opt.id
                        ? opt.color
                        : "bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Tutar (₺) *</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    value={txForm.amount}
                    onChange={(e) => setTxForm((p) => ({ ...p, amount: e.target.value }))}
                    className="input font-bold"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Kategori</label>
                  <select
                    value={txForm.category}
                    onChange={(e) => setTxForm((p) => ({ ...p, category: e.target.value }))}
                    className="input"
                  >
                    {(txForm.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Açıklama *</label>
                <input
                  type="text"
                  required
                  value={txForm.description}
                  onChange={(e) => setTxForm((p) => ({ ...p, description: e.target.value }))}
                  className="input"
                  placeholder="İşlem açıklaması..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Ödeme Yöntemi</label>
                  <select
                    value={txForm.payment_method}
                    onChange={(e) => setTxForm((p) => ({ ...p, payment_method: e.target.value }))}
                    className="input"
                  >
                    <option value="Nakit">Nakit</option>
                    <option value="Kredi Kartı">Kredi Kartı</option>
                    <option value="IBAN/EFT">IBAN/EFT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Personel (Opsiyonel)</label>
                  <select
                    value={txForm.staff_id}
                    onChange={(e) => setTxForm((p) => ({ ...p, staff_id: e.target.value }))}
                    className="input"
                  >
                    <option value="">Seçiniz</option>
                    {staff
                      .filter((s) => s.is_active !== false)
                      .map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTxModal(false)}
                  className="btn-soft"
                >
                  İptal
                </button>
                <button type="submit" disabled={txSaving} className="btn-primary">
                  {txSaving ? "Kaydediliyor..." : editingTx ? "Güncelle" : "Kaydet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== RECEIPT / FİŞ MODAL ==================== */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl max-w-sm w-full p-6 animate-ios-zoom space-y-4">
            <div className="text-center border-b border-dashed border-slate-300 dark:border-white/20 pb-4">
              <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                <Receipt className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Satış / İşlem Fişi</h3>
              <p className="text-xs text-slate-500">
                {activeReceipt.receipt_no || activeReceipt._id?.slice(-8)} •{" "}
                {new Date(activeReceipt.createdAt).toLocaleString("tr-TR")}
              </p>
            </div>

            <div className="space-y-2 text-sm">
              {activeReceipt.items && activeReceipt.items.length > 0 ? (
                activeReceipt.items.map((it, i) => (
                  <div key={i} className="flex justify-between gap-2">
                    <span className="text-slate-700 dark:text-slate-300">
                      {it.name} ×{it.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">{formatCurrency(it.total)}</span>
                  </div>
                ))
              ) : (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-700 dark:text-slate-300">{activeReceipt.description}</span>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(activeReceipt.amount)}
                  </span>
                </div>
              )}

              {activeReceipt.vat_total > 0 && (
                <div className="flex justify-between text-xs text-slate-500 pt-1">
                  <span>KDV Hariç / KDV</span>
                  <span className="tabular-nums">
                    {formatCurrency(activeReceipt.subtotal_ex_vat)} + {formatCurrency(activeReceipt.vat_total)}
                  </span>
                </div>
              )}

              {activeReceipt.discount > 0 && (
                <div className="flex justify-between text-xs text-rose-500 pt-1">
                  <span>İndirim</span>
                  <span className="tabular-nums">-{formatCurrency(activeReceipt.discount)}</span>
                </div>
              )}

              {activeReceipt.tip_amount > 0 && (
                <div className="flex justify-between text-xs text-emerald-500 pt-1">
                  <span>Bahşiş</span>
                  <span className="tabular-nums">+{formatCurrency(activeReceipt.tip_amount)}</span>
                </div>
              )}

              <div className="flex justify-between font-extrabold text-base pt-3 border-t border-dashed border-slate-300 dark:border-white/20">
                <span>Toplam</span>
                <span className="tabular-nums">{formatCurrency(activeReceipt.amount)}</span>
              </div>

              {Array.isArray(activeReceipt.payments) && activeReceipt.payments.length > 1 ? (
                <div className="rounded-xl bg-slate-50 dark:bg-[#1C1F29] p-2.5 text-xs space-y-1">
                  <p className="font-semibold text-slate-500">Parçalı Ödeme:</p>
                  {activeReceipt.payments.map((p, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{p.method}</span>
                      <span className="font-bold tabular-nums">{formatCurrency(p.amount)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-500 pt-1 flex justify-between">
                  <span>Ödeme: {activeReceipt.payment_method || "Nakit"}</span>
                  {activeReceipt.customer_name && <span>Müşteri: {activeReceipt.customer_name}</span>}
                </div>
              )}

              {activeReceipt.cost_total > 0 && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 px-3 py-2 text-xs flex justify-between text-emerald-700 dark:text-emerald-300 font-semibold">
                  <span>Tahmini Net Kâr (İç Bilgi)</span>
                  <span className="tabular-nums">{formatCurrency(activeReceipt.profit_total)}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => downloadReceiptPDF(activeReceipt)}
                className="btn-primary flex-1 gap-1.5 text-xs py-2.5"
              >
                <Printer className="h-4 w-4" />
                <span>Fiş PDF</span>
              </button>
              <a
                href={`https://wa.me/${(activeReceipt.customer_phone || "").replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Satış Fişi (${activeReceipt.receipt_no || ""})\nTarih: ${new Date(activeReceipt.createdAt).toLocaleString("tr-TR")}\n${(activeReceipt.items || []).map((i) => `• ${i.name} x${i.quantity}: ${i.total} TL`).join("\n") || activeReceipt.description}\nToplam: ${activeReceipt.amount} TL (${activeReceipt.payment_method})\nTeşekkür ederiz!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-success flex-1 gap-1.5 text-xs py-2.5"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="btn-soft w-full text-xs py-2"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
