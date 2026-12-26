import React from 'react';
import Spinner from '../components/spinner.jsx';

export default function LoadingCursor() {
  return (
    <div className="fixed inset-0 z-[999] min-h-screen w-full flex flex-col justify-center items-center bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans select-none transition-colors duration-150">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="md" color="text-[#b54720] dark:text-[#d97745]" />
        <span className="text-sm text-[#5e554a] dark:text-[#aaa398]">Loading LookLoom</span>
      </div>
    </div>
  );
}
