import React from 'react';

/**
 * Apple-style segmented control for switching between mutually exclusive views.
 */
export default function SegmentedControl({
  options,
  value,
  onChange,
  fullWidth = false,
  className = '',
}) {
  return (
    <div
      role="tablist"
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex'
      } items-center p-1 rounded-full bg-zinc-200/70 dark:bg-zinc-800/80 border border-black/[0.04] dark:border-white/[0.06] ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            className={`${
              fullWidth ? 'flex-1' : ''
            } inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium tracking-tight transition-all duration-150 cursor-pointer select-none whitespace-nowrap ${
              isActive
                ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />}
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && opt.count > 0 && (
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'bg-zinc-300/70 dark:bg-zinc-700 text-[#1D1D1F] dark:text-[#F5F5F7]'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
