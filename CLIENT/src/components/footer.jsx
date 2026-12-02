import React from 'react';
import { ScrollReveal } from './motion/index.jsx';

export default function Footer() {
  return (
    <footer className="w-full border-t border-black/[0.06] dark:border-white/[0.08] text-[#6E6E73] dark:text-[#86868B] text-xs py-7 px-6 text-center font-sans tracking-normal select-none transition-colors duration-200">
      <ScrollReveal y={8} scale={1} duration={0.35} amount={0.2}>
        <span>&copy; {new Date().getFullYear()} LookLoom. Crafted for your personal wardrobe.</span>
      </ScrollReveal>
    </footer>
  );
}
