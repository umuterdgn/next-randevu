import { Phone, MessageCircle } from "lucide-react";

/**
 * Formats a phone number into E.164-like `tel:` href and WhatsApp `wa.me` digits.
 */
export function normalizePhoneLinks(rawPhone) {
  if (!rawPhone) return { display: "", telHref: "", waHref: "" };
  const raw = String(rawPhone).trim();
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return { display: raw, telHref: "", waHref: "" };

  let intlDigits = digits;
  if (digits.startsWith("00")) {
    intlDigits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    intlDigits = "90" + digits.slice(1);
  } else if (digits.startsWith("5") && digits.length === 10) {
    intlDigits = "90" + digits;
  }

  const telHref = raw.startsWith("+") ? `tel:${raw.replace(/[^0-9+]/g, "")}` : `tel:+${intlDigits}`;
  const waHref = `https://wa.me/${intlDigits}`;

  // Clean Turkish readable formatting if 90 + 10 digits
  let display = raw;
  if (intlDigits.startsWith("90") && intlDigits.length === 12) {
    const local = "0" + intlDigits.slice(2);
    display = `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7, 9)} ${local.slice(9, 11)}`;
  }

  return { display, telHref, waHref };
}

/**
 * Clickable one-tap phone link (tel:) with optional quick WhatsApp button.
 * Always stops event propagation so it works safely inside clickable cards.
 */
export default function PhoneCallLink({
  phone,
  showWhatsApp = true,
  whatsappMessage = "",
  size = "sm", // "xs" | "sm" | "md"
  className = "",
}) {
  const { display, telHref, waHref } = normalizePhoneLinks(phone);
  if (!telHref) return null;

  const waUrl = whatsappMessage
    ? `${waHref}?text=${encodeURIComponent(whatsappMessage)}`
    : waHref;

  const sizeCls =
    size === "xs"
      ? "text-[11px] px-2 py-0.5 gap-1"
      : size === "md"
        ? "text-sm px-3 py-1.5 gap-1.5"
        : "text-xs px-2.5 py-1 gap-1.5";

  const iconCls = size === "xs" ? "h-3 w-3" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      <a
        href={telHref}
        onClick={(e) => e.stopPropagation()}
        title={`${display} numarasını tek tıkla ara`}
        className={`inline-flex items-center rounded-lg font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30 transition-colors active:scale-95 ${sizeCls}`}
      >
        <Phone className={`${iconCls} shrink-0`} />
        <span className="tabular-nums">{display}</span>
      </a>

      {showWhatsApp && (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          title="WhatsApp ile mesaj gönder"
          className={`inline-flex items-center justify-center rounded-lg bg-green-50 hover:bg-green-100 text-green-700 dark:bg-green-500/15 dark:hover:bg-green-500/25 dark:text-green-300 border border-green-200/80 dark:border-green-500/30 transition-colors active:scale-95 ${
            size === "xs" ? "p-1" : size === "md" ? "p-2" : "p-1.5"
          }`}
        >
          <MessageCircle className={iconCls} />
        </a>
      )}
    </div>
  );
}
