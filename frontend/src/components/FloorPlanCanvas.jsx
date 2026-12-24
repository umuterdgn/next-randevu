import { useRef, useState } from "react";
import {
  Box,
  Layers,
  RotateCcw,
  RotateCw,
  Users,
  Check,
  Waves,
  Sparkles,
  Music,
  DoorOpen,
  Wine,
  Trees,
  Maximize2,
  Plus,
} from "lucide-react";

export const FLOOR_THEMES = {
  wood: {
    label: "Ahşap Parke",
    style: {
      backgroundColor: "#e8d5b7",
      backgroundImage:
        "repeating-linear-gradient(90deg, rgba(139,94,52,0.12) 0px, rgba(139,94,52,0.12) 2px, transparent 2px, transparent 42px), repeating-linear-gradient(0deg, rgba(139,94,52,0.06) 0px, rgba(139,94,52,0.06) 1px, transparent 1px, transparent 140px)",
    },
    rimColor: "#8b5e34",
  },
  marble: {
    label: "Mermer Salon",
    style: {
      backgroundColor: "#f1f5f9",
      backgroundImage:
        "linear-gradient(rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.16) 1px, transparent 1px)",
      backgroundSize: "40px 40px",
    },
    rimColor: "#94a3b8",
  },
  terrace: {
    label: "Teras Taş",
    style: {
      backgroundColor: "#e2ddd5",
      backgroundImage:
        "radial-gradient(rgba(100,116,139,0.15) 1px, transparent 1px), linear-gradient(rgba(120,113,108,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(120,113,108,0.12) 1px, transparent 1px)",
      backgroundSize: "16px 16px, 48px 48px, 48px 48px",
    },
    rimColor: "#78716c",
  },
  dark: {
    label: "Koyu Lounge",
    style: {
      backgroundColor: "#181c28",
      backgroundImage:
        "linear-gradient(rgba(148,163,184,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.1) 1px, transparent 1px)",
      backgroundSize: "36px 36px",
    },
    rimColor: "#0f172a",
  },
};

export const ELEMENT_CATALOG = [
  { type: "sea", label: "Deniz Manzarası", defaultW: 92, defaultH: 14, emoji: "🌊" },
  { type: "pool", label: "Havuz", defaultW: 28, defaultH: 20, emoji: "🏊" },
  { type: "window", label: "Cam / Pencere", defaultW: 36, defaultH: 6, emoji: "🪟" },
  { type: "bar", label: "Bar / Kasa", defaultW: 26, defaultH: 12, emoji: "🍸" },
  { type: "door", label: "Giriş Kapısı", defaultW: 14, defaultH: 7, emoji: "🚪" },
  { type: "plant", label: "Bitki / Ağaç", defaultW: 9, defaultH: 11, emoji: "🌿" },
  { type: "stage", label: "Sahne / Müzik", defaultW: 28, defaultH: 15, emoji: "🎵" },
  { type: "wall", label: "Duvar / Bölme", defaultW: 28, defaultH: 5, emoji: "🧱" },
];

