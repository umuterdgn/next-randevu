import { useEffect, useState } from "react";
import {
  UtensilsCrossed,
  Plus,
  Edit3,
  Trash2,
  Users,
  MapPin,
  Save,
  X,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/client";

const ZONE_OPTIONS = [
  "Deniz Manzaralı",
  "Teras / Bahçe",
  "Normal / İç Mekan",
  "Pencere Kenarı",
  "VIP Loca",
  "Havuz Başı",
  "Balkon / Veranda",
  "Sessiz Alan",
];

const FEATURE_TAGS = [
  "Deniz Manzarası",
  "Pencere Kenarı",
  "Açık Hava",
  "Sigara İçilebilir",
  "Klima",
  "Prizli",
  "Çocuk Sandalyesi",
  "Özel / VIP",
  "Romantik",
];

const EMPTY_TABLE = {
  name: "",
  capacity: 4,
  zone: "Deniz Manzaralı",
  features: [],
  is_active: true,
};

export default function TablesManager() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_TABLE);
  const [saving, setSaving] = useState(false);

  const loadTables = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/business/tables");
      setTables(Array.isArray(data?.data) ? data.data : []);
    } catch {
      toast.error("Masa/alan listesi yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_TABLE);
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      name: t.name || "",
      capacity: t.capacity || 2,
      zone: t.zone || "Normal / İç Mekan",
      features: Array.isArray(t.features) ? t.features : [],
      is_active: t.is_active !== false,
    });
    setShowModal(true);
  };

  const toggleFeature = (tag) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.includes(tag)
        ? prev.features.filter((f) => f !== tag)
        : [...prev.features, tag],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editing) {
        const { data } = await api.put(`/business/tables/${editing._id}`, form);
        setTables(data?.data || []);
        toast.success("Masa güncellendi!");
      } else {
        const { data } = await api.post("/business/tables", form);
        setTables(data?.data || []);
        toast.success("Masa eklendi!");
      }
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t) => {
    if (!window.confirm(`"${t.name}" masasını silmek istediğinize emin misiniz?`)) return;
    try {
      const { data } = await api.delete(`/business/tables/${t._id}`);
      setTables(data?.data || []);
      toast.success("Masa silindi.");
    } catch {
      toast.error("Silinemedi.");
    }
  };

  const totalCapacity = tables
    .filter((t) => t.is_active !== false)
    .reduce((sum, t) => sum + (Number(t.capacity) || 0), 0);

  return (
    <div className="space-y-5">
      <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <UtensilsCrossed className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            Masa &amp; Alan Yönetimi (Rezervasyon)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Masalarınızın kapasitesini, konumunu (Deniz Manzaralı, Teras, İç Mekan, VIP) ve özelliklerini tanımlayın; müşteriler rezervasyon yaparken doğrudan masa seçebilsin.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          <span>Yeni Masa / Alan Ekle</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-xs text-slate-500">Toplam Masa / Alan</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{tables.length}</p>
        </div>
        <div className="card">
          <p className="text-xs text-slate-500">Toplam Kişi Kapasitesi</p>
          <p className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {totalCapacity} Kişi
          </p>
        </div>
        <div className="card col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500">Farklı Konum / Bölge</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            {new Set(tables.map((t) => t.zone)).size}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card py-12 text-center text-sm text-slate-500">Yükleniyor...</div>
      ) : tables.length === 0 ? (
        <div className="card py-12 text-center space-y-3">
          <UtensilsCrossed className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Henüz masa veya alan tanımlamadınız.
          </p>
          <button type="button" onClick={openAdd} className="btn-primary text-sm">
            İlk Masayı Ekle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((t) => (
            <div
              key={t._id}
              className="card flex flex-col justify-between gap-4 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">{t.name}</h3>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {t.zone}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <Users className="h-3.5 w-3.5" />
                    {t.capacity} Kişilik
                  </span>
                </div>

                {Array.isArray(t.features) && t.features.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {t.features.map((f) => (
                      <span
                        key={f}
                        className="rounded-lg bg-slate-100 dark:bg-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/[0.08]">
                <span
                  className={`text-xs font-semibold ${
                    t.is_active !== false ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  {t.is_active !== false ? "● Rezervasyona Açık" : "○ Pasif"}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/15"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 animate-ios-zoom">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.08] mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                {editing ? "Masayı Düzenle" : "Yeni Masa / Alan Ekle"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Masa / Alan Adı *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="input"
                    placeholder="Örn: Masa 4, Teras Loca 1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Kapasite (Kaç Kişilik) *</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={form.capacity}
                    onChange={(e) => setForm((p) => ({ ...p, capacity: Number(e.target.value) }))}
                    className="input font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Konum / Bölge</label>
                <select
                  value={form.zone}
                  onChange={(e) => setForm((p) => ({ ...p, zone: e.target.value }))}
                  className="input"
                >
                  {ZONE_OPTIONS.map((z) => (
                    <option key={z} value={z}>{z}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">Özellik Etiketleri</label>
                <div className="flex flex-wrap gap-1.5">
                  {FEATURE_TAGS.map((tag) => {
                    const selected = form.features.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleFeature(tag)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-all ${
                          selected
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1]"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                  className="h-4 w-4 rounded accent-indigo-600"
                />
                <span>Online rezervasyona açık</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-soft">
                  İptal
                </button>
                <button type="submit" disabled={saving} className="btn-primary gap-1.5">
                  <Save className="h-4 w-4" />
                  <span>{saving ? "Kaydediliyor..." : "Kaydet"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
