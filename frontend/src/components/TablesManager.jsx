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
  Map as MapIcon,
  List,
  RotateCw,
  Wand2,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/client";
import FloorPlanCanvas, {
  ELEMENT_CATALOG,
  FLOOR_THEMES,
} from "./FloorPlanCanvas";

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
  shape: "rect",
  features: [],
  is_active: true,
};

const CAPACITY_PRESETS = [2, 4, 6, 8, 10, 12];
const SHAPE_OPTIONS = [
  { id: "round", label: "Yuvarlak" },
  { id: "rect", label: "Dikdörtgen" },
  { id: "booth", label: "Loca" },
  { id: "vip", label: "VIP" },
];

export default function TablesManager() {
  const [tables, setTables] = useState([]);
  const [floorPlan, setFloorPlan] = useState({ theme: "wood", elements: [] });
  const [viewTab, setViewTab] = useState("floorplan"); // "floorplan" | "list"
  const [selectedItem, setSelectedItem] = useState(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [hasUnsavedPlan, setHasUnsavedPlan] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingCoords, setPendingCoords] = useState(null);
  const [form, setForm] = useState(EMPTY_TABLE);
  const [saving, setSaving] = useState(false);

  const loadTables = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/business/tables");
      const list = Array.isArray(data?.data) ? data.data : [];
      setTables(
        list.map((t, i) => ({
          ...t,
          x: t.x ?? 18 + (i % 4) * 21,
          y: t.y ?? 28 + Math.floor(i / 4) * 24,
          shape: t.shape || (t.capacity >= 6 ? "vip" : t.capacity >= 4 ? "rect" : "round"),
          rotation: t.rotation || 0,
        }))
      );
      if (data?.floor_plan) {
        setFloorPlan({
          theme: data.floor_plan.theme || "wood",
          elements: Array.isArray(data.floor_plan.elements) ? data.floor_plan.elements : [],
        });
      }
    } catch {
      toast.error("Masa/alan listesi yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddElement = (item) => {
    const newEl = {
      id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      type: item.type,
      label: item.label,
      x: item.type === "sea" ? 50 : 50,
      y: item.type === "sea" ? 8 : 50,
      width: item.defaultW,
      height: item.defaultH,
      rotation: 0,
    };
    setFloorPlan((prev) => ({ ...prev, elements: [...prev.elements, newEl] }));
    setSelectedItem({ kind: "element", id: newEl.id });
    setHasUnsavedPlan(true);
  };

  const handleApplyCoastalPreset = () => {
    setFloorPlan({
      theme: "wood",
      elements: [
        { id: "preset_sea", type: "sea", label: "Deniz Manzarası", x: 50, y: 8, width: 94, height: 12, rotation: 0 },
        { id: "preset_win", type: "window", label: "Panoramik Cam", x: 50, y: 17, width: 88, height: 4, rotation: 0 },
        { id: "preset_bar", type: "bar", label: "Bar & Kasa", x: 84, y: 78, width: 24, height: 12, rotation: 0 },
        { id: "preset_door", type: "door", label: "Giriş", x: 16, y: 92, width: 16, height: 7, rotation: 0 },
        { id: "preset_p1", type: "plant", label: "Bitki", x: 8, y: 24, width: 8, height: 10, rotation: 0 },
        { id: "preset_p2", type: "plant", label: "Bitki", x: 92, y: 24, width: 8, height: 10, rotation: 0 },
      ],
    });
    setHasUnsavedPlan(true);
    toast.success("Sahil Restoranı şablonu uygulandı! Kaydetmeyi unutmayın.");
  };

  const handleMoveTable = (id, x, y) => {
    setTables((prev) => prev.map((t) => (String(t._id) === String(id) ? { ...t, x, y } : t)));
    setHasUnsavedPlan(true);
  };

  const handleMoveElement = (id, x, y) => {
    setFloorPlan((prev) => ({
      ...prev,
      elements: prev.elements.map((el) => (el.id === id ? { ...el, x, y } : el)),
    }));
    setHasUnsavedPlan(true);
  };

  const handleSaveFloorPlan = async () => {
    try {
      setSavingPlan(true);
      await api.put("/business/floor-plan", {
        theme: floorPlan.theme,
        elements: floorPlan.elements,
        tablePositions: tables.map((t) => ({
          _id: t._id,
          x: t.x,
          y: t.y,
          shape: t.shape || "round",
          rotation: t.rotation || 0,
          capacity: Math.max(1, Number(t.capacity) || 2),
          name: t.name,
          zone: t.zone,
        })),
      });
      setHasUnsavedPlan(false);
      toast.success("2D/3D Kroki ve masa dizilimi kaydedildi!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Kroki kaydedilemedi.");
    } finally {
      setSavingPlan(false);
    }
  };

  const selectedElementObj =
    selectedItem?.kind === "element"
      ? floorPlan.elements.find((e) => e.id === selectedItem.id)
      : null;

  const selectedTableObj =
    selectedItem?.kind === "table"
      ? tables.find((t) => String(t._id) === String(selectedItem.id))
      : null;

  useEffect(() => {
    loadTables();
  }, []);

  const getNextTableName = () => {
    const existingNames = new Set(tables.map((t) => String(t.name || "").trim().toLowerCase()));
    let num = tables.length + 1;
    while (existingNames.has(`masa ${num}`)) num += 1;
    return `Masa ${num}`;
  };

  const openAdd = (coords = null) => {
    setEditing(null);
    setPendingCoords(coords && typeof coords.x === "number" ? coords : null);
    setForm({
      ...EMPTY_TABLE,
      name: getNextTableName(),
    });
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setPendingCoords(null);
    setForm({
      name: t.name || "",
      capacity: t.capacity || 2,
      zone: t.zone || "Normal / İç Mekan",
      shape: t.shape || (t.capacity >= 6 ? "vip" : t.capacity >= 4 ? "rect" : "round"),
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
    const cleanName = String(form.name || "").trim();
    if (!cleanName) {
      toast.error("Lütfen masa adını girin.");
      return;
    }
    const cleanCapacity = Math.max(1, Math.min(50, Number(form.capacity) || 2));

    try {
      setSaving(true);
      const localMap = new Map(
        tables.map((t) => [
          String(t._id),
          { x: t.x, y: t.y, shape: t.shape, rotation: t.rotation, capacity: t.capacity },
        ])
      );

      if (editing) {
        const localEd = localMap.get(String(editing._id));
        const { data } = await api.put(`/business/tables/${editing._id}`, {
          ...form,
          name: cleanName,
          capacity: cleanCapacity,
          x: localEd?.x ?? editing.x,
          y: localEd?.y ?? editing.y,
          rotation: localEd?.rotation ?? editing.rotation ?? 0,
        });
        const list = Array.isArray(data?.data) ? data.data : [];
        setTables(
          list.map((t, i) => {
            const isEdited = String(t._id) === String(editing._id);
            const prev = localMap.get(String(t._id));
            return {
              ...t,
              capacity: isEdited ? cleanCapacity : (prev?.capacity ?? t.capacity),
              x: isEdited ? (localEd?.x ?? t.x) : (prev?.x ?? t.x ?? 18 + (i % 4) * 21),
              y: isEdited ? (localEd?.y ?? t.y) : (prev?.y ?? t.y ?? 28 + Math.floor(i / 4) * 24),
              shape: isEdited ? form.shape : (prev?.shape ?? t.shape ?? "round"),
              rotation: prev?.rotation ?? t.rotation ?? 0,
            };
          })
        );
        toast.success("Masa güncellendi!");
      } else {
        const payload = {
          ...form,
          name: cleanName,
          capacity: cleanCapacity,
          ...(pendingCoords ? { x: pendingCoords.x, y: pendingCoords.y } : {}),
        };
        const { data } = await api.post("/business/tables", payload);
        const list = Array.isArray(data?.data) ? data.data : [];
        const normalized = list.map((t, i) => {
          const prev = localMap.get(String(t._id));
          return {
            ...t,
            capacity: prev?.capacity ?? t.capacity,
            x: prev?.x ?? t.x ?? 18 + (i % 4) * 21,
            y: prev?.y ?? t.y ?? 28 + Math.floor(i / 4) * 24,
            shape: prev?.shape ?? t.shape ?? (t.capacity >= 6 ? "vip" : t.capacity >= 4 ? "rect" : "round"),
            rotation: prev?.rotation ?? t.rotation ?? 0,
          };
        });
        setTables(normalized);
        const newest = data?.created || normalized[normalized.length - 1];
        if (newest?._id) {
          setSelectedItem({ kind: "table", id: String(newest._id) });
        }
        toast.success(`"${cleanName}" krokiye eklendi!`);
      }
      setPendingCoords(null);
      setShowModal(false);
    } catch (err) {
      console.error("Masa kaydetme hatası:", err);
      toast.error(err.response?.data?.message || err.message || "Masa kaydedilemedi. Lütfen tekrar deneyin.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t) => {
    if (!window.confirm(`"${t.name}" masasını silmek istediğinize emin misiniz?`)) return;
    try {
      const localMap = new Map(
        tables.map((item) => [
          String(item._id),
          { x: item.x, y: item.y, shape: item.shape, rotation: item.rotation, capacity: item.capacity },
        ])
      );
      const { data } = await api.delete(`/business/tables/${t._id}`);
      const list = Array.isArray(data?.data) ? data.data : [];
      setTables(
        list.map((item, i) => {
          const prev = localMap.get(String(item._id));
          return {
            ...item,
            capacity: prev?.capacity ?? item.capacity,
            x: prev?.x ?? item.x ?? 18 + (i % 4) * 21,
            y: prev?.y ?? item.y ?? 28 + Math.floor(i / 4) * 24,
            shape: prev?.shape ?? item.shape ?? "round",
            rotation: prev?.rotation ?? item.rotation ?? 0,
          };
        })
      );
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
        <button type="button" onClick={() => openAdd(null)} className="btn-primary gap-2 shrink-0">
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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-2xl bg-white dark:bg-[#16181F] border border-slate-200 dark:border-white/[0.08] p-1">
          <button
            type="button"
            onClick={() => setViewTab("floorplan")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
              viewTab === "floorplan"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <MapIcon className="h-4 w-4" />
            <span>2D / 3D Kroki Düzenleyici</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab("list")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all ${
              viewTab === "list"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <List className="h-4 w-4" />
            <span>Masa Listesi ({tables.length})</span>
          </button>
        </div>

        {viewTab === "floorplan" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleApplyCoastalPreset}
              className="btn-secondary text-xs py-2 px-3 min-h-9 gap-1.5"
            >
              <Wand2 className="h-3.5 w-3.5 text-indigo-500" />
              <span>Hazır Sahil Şablonu</span>
            </button>
            <button
              type="button"
              onClick={handleSaveFloorPlan}
              disabled={savingPlan}
              className={`btn-success text-xs py-2 px-4 min-h-9 gap-1.5 ${
                hasUnsavedPlan ? "ring-2 ring-amber-400 animate-pulse" : ""
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              <span>
                {savingPlan
                  ? "Kaydediliyor..."
                  : hasUnsavedPlan
                    ? "Değişiklikleri Kaydet *"
                    : "Krokiyi Kaydet"}
              </span>
            </button>
          </div>
        )}
      </div>

      {viewTab === "floorplan" ? (
        <div className="space-y-4">
          {/* Floor Theme & Environmental Elements Palette */}
          <div className="card space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Zemin Teması
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(FLOOR_THEMES).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFloorPlan((p) => ({ ...p, theme: key }));
                      setHasUnsavedPlan(true);
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-all ${
                      floorPlan.theme === key
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1]"
                    }`}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.08]">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Çevresel Unsur Ekle (Tıkla &amp; 2D Krokide Sürükle)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ELEMENT_CATALOG.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => handleAddElement(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] hover:border-indigo-400 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Selected Item Inspector */}
          {(selectedElementObj || selectedTableObj) && (
            <div className="card border-amber-300 dark:border-amber-500/40 py-3.5 px-4 space-y-3">
              {selectedTableObj ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 px-2 py-0.5">
                        Seçili Masa
                      </span>
                      <span className="text-sm text-slate-900 dark:text-white">{selectedTableObj.name}</span>
                      <span className="text-slate-500 font-medium">({selectedTableObj.zone})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(selectedTableObj)}
                        className="btn-soft py-1 px-2.5 min-h-8 text-xs gap-1"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Detaylar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTables((prev) =>
                            prev.map((t) =>
                              String(t._id) === String(selectedTableObj._id)
                                ? { ...t, rotation: ((t.rotation || 0) + 45) % 360 }
                                : t
                            )
                          );
                          setHasUnsavedPlan(true);
                        }}
                        className="btn-soft py-1 px-2.5 min-h-8 text-xs gap-1"
                      >
                        <RotateCw className="h-3.5 w-3.5" /> Döndür
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleDelete(selectedTableObj);
                          setSelectedItem(null);
                        }}
                        className="rounded-lg bg-rose-50 dark:bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-600"
                      >
                        Sil
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 dark:border-white/[0.08]">
                    {/* Kapasite (Kaç Kişilik) Seçici */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
                        Kaç Kişilik:
                      </span>
                      {CAPACITY_PRESETS.map((cap) => (
                        <button
                          key={cap}
                          type="button"
                          onClick={() => {
                            setTables((prev) =>
                              prev.map((t) =>
                                String(t._id) === String(selectedTableObj._id)
                                  ? { ...t, capacity: cap }
                                  : t
                              )
                            );
                            setHasUnsavedPlan(true);
                          }}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-all ${
                            Number(selectedTableObj.capacity) === cap
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1]"
                          }`}
                        >
                          {cap}
                        </button>
                      ))}
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={selectedTableObj.capacity}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setTables((prev) =>
                            prev.map((t) =>
                              String(t._id) === String(selectedTableObj._id)
                                ? { ...t, capacity: raw === "" ? "" : Math.min(50, Math.max(1, Number(raw) || 1)) }
                                : t
                            )
                          );
                          setHasUnsavedPlan(true);
                        }}
                        onBlur={() => {
                          setTables((prev) =>
                            prev.map((t) =>
                              String(t._id) === String(selectedTableObj._id)
                                ? { ...t, capacity: Math.max(1, Number(t.capacity) || 2) }
                                : t
                            )
                          );
                        }}
                        className="input py-1 px-2 text-xs font-bold w-14 text-center"
                        title="Özel Kişi Sayısı"
                      />
                    </div>

                    {/* Masa Şekli Seçici */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
                        Şekil:
                      </span>
                      {SHAPE_OPTIONS.map((sh) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() => {
                            setTables((prev) =>
                              prev.map((t) =>
                                String(t._id) === String(selectedTableObj._id)
                                  ? { ...t, shape: sh.id }
                                  : t
                              )
                            );
                            setHasUnsavedPlan(true);
                          }}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                            (selectedTableObj.shape || "round") === sh.id
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-slate-50 dark:bg-[#1C1F29] border-slate-200 dark:border-white/[0.1]"
                          }`}
                        >
                          {sh.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 px-2 py-0.5 text-xs font-bold">
                        Seçili Unsur
                      </span>
                      <input
                        type="text"
                        value={selectedElementObj.label}
                        onChange={(e) =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id ? { ...el, label: e.target.value } : el
                            ),
                          }))
                        }
                        placeholder="Etiket adı"
                        className="input py-1 px-2.5 text-xs w-40"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id
                                ? { ...el, rotation: ((el.rotation || 0) + 45) % 360 }
                                : el
                            ),
                          }))
                        }
                        className="btn-soft py-1 px-2.5 min-h-8 text-xs gap-1"
                      >
                        <RotateCw className="h-3.5 w-3.5" /> Döndür ({selectedElementObj.rotation || 0}°)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.filter((el) => el.id !== selectedElementObj.id),
                          }));
                          setSelectedItem(null);
                        }}
                        className="rounded-lg bg-rose-50 dark:bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-600"
                      >
                        Sil
                      </button>
                    </div>
                  </div>

                  {/* Boyut Ayarlama (Genişlik & Yükseklik) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 w-20 shrink-0">
                        Genişlik (%{selectedElementObj.width})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id
                                ? { ...el, width: Math.max(4, Number(el.width) - 4) }
                                : el
                            ),
                          }))
                        }
                        className="h-7 w-7 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] font-bold text-xs"
                      >
                        −
                      </button>
                      <input
                        type="range"
                        min="4"
                        max="98"
                        value={selectedElementObj.width}
                        onChange={(e) =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id ? { ...el, width: Number(e.target.value) } : el
                            ),
                          }))
                        }
                        className="flex-1 accent-indigo-600"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id
                                ? { ...el, width: Math.min(98, Number(el.width) + 4) }
                                : el
                            ),
                          }))
                        }
                        className="h-7 w-7 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] font-bold text-xs"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 w-20 shrink-0">
                        Yükseklik (%{selectedElementObj.height})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id
                                ? { ...el, height: Math.max(4, Number(el.height) - 3) }
                                : el
                            ),
                          }))
                        }
                        className="h-7 w-7 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] font-bold text-xs"
                      >
                        −
                      </button>
                      <input
                        type="range"
                        min="4"
                        max="80"
                        value={selectedElementObj.height}
                        onChange={(e) =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id ? { ...el, height: Number(e.target.value) } : el
                            ),
                          }))
                        }
                        className="flex-1 accent-indigo-600"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFloorPlan((prev) => ({
                            ...prev,
                            elements: prev.elements.map((el) =>
                              el.id === selectedElementObj.id
                                ? { ...el, height: Math.min(80, Number(el.height) + 3) }
                                : el
                            ),
                          }))
                        }
                        className="h-7 w-7 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* 2D / 3D Canvas */}
          <FloorPlanCanvas
            tables={tables}
            floorPlan={floorPlan}
            mode="editor"
            defaultView="2d"
            selectedItem={selectedItem}
            onSelectEditorItem={setSelectedItem}
            onMoveTable={handleMoveTable}
            onMoveElement={handleMoveElement}
            onRequestAddTable={(coords) => openAdd(coords)}
          />
        </div>
      ) : loading ? (
        <div className="card py-12 text-center text-sm text-slate-500">Yükleniyor...</div>
      ) : tables.length === 0 ? (
        <div className="card py-12 text-center space-y-3">
          <UtensilsCrossed className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Henüz masa veya alan tanımlamadınız.
          </p>
          <button type="button" onClick={() => openAdd(null)} className="btn-primary text-sm">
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
              {pendingCoords && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  📍 Krokide seçilen konuma yerleştirilecek (X: %{pendingCoords.x}, Y: %{pendingCoords.y})
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Masa / Alan Adı *</label>
                  <input
                    required
                    autoFocus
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
                    onChange={(e) => {
                      const raw = e.target.value;
                      setForm((p) => ({ ...p, capacity: raw === "" ? "" : Math.min(50, Number(raw)) }));
                    }}
                    onBlur={() =>
                      setForm((p) => ({ ...p, capacity: Math.max(1, Number(p.capacity) || 2) }))
                    }
                    className="input font-bold"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {CAPACITY_PRESETS.map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, capacity: cap }))}
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold border ${
                          Number(form.capacity) === cap
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-slate-50 dark:bg-[#1C1F29] border-slate-200 dark:border-white/[0.1]"
                        }`}
                      >
                        {cap} Kişi
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Kroki Masa Şekli</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {SHAPE_OPTIONS.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, shape: sh.id }))}
                      className={`rounded-xl py-2 text-xs font-semibold border transition-all ${
                        (form.shape || "rect") === sh.id
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1]"
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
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
