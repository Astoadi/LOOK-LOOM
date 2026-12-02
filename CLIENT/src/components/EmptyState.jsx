import React from 'react';

/**
 * Restrained Apple-style empty state card.
 */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="rounded-3xl bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] py-16 px-6 text-center flex flex-col items-center justify-center gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-black/[0.05] dark:border-white/[0.07] flex items-center justify-center text-[#6E6E73] dark:text-[#A1A1A6] mb-1">
          <Icon className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-base font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
        {title}
      </h3>
      {description && (
        <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 px-5 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer active:scale-[0.98]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