function renderElementVisual(el, is3D) {
  const depthShadow = is3D ? "0 10px 18px rgba(0,0,0,0.32), 0 4px 0 rgba(0,0,0,0.22)" : "0 2px 6px rgba(0,0,0,0.12)";
  switch (el.type) {
    case "sea":
      return {
        className:
          "bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-600 text-white border border-sky-300/60",
        style: { boxShadow: is3D ? "0 6px 20px rgba(14,165,233,0.4)" : depthShadow },
        icon: <Waves className="h-3.5 w-3.5 shrink-0" />,
      };
    case "pool":
      return {
        className:
          "bg-gradient-to-br from-cyan-400 via-teal-400 to-sky-500 text-white border-4 border-white/80",
        style: { boxShadow: "inset 0 2px 10px rgba(0,0,0,0.25), 0 4px 12px rgba(6,182,212,0.35)" },
        icon: <Waves className="h-3.5 w-3.5 shrink-0" />,
      };
    case "window":
      return {
        className:
          "bg-gradient-to-r from-sky-200/90 via-white/95 to-sky-200/90 text-sky-900 border-2 border-sky-400/80",
        style: { boxShadow: is3D ? "0 4px 14px rgba(56,189,248,0.35)" : depthShadow },
        icon: <Maximize2 className="h-3 w-3 shrink-0" />,
      };
    case "bar":
      return {
        className:
          "bg-gradient-to-br from-amber-800 via-amber-900 to-stone-900 text-amber-100 border border-amber-500/50",
        style: { boxShadow: depthShadow },
        icon: <Wine className="h-3.5 w-3.5 shrink-0 text-amber-300" />,
      };
    case "door":
      return {
        className:
          "bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-300/60",
        style: { boxShadow: depthShadow },
        icon: <DoorOpen className="h-3.5 w-3.5 shrink-0" />,
      };
    case "plant":
      return {
        className:
          "bg-gradient-to-br from-emerald-500 via-green-600 to-emerald-800 text-white rounded-full border-2 border-emerald-300/60",
        style: { boxShadow: is3D ? "0 10px 16px rgba(0,0,0,0.35)" : depthShadow },
        icon: <Trees className="h-4 w-4 shrink-0" />,
      };
    case "stage":
      return {
        className:
          "bg-gradient-to-br from-violet-600 via-indigo-700 to-purple-800 text-white border border-violet-300/50",
        style: { boxShadow: is3D ? "0 12px 22px rgba(109,40,217,0.45)" : depthShadow },
        icon: <Music className="h-3.5 w-3.5 shrink-0 text-fuchsia-300" />,
      };
    case "wall":
    default:
      return {
        className: "bg-slate-700 text-slate-100 border border-slate-500/60",
        style: { boxShadow: depthShadow },
        icon: null,
      };
  }
}

function getChairOffsets(capacity, shape) {
  const count = Math.min(8, Math.max(2, Number(capacity) || 2));
  if (shape === "round") {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        left: `${50 + Math.cos(angle) * 58}%`,
        top: `${50 + Math.sin(angle) * 58}%`,
      };
    });
  }
  // Rectangular / VIP / Booth chairs along top & bottom edges
  const topCount = Math.ceil(count / 2);
  const bottomCount = count - topCount;
  const chairs = [];
  for (let i = 0; i < topCount; i++) {
    chairs.push({
      left: `${((i + 1) / (topCount + 1)) * 100}%`,
      top: "-12%",
    });
  }
  for (let i = 0; i < bottomCount; i++) {
    chairs.push({
      left: `${((i + 1) / (bottomCount + 1)) * 100}%`,
      top: "112%",
    });
  }
  return chairs;
}

