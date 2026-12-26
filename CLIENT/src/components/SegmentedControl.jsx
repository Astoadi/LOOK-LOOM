import React from 'react';
import { motion as Motion } from 'motion/react';
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';

export default function SegmentedControl({
  options,
  value,
  onChange,
  fullWidth = false,
  className = '',
}) {
  const pillId = React.useId();

  return (
    <div
      role="tablist"
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex max-w-full overflow-x-auto'
      } items-center p-1 rounded-xl bg-[#efe9df] dark:bg-[#262421] border border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.08] ${className}`}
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
            } relative inline-flex items-center justify-center gap-1.5 sm:gap-2 h-8 px-2.5 sm:px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer select-none whitespace-nowrap shrink-0 ${
              isActive
                ? 'text-[#1f1b16] dark:text-[#efe9de]'
                : 'text-[#5e554a] dark:text-[#aaa398] hover:text-[#1f1b16] dark:hover:text-[#efe9de]'
            }`}
          >
            {isActive && (
              <Motion.span
                layoutId={`segmented-pill-${pillId}`}
                transition={{ duration: 0.22, ease: UNSLOP_EASE }}
                className="absolute inset-0 rounded-lg bg-[#fdfbf7] dark:bg-[#1c1a18] shadow-[0_1px_2px_rgba(31,27,22,0.06)] dark:shadow-none"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {Icon && <Icon className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />}
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span className="font-mono-tabular text-xs text-[#686056] dark:text-[#9d968b]">
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
