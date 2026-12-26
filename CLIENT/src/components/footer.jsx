import React from 'react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] text-[#686056] dark:text-[#9d968b] text-xs py-6 px-4 sm:px-6 lg:px-8 select-none transition-colors duration-150">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        <span>LookLoom</span>
        <span>Personal wardrobe archive · {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
