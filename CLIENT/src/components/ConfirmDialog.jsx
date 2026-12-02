import React from 'react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import { APPLE_EASE } from '../hooks/useScrollAnimations.js';
import Spinner from './spinner.jsx';

/**
 * Accessible confirmation dialog styled after macOS / iOS alert sheets.
 */
export default function ConfirmDialog({
  open = false,
  title = 'Confirm Action',
  description = 'Are you sure you want to continue?',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, loading, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[250] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-desc"
        >
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => !loading && onCancel?.()}
            className="fixed inset-0 bg-black/40 dark:bg-black/65 backdrop-blur-sm"
          />

          <Motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: APPLE_EASE }}
            className="relative z-10 w-full max-w-sm rounded-3xl bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.1] p-6 shadow-2xl text-center"
          >
            <h2
              id="confirm-dialog-title"
              className="text-base font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]"
            >
              {title}
            </h2>
            <p
              id="confirm-dialog-desc"
              className="mt-2 text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed"
            >
              {description}
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="flex-1 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors cursor-pointer disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium text-white transition-all cursor-pointer disabled:opacity-50 active:scale-[0.98] ${
                  destructive
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-[#1D1D1F] hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white'
                }`}
              >
                {loading ? <Spinner size="xs" color="currentColor" /> : null}
                <span>{confirmLabel}</span>
              </button>
            </div>
          </Motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
