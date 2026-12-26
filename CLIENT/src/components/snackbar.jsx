import React from 'react';
import { motion as Motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';

const TYPE_CONFIG = {
  success: {
    wrapper: 'border-[#16a34a]/25 dark:border-[#4cc38a]/25',
    icon: CheckCircle2,
    iconColor: 'text-[#16a34a] dark:text-[#4cc38a]',
  },
  error: {
    wrapper: 'border-[#dc2626]/25 dark:border-[#e5484d]/25',
    icon: AlertCircle,
    iconColor: 'text-[#dc2626] dark:text-[#e5484d]',
  },
  warning: {
    wrapper: 'border-amber-600/25 dark:border-amber-400/25',
    icon: AlertTriangle,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  info: {
    wrapper: 'border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.12]',
    icon: Info,
    iconColor: 'text-[#b54720] dark:text-[#d97745]',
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
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2, ease: UNSLOP_EASE }}
          className={`fixed top-5 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:w-auto sm:max-w-md z-[200] flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#fdfbf7] dark:bg-[#1c1a18] border text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] shadow-[0_8px_24px_rgba(31,27,22,0.08)] dark:shadow-none ${config.wrapper}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon className={`w-4 h-4 shrink-0 stroke-[1.5] ${config.iconColor}`} aria-hidden="true" />
            <span className="truncate">{message}</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-[#686056] hover:text-[#1f1b16] dark:text-[#9d968b] dark:hover:text-[#efe9de] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </button>
          )}
        </Motion.div>
      )}
    </AnimatePresence>
  );
}
