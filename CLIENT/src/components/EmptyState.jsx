import React from 'react';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="rounded-2xl bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] py-16 px-6 text-center flex flex-col items-center justify-center gap-3">
      {Icon && (
        <div className="w-10 h-10 rounded-lg bg-[#efe9df] dark:bg-[#262421] border border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.06] flex items-center justify-center text-[#686056] dark:text-[#9d968b] mb-1">
          <Icon className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-base font-medium text-[#1f1b16] dark:text-[#efe9de]">{title}</h3>
      {description && (
        <p className="text-sm text-[#5e554a] dark:text-[#aaa398] max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 h-9 px-5 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
