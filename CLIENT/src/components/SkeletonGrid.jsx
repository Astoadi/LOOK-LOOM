import React from 'react';

export default function SkeletonGrid({ variant = 'outfits', count = 8 }) {
  const items = Array.from({ length: count });

  if (variant === 'cards') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading"
        className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {items.map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] bg-[#fdfbf7] dark:bg-[#1c1a18] p-5 flex flex-col justify-between gap-5"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-lg bg-[#efe9df] dark:bg-[#262421]" />
              <div className="w-16 h-6 rounded-lg bg-[#efe9df] dark:bg-[#262421]" />
            </div>
            <div className="h-5 w-2/3 rounded-md bg-[#efe9df] dark:bg-[#262421]" />
            <div className="h-9 w-full rounded-lg bg-[#efe9df] dark:bg-[#262421]" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'schedule') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading"
        className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
      >
        {items.slice(0, 6).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] bg-[#fdfbf7] dark:bg-[#1c1a18] p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#efe9df] dark:bg-[#262421]" />
              <div className="h-5 w-1/2 rounded-md bg-[#efe9df] dark:bg-[#262421]" />
            </div>
            <div className="h-4 w-1/3 rounded-md bg-[#efe9df] dark:bg-[#262421]" />
            <div className="h-9 w-full rounded-lg bg-[#efe9df] dark:bg-[#262421]" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'people') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading"
        className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {items.map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] bg-[#fdfbf7] dark:bg-[#1c1a18] p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#efe9df] dark:bg-[#262421]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-24 rounded-md bg-[#efe9df] dark:bg-[#262421]" />
                <div className="h-3 w-32 rounded-md bg-[#efe9df] dark:bg-[#262421]" />
              </div>
            </div>
            <div className="h-9 w-full rounded-lg bg-[#efe9df] dark:bg-[#262421]" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {items.map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] bg-[#fdfbf7] dark:bg-[#1c1a18] overflow-hidden flex flex-col"
        >
          <div className="aspect-[4/5] w-full bg-[#efe9df] dark:bg-[#262421]" />
          <div className="p-4">
            <div className="h-4 w-3/4 rounded-md bg-[#efe9df] dark:bg-[#262421]" />
          </div>
        </div>
      ))}
    </div>
  );
}
