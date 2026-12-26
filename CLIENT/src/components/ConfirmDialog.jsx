import React from 'react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';
import Spinner from './spinner.jsx';

export default function ConfirmDialog({
  open = false,
  title = 'Confirm action',
  description = 'Are you sure you want to continue?',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const previousFocusRef = React.useRef(null);

  React.useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement;
    } else if (previousFocusRef.current instanceof HTMLElement) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [open]);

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
            transition={{ duration: 0.16 }}
            onClick={() => !loading && onCancel?.()}
            className="fixed inset-0 bg-[#1f1b16]/45 dark:bg-black/65 backdrop-blur-sm"
          />

          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: UNSLOP_EASE }}
            className="relative z-10 w-full max-w-sm rounded-2xl bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.1] p-6 shadow-[0_12px_32px_rgba(31,27,22,0.12)] dark:shadow-none"
          >
            <h2
              id="confirm-dialog-title"
              className="text-base font-medium text-[#1f1b16] dark:text-[#efe9de]"
            >
              {title}
            </h2>
            <p
              id="confirm-dialog-desc"
              className="mt-2 text-sm text-[#5e554a] dark:text-[#aaa398] leading-relaxed"
            >
              {description}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="flex-1 h-9 px-4 rounded-lg text-sm font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] text-[#1f1b16] dark:text-[#efe9de] transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className={`flex-1 inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg text-sm font-medium text-white transition-colors duration-150 cursor-pointer disabled:opacity-50 ${
                  destructive
                    ? 'bg-[#dc2626] hover:bg-[#b91c1c] dark:bg-[#e5484d] dark:hover:bg-[#dc2626]'
                    : 'bg-[#b54720] hover:bg-[#9b3b19]'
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
