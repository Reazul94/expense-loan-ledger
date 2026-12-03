import React from 'react';
import { AlertTriangle, X, CheckCircle, Trash2, Save, RefreshCcw, Upload } from 'lucide-react';

/**
 * Reusable premium confirmation modal.
 *
 * Props:
 *   isOpen        – bool
 *   title         – string
 *   message       – string
 *   confirmLabel  – string (default "Confirm")
 *   cancelLabel   – string (default "Cancel")
 *   variant       – 'danger' | 'warning' | 'success' | 'info'  (default 'danger')
 *   icon          – optional ReactNode to override icon
 *   onConfirm     – function called when user clicks Confirm
 *   onCancel      – function called when user clicks Cancel or backdrop
 */
export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'danger',
  icon,
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      ring: 'border-rose-500/30',
      iconBg: 'bg-rose-500/15',
      iconColor: 'text-rose-400',
      confirmBtn: 'bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/30',
      badge: 'bg-rose-500/10 text-rose-300 border-rose-500/20',
      glow: 'shadow-rose-900/20',
      defaultIcon: <Trash2 className="w-6 h-6" />,
    },
    warning: {
      ring: 'border-amber-500/30',
      iconBg: 'bg-amber-500/15',
      iconColor: 'text-amber-400',
      confirmBtn: 'bg-amber-600 hover:bg-amber-500 shadow-lg shadow-amber-600/30',
      badge: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
      glow: 'shadow-amber-900/20',
      defaultIcon: <AlertTriangle className="w-6 h-6" />,
    },
    success: {
      ring: 'border-emerald-500/30',
      iconBg: 'bg-emerald-500/15',
      iconColor: 'text-emerald-400',
      confirmBtn: 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/30',
      badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
      glow: 'shadow-emerald-900/20',
      defaultIcon: <CheckCircle className="w-6 h-6" />,
    },
    info: {
      ring: 'border-indigo-500/30',
      iconBg: 'bg-indigo-500/15',
      iconColor: 'text-indigo-400',
      confirmBtn: 'bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30',
      badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
      glow: 'shadow-indigo-900/20',
      defaultIcon: <Save className="w-6 h-6" />,
    },
  };

  const s = variantStyles[variant] || variantStyles.danger;
  const displayIcon = icon || s.defaultIcon;

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backdropFilter: 'blur(8px)', background: 'rgba(2,6,23,0.75)' }}
      onClick={onCancel}
    >
      {/* Modal Card */}
      <div
        className={`relative w-full max-w-md bg-slate-900 border ${s.ring} rounded-2xl shadow-2xl ${s.glow} overflow-hidden animate-fadeIn`}
        style={{ animation: 'modalPop 0.22s cubic-bezier(0.34,1.56,0.64,1) both' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Gradient Header Strip */}
        <div className={`h-1 w-full bg-gradient-to-r from-transparent via-current to-transparent ${s.iconColor} opacity-50`} />

        <div className="p-6">
          {/* Close button */}
          <button
            type="button"
            onClick={onCancel}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-all border-0 bg-transparent cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Icon */}
          <div className={`w-14 h-14 rounded-2xl ${s.iconBg} ${s.iconColor} flex items-center justify-center mb-5 shadow-lg`}>
            {displayIcon}
          </div>

          {/* Title */}
          <h3 className="text-base font-extrabold text-slate-100 mb-2 leading-snug pr-6">
            {title}
          </h3>

          {/* Message */}
          <p className="text-sm text-slate-400 leading-relaxed mb-6">
            {message}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-slate-100 transition-all border border-slate-700/60 cursor-pointer"
            >
              {cancelLabel || 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => { onConfirm(); }}
              className={`px-5 py-2 text-sm font-bold rounded-xl text-white transition-all cursor-pointer border-0 ${s.confirmBtn}`}
            >
              {confirmLabel || 'Confirm'}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modalPop {
          from { opacity: 0; transform: scale(0.88) translateY(12px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
      `}</style>
    </div>
  );
}