export default function FloorPlanCanvas({
  tables = [],
  floorPlan = { theme: "wood", elements: [] },
  mode = "customer", // "customer" | "editor"
  selectedItem = null, // { kind: "table" | "element", id: string }
  selectedTableId = null,
  accentColor = "#4F46E5",
  onSelectTable,
  onSelectEditorItem,
  onMoveTable,
  onMoveElement,
  onRequestAddTable,
  defaultView = "3d",
}) {
  const [viewMode, setViewMode] = useState(defaultView);
  const [yaw, setYaw] = useState(-16);
  const [tilt, setTilt] = useState(48);
  const [hoveredTable, setHoveredTable] = useState(null);
  const [placeMode, setPlaceMode] = useState(false);
  const boardRef = useRef(null);
  const dragRef = useRef(null);

  const is3D = viewMode === "3d";
  const themeCfg = FLOOR_THEMES[floorPlan?.theme] || FLOOR_THEMES.wood;
  const elements = Array.isArray(floorPlan?.elements) ? floorPlan.elements : [];

  const getBoardPercent = (clientX, clientY) => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(4, Math.min(96, ((clientY - rect.top) / rect.height) * 100));
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };

  const handlePointerDownItem = (e, kind, id) => {
    if (mode !== "editor") return;
    e.stopPropagation();
    onSelectEditorItem?.({ kind, id });
    if (is3D) {
      // Switch to 2D automatically for pixel-accurate drag, or allow selection in 3D
      return;
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { kind, id };
  };

  const handlePointerMove = (e) => {
    if (mode !== "editor" || !dragRef.current || is3D) return;
    const pos = getBoardPercent(e.clientX, e.clientY);
    if (!pos) return;
    if (dragRef.current.kind === "table") {
      onMoveTable?.(dragRef.current.id, pos.x, pos.y);
    } else {
      onMoveElement?.(dragRef.current.id, pos.x, pos.y);
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleBoardClick = (e) => {
    if (mode !== "editor") return;
    if (placeMode && onRequestAddTable) {
      const pos = getBoardPercent(e.clientX, e.clientY) || { x: 50, y: 50 };
      setPlaceMode(false);
      onRequestAddTable(pos);
      return;
    }
    if (e.target !== e.currentTarget) return;
    onSelectEditorItem?.(null);
  };

  return (
    <div className="space-y-3">
      {/* Top 2D / 3D Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#16181F] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-[#1C1F29] p-1">
            <button
              type="button"
              onClick={() => {
                setViewMode("3d");
                setPlaceMode(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                is3D
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D Görünüm</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                !is3D
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>2D Kroki</span>
            </button>
          </div>

          {mode === "editor" && onRequestAddTable && (
            <>
              <button
                type="button"
                onClick={() => {
                  setPlaceMode(false);
                  onRequestAddTable(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Masa Ekle</span>
              </button>

              {!is3D && (
                <button
                  type="button"
                  onClick={() => setPlaceMode((p) => !p)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-all ${
                    placeMode
                      ? "bg-amber-500 text-white border-amber-500 shadow-sm animate-pulse"
                      : "bg-slate-50 dark:bg-[#1C1F29] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/[0.12] hover:border-indigo-400"
                  }`}
                >
                  <span>{placeMode ? "📍 Krokide Noktaya Tıkla (İptal)" : "📍 Nokta Seçerek Ekle"}</span>
                </button>
              )}
            </>
          )}
        </div>

        {is3D ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setYaw((y) => Math.max(-45, y - 12))}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] p-1.5 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
              title="Sola Döndür"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setYaw(-16);
                setTilt(48);
              }}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            >
              Açı Sıfırla
            </button>
            <button
              type="button"
              onClick={() => setYaw((y) => Math.min(45, y + 12))}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1C1F29] p-1.5 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
              title="Sağa Döndür"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          mode === "editor" && (
            <span className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
              ✦ 2D modda masaları ve unsurları sürükleyip bırakabilirsiniz
            </span>
          )
        )}
      </div>

      {/* Interactive 2D / 3D Stage */}
      <div
        className="relative w-full overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/[0.1] bg-gradient-to-b from-slate-200/70 via-slate-100 to-slate-200/60 dark:from-[#0f1320] dark:via-[#0b0d14] dark:to-[#111524] select-none"
        style={{
          height: is3D ? "clamp(360px, 56vw, 520px)" : "clamp(380px, 58vw, 540px)",
          perspective: is3D ? "1100px" : "none",
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {placeMode && !is3D && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-50 rounded-full bg-amber-500 text-white px-4 py-1.5 text-xs font-bold shadow-lg">
            📍 Masa yerleştirmek istediğiniz noktaya tıklayın
          </div>
        )}
        <div className="w-full h-full flex items-center justify-center p-4 sm:p-6">
          <div
            ref={boardRef}
            onClick={handleBoardClick}
            className={`relative w-full h-full max-w-[780px] rounded-2xl transition-transform duration-500 ease-out ${
              placeMode ? "cursor-crosshair ring-4 ring-emerald-400/60" : ""
            }`}
            style={{
              ...themeCfg.style,
              transform: is3D
                ? `rotateX(${tilt}deg) rotateZ(${yaw}deg) scale(0.84)`
                : "rotateX(0deg) rotateZ(0deg) scale(1)",
              transformStyle: "preserve-3d",
              boxShadow: is3D
                ? `0 24px 0 ${themeCfg.rimColor}, 0 38px 55px rgba(0,0,0,0.42)`
                : "inset 0 0 0 2px rgba(15,23,42,0.12), 0 8px 24px rgba(15,23,42,0.08)",
            }}
          >
            {/* Environmental Elements */}
            {elements.map((el) => {
              const vis = renderElementVisual(el, is3D);
              const isSelected =
                mode === "editor" && selectedItem?.kind === "element" && selectedItem?.id === el.id;

              return (
                <div
                  key={el.id}
                  onPointerDown={(e) => {
                    if (placeMode) return;
                    handlePointerDownItem(e, "element", el.id);
                  }}
                  onClick={(e) => {
                    if (placeMode) return; // allow click to bubble to board for placing table
                    e.stopPropagation();
                    if (mode === "editor") {
                      onSelectEditorItem?.({ kind: "element", id: el.id });
                    }
                  }}
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    width: `${el.width}%`,
                    height: `${el.height}%`,
                    transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg) ${
                      is3D ? "translateZ(8px)" : ""
                    }`,
                    ...vis.style,
                  }}
                  className={`absolute rounded-xl flex items-center justify-center gap-1.5 px-2 text-[10px] sm:text-xs font-bold tracking-tight transition-shadow ${
                    vis.className
                  } ${
                    mode === "editor"
                      ? placeMode
                        ? "cursor-crosshair"
                        : is3D
                          ? "cursor-pointer"
                          : "cursor-grab active:cursor-grabbing touch-none"
                      : "pointer-events-none"
                  } ${isSelected ? "ring-4 ring-amber-400 z-30" : "z-10"}`}
                >
                  {vis.icon}
                  {el.type !== "plant" && (
                    <span className="truncate">{el.label || el.type}</span>
                  )}
                </div>
              );
            })}

            {/* Tables */}
            {tables.map((t, index) => {
              const idStr = String(t._id || t.id);
              const posX = t.x ?? 18 + (index % 4) * 21;
              const posY = t.y ?? 26 + Math.floor(index / 4) * 24;
              const shape = t.shape || (t.capacity >= 6 ? "vip" : t.capacity >= 4 ? "rect" : "round");
              const chairs = getChairOffsets(t.capacity, shape);

              const isEditorSelected =
                mode === "editor" && selectedItem?.kind === "table" && selectedItem?.id === idStr;
              const isCustomerSelected = mode === "customer" && selectedTableId === idStr;
              const isAvailable = mode === "editor" ? t.is_active !== false : t.available !== false;

              const sizeClass =
                shape === "vip"
                  ? "w-24 h-14 sm:w-28 sm:h-16 rounded-2xl"
                  : shape === "rect" || shape === "booth"
                    ? "w-20 h-13 sm:w-24 sm:h-14 rounded-xl"
                    : "w-14 h-14 sm:w-16 sm:h-16 rounded-full";

              const bgStyle = isCustomerSelected
                ? {
                    backgroundColor: accentColor,
                    color: "#ffffff",
                    boxShadow: is3D
                      ? `0 12px 0 rgba(0,0,0,0.35), 0 0 0 4px rgba(255,255,255,0.9), 0 18px 28px rgba(79,70,229,0.5)`
                      : `0 0 0 4px rgba(79,70,229,0.35)`,
                  }
                : !isAvailable
                  ? {
                      backgroundColor: t.reason === "booked" ? "#e11d48" : "#64748b",
                      color: "#ffffff",
                      opacity: t.reason === "booked" ? 0.85 : 0.48,
                      boxShadow: is3D ? "0 8px 0 rgba(0,0,0,0.3)" : "0 2px 6px rgba(0,0,0,0.15)",
                    }
                  : {
                      background:
                        shape === "vip"
                          ? "linear-gradient(135deg, #f59e0b, #d97706)"
                          : "linear-gradient(135deg, #10b981, #059669)",
                      color: "#ffffff",
                      boxShadow: is3D
                        ? "0 10px 0 rgba(6,78,59,0.55), 0 16px 24px rgba(0,0,0,0.3)"
                        : "0 4px 12px rgba(16,185,129,0.28)",
                    };

              return (
                <div
                  key={idStr}
                  onPointerDown={(e) => handlePointerDownItem(e, "table", idStr)}
                  onMouseEnter={() => mode === "customer" && setHoveredTable(t)}
                  onMouseLeave={() => mode === "customer" && setHoveredTable(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (mode === "editor") {
                      onSelectEditorItem?.({ kind: "table", id: idStr });
                      return;
                    }
                    if (mode === "customer" && isAvailable) {
                      onSelectTable?.(t);
                    }
                  }}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    transform: `translate(-50%, -50%) rotate(${t.rotation || 0}deg) ${
                      is3D ? "translateZ(18px)" : ""
                    }`,
                  }}
                  className={`absolute z-20 flex items-center justify-center transition-transform duration-200 ${
                    mode === "editor"
                      ? is3D
                        ? "cursor-pointer"
                        : "cursor-grab active:cursor-grabbing touch-none"
                      : isAvailable
                        ? "cursor-pointer hover:scale-110"
                        : "cursor-not-allowed"
                  } ${isEditorSelected ? "z-40" : ""}`}
                >
                  {/* Chairs around table */}
                  {chairs.map((c, idx) => (
                    <span
                      key={idx}
                      style={{ left: c.left, top: c.top, transform: "translate(-50%, -50%)" }}
                      className="absolute h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-slate-800/80 dark:bg-slate-200/80 border border-white/60 shadow-sm pointer-events-none"
                    />
                  ))}

                  {/* Table Top */}
                  <div
                    style={bgStyle}
                    className={`relative flex flex-col items-center justify-center px-1.5 text-center border-2 ${
                      isEditorSelected
                        ? "border-amber-300 ring-4 ring-amber-400/70"
                        : "border-white/70"
                    } ${sizeClass}`}
                  >
                    <span className="text-[10px] sm:text-xs font-extrabold leading-tight truncate max-w-full">
                      {t.name}
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-semibold opacity-95 inline-flex items-center gap-0.5">
                      <Users className="h-2.5 w-2.5" />
                      {t.capacity}
                      {mode === "customer" && t.reason === "booked" ? " • Dolu" : ""}
                    </span>
                    {isCustomerSelected && (
                      <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-white text-indigo-600 shadow flex items-center justify-center">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Live Tooltip in Customer Mode */}
        {mode === "customer" && hoveredTable && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xs rounded-2xl border border-slate-200/90 dark:border-white/[0.12] bg-white/95 dark:bg-[#16181F]/95 backdrop-blur px-3.5 py-2.5 shadow-xl text-xs animate-ios-fade z-50">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-slate-900 dark:text-white">{hoveredTable.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  hoveredTable.available
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    : "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                }`}
              >
                {hoveredTable.available
                  ? "Müsait — Tıkla Seç"
                  : hoveredTable.reason === "booked"
                    ? "Dolu"
                    : "Kapasite Yetersiz"}
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
              {hoveredTable.zone} • {hoveredTable.capacity} Kişilik
            </p>
            {Array.isArray(hoveredTable.features) && hoveredTable.features.length > 0 && (
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-1 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                {hoveredTable.features.join(" • ")}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 px-1">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" /> Müsait Masa
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-500 inline-block" /> VIP / Büyük Masa
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-600 inline-block" /> Dolu
          </span>
        </div>
        <span>{is3D ? "3D İzometrik Görünüm" : "2D Kuşbakışı Kroki"}</span>
      </div>
    </div>
  );
}
