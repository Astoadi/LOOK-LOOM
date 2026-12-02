import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion as Motion } from 'motion/react';
import {
  Shirt,
  Layers,
  CalendarCheck2,
  Heart,
  Sparkles,
  Users,
  Sun,
  Moon,
  ArrowRight,
} from 'lucide-react';
import Footer from '../components/footer';
import { useTheme } from '../context/ThemeContext';
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from '../components/motion/index.jsx';
import { APPLE_EASE, useParallaxTransform } from '../hooks/useScrollAnimations.js';
import { isLoggedIn, logout } from '../redux/actions/auth_actions';

const FEATURES = [
  {
    icon: Shirt,
    heading: 'Outfit Cataloging',
    body: 'Photograph and organize every piece in your wardrobe with instant search.',
  },
  {
    icon: Layers,
    heading: 'Curated Collections',
    body: 'Group individual garments into complete ensembles ready for daily rotation.',
  },
  {
    icon: CalendarCheck2,
    heading: 'Event Planning',
    body: 'Schedule looks ahead for dinners, travel, meetings, and upcoming occasions.',
  },
  {
    icon: Heart,
    heading: 'Favorites',
    body: 'Bookmark your go-to looks for immediate access whenever you need them.',
  },
  {
    icon: Sparkles,
    heading: 'Garment Readiness',
    body: 'Track what is clean and ready to wear versus what is in the laundry.',
  },
  {
    icon: Users,
    heading: 'Shared Inspiration',
    body: 'Connect with friends to explore public wardrobes and daily rotations.',
  },
];

export default function Landing_Page() {
  const authState = useSelector((state) => state.auth);
  const authDispatch = useDispatch();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const heroRef = React.useRef(null);
  const { y: heroY, scale: heroScale, opacity: heroOpacity, prefersReducedMotion } =
    useParallaxTransform(heroRef, {
      yRange: [0, 48],
      scaleRange: [1, 0.97],
      opacityRange: [1, 0.25],
    });

  React.useEffect(() => {
    authDispatch(isLoggedIn());
  }, [authDispatch]);

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B0B0D] text-[#1D1D1F] dark:text-[#F5F5F7] font-sans flex flex-col justify-between transition-colors duration-200">
      {/* Frosted Glass Navigation Bar */}
      <header className="sticky top-0 z-50 w-full bg-[#F5F5F7]/80 dark:bg-[#0B0B0D]/80 backdrop-blur-2xl border-b border-black/[0.06] dark:border-white/[0.08] transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer select-none group rounded-xl py-1 pr-2"
          >
            <div className="w-7 h-7 rounded-lg bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] flex items-center justify-center transition-transform duration-150 group-hover:scale-105">
              <Shirt className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
            </div>
            <span className="font-semibold text-base tracking-tight">LookLoom</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] bg-white/80 dark:bg-[#1C1C1E]/80 border border-black/[0.06] dark:border-white/[0.08] transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              )}
            </button>

            {!authState.loggedIn ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer active:scale-[0.98]"
                >
                  Get Started
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer active:scale-[0.98]"
                >
                  Open Studio
                </button>
                <button
                  type="button"
                  onClick={() => authDispatch(logout())}
                  className="px-3 py-1.5 rounded-full text-xs font-medium text-[#6E6E73] hover:text-rose-600 dark:text-[#A1A1A6] dark:hover:text-rose-400 transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1">
        {/* Hero */}
        <section
          ref={heroRef}
          className="relative px-4 sm:px-6 lg:px-8 pt-20 pb-24 sm:pt-28 sm:pb-32 flex flex-col items-center justify-center text-center max-w-4xl mx-auto"
        >
          <Motion.div
            style={{
              y: heroY,
              scale: heroScale,
              opacity: heroOpacity,
              willChange: 'transform, opacity',
            }}
            className="flex flex-col items-center gap-6"
          >
            <ScrollReveal y={14} duration={0.55}>
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6] bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                Wardrobe Studio
              </span>
            </ScrollReveal>

            <ScrollReveal y={18} duration={0.6} delay={0.05}>
              <h1 className="text-4xl sm:text-6xl font-semibold tracking-[-0.03em] text-[#1D1D1F] dark:text-[#F5F5F7] leading-[1.08]">
                Your wardrobe.
                <br />
                <span className="text-[#6E6E73] dark:text-[#A1A1A6]">Thoughtfully arranged.</span>
              </h1>
            </ScrollReveal>

            <ScrollReveal y={16} duration={0.6} delay={0.1}>
              <p className="text-base sm:text-lg text-[#6E6E73] dark:text-[#A1A1A6] max-w-xl leading-relaxed">
                Catalog every garment, compose ensembles, track what is ready to wear, and plan looks
                for upcoming occasions.
              </p>
            </ScrollReveal>

            <ScrollReveal y={14} duration={0.55} delay={0.15}>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Motion.button
                  type="button"
                  onClick={() => navigate(authState.loggedIn ? '/home' : '/auth')}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.2, ease: APPLE_EASE }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] transition-all cursor-pointer"
                >
                  <span>{authState.loggedIn ? 'Open Studio' : 'Get Started'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </Motion.button>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('features-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-3 rounded-full text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-[#161618] hover:bg-zinc-100 dark:hover:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] transition-all cursor-pointer"
                >
                  Learn More
                </button>
              </div>
            </ScrollReveal>
          </Motion.div>
        </section>

        {/* Feature Grid */}
        <section
          id="features-section"
          className="border-t border-black/[0.06] dark:border-white/[0.08] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Designed for daily clarity
            </h2>
            <p className="text-sm sm:text-base text-[#6E6E73] dark:text-[#A1A1A6] mt-2.5">
              Everything you need to organize your closet without visual clutter.
            </p>
          </div>

          <StaggerContainer
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            stagger={0.05}
            delay={0.04}
          >
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem
                  key={item.heading}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  transition={{ duration: 0.22, ease: APPLE_EASE }}
                  className="rounded-3xl p-6 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-5"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7]">
                    <Icon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-base tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mb-1.5">
                      {item.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </section>
      </main>

      <Footer />
    </div>
  );
}
