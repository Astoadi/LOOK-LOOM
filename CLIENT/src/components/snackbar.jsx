import React from 'react';
import { motion as Motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { APPLE_EASE } from '../hooks/useScrollAnimations.js';

const TYPE_CONFIG = {
  success: {
    wrapper:
      'bg-white/95 dark:bg-[#1C1C1E]/95 border-emerald-500/25 text-[#1D1D1F] dark:text-[#F5F5F7]',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    wrapper:
      'bg-white/95 dark:bg-[#1C1C1E]/95 border-rose-500/25 text-[#1D1D1F] dark:text-[#F5F5F7]',
    icon: AlertCircle,
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
  warning: {
    wrapper:
      'bg-white/95 dark:bg-[#1C1C1E]/95 border-amber-500/25 text-[#1D1D1F] dark:text-[#F5F5F7]',
    icon: AlertTriangle,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    wrapper:
      'bg-white/95 dark:bg-[#1C1C1E]/95 border-black/[0.08] dark:border-white/[0.1] text-[#1D1D1F] dark:text-[#F5F5F7]',
    icon: Info,
    iconColor: 'text-[#0071E3] dark:text-[#2997FF]',
  },
};

export default function Snackbar({
  show = false,
  type = 'success',
  message = '',
  onClose,
  duration = 3500,
}) {
  React.useEffect(() => {
    if (show && duration > 0 && onClose) {
      const timer = setTimeout(() => onClose(), duration);
      return () => clearTimeout(timer);
    }
  }, [show, duration, onClose]);

  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info;
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {show && message && (
        <Motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          transition={{ duration: 0.25, ease: APPLE_EASE }}
          className={`fixed top-5 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-auto sm:max-w-md z-[200] flex items-center justify-between gap-3 px-4 py-3 rounded-2xl backdrop-blur-2xl border text-xs sm:text-sm font-medium shadow-[0_12px_32px_rgba(0,0,0,0.12)] ${config.wrapper}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon className={`w-4 h-4 shrink-0 stroke-[2] ${config.iconColor}`} aria-hidden="true" />
            <span className="truncate">{message}</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss notification"
              className="p-1 rounded-full text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
            </button>
          )}
        </Motion.div>
      )}
    </AnimatePresence>
  );
}
