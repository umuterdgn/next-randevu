import React from "react";
import { X } from "lucide-react";

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[6px] animate-ios-fade"
        onClick={onClose}
      />

      {/* iOS Bottom Sheet on mobile, centered modal on desktop */}
      <div className="relative z-10 w-full max-h-[90vh] overflow-y-auto rounded-t-[28px] bg-white shadow-2xl pb-safe animate-ios-sheet md:mx-4 md:max-w-md md:rounded-2xl md:pb-0 md:animate-ios-zoom">
        {/* iOS Sheet Grabber Handle (Mobile only) */}
        <div className="flex justify-center pt-2.5 pb-1 md:hidden">
          <div className="h-1.5 w-10 rounded-full bg-slate-300/90" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-black/[0.06] md:p-6 md:border-slate-100">
          <h3 className="text-[17px] font-semibold tracking-tight text-slate-900 md:text-xl md:text-slate-800">
            {title}
          </h3>
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.06] text-slate-500 transition-colors hover:bg-black/[0.1] active:scale-95 md:rounded-lg md:bg-transparent md:hover:bg-slate-100"
          >
            <X className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 md:p-6">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Onayla",
  cancelText = "İptal",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[6px] animate-ios-fade"
        onClick={onClose}
      />

      {/* iOS Action Sheet style on mobile, modal on desktop */}
      <div className="relative z-10 w-full rounded-t-[28px] bg-white shadow-2xl pb-safe animate-ios-sheet md:mx-4 md:max-w-md md:rounded-2xl md:pb-0 md:animate-ios-zoom">
        <div className="flex justify-center pt-2.5 pb-1 md:hidden">
          <div className="h-1.5 w-10 rounded-full bg-slate-300/90" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-black/[0.06] md:p-6 md:border-slate-100">
          <h3 className="text-[17px] font-semibold tracking-tight text-slate-900 md:text-xl md:text-slate-800">
            {title}
          </h3>
          <button
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.06] text-slate-500 transition-colors hover:bg-black/[0.1] active:scale-95 md:rounded-lg md:bg-transparent md:hover:bg-slate-100"
          >
            <X className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>

        <div className="p-5 md:p-6">
          <p className="text-[15px] leading-relaxed text-slate-600 mb-6 md:text-sm">
            {message}
          </p>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
            <button
              onClick={onClose}
              className="btn-soft w-full sm:w-auto"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-[14px] bg-[#FF3B30] px-4 py-2.5 text-[15px] font-semibold text-white transition active:scale-[0.97] hover:bg-red-600 sm:w-auto md:rounded-xl md:text-sm"
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
