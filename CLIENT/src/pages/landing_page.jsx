import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  motion as Motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Sun,
  Moon,
  ArrowRight,
  Lock,
  Globe,
  Search,
  Check,
  X,
} from 'lucide-react';
import Footer from '../components/footer';
import { useTheme } from '../context/ThemeContext';
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';
import { isLoggedIn, logout } from '../redux/actions/auth_actions';

const SAMPLE_GARMENTS = [
  {
    id: 'overshirt',
    name: 'Cream linen overshirt',
    category: 'Outerwear',
    fabric: '100% Belgian linen · 280 gsm',
    care: 'Cold wash, hang dry',
    clean: true,
    swatch: '#e9e1d2',
  },
  {
    id: 'trousers',
    name: 'Tailored charcoal trousers',
    category: 'Trousers',
    fabric: 'Merino wool weave · Pleated',
    clean: true,
    care: 'Brush and steam between wears',
    swatch: '#353431',
  },
  {
    id: 'loafers',
    name: 'Espresso suede loafers',
    category: 'Footwear',
    fabric: 'Calfskin suede · Leather sole',
    clean: false,
    care: 'Dry brush with cedar trees',
    swatch: '#5b3e2b',
  },
  {
    id: 'knit',
    name: 'Oatmeal merino crewneck',
    category: 'Knitwear',
    fabric: 'Fine merino wool · Midweight',
    clean: true,
    care: 'Fold flat, air after wearing',
    swatch: '#d6ccb8',
  },
];

const SAMPLE_DATES = [
  {
    id: 'd1',
    dateLabel: 'Dec 27',
    weekday: 'Sunday',
    occasion: 'Gallery opening',
    collection: 'Autumn studio edit',
  },
  {
    id: 'd2',
    dateLabel: 'Dec 29',
    weekday: 'Tuesday',
    occasion: 'Client studio review',
    collection: 'Monochrome workwear',
  },
  {
    id: 'd3',
    dateLabel: 'Jan 2',
    weekday: 'Saturday',
    occasion: 'Weekend train trip',
    collection: 'Winter transit kit',
  },
];

const UNWRAP_STEPS = [
  {
    title: 'Catalog garments on-device',
    detail:
      'Compress photos in your browser before saving, add fabric notes, and track clean vs laundry status.',
  },
  {
    title: 'Combine into collections',
    detail:
      'Pair tops, trousers, and shoes into named ensembles ready for morning selection.',
  },
  {
    title: 'Assign to calendar dates',
    detail:
      'Attach saved collections to upcoming dates and adjust schedules when plans shift.',
  },
];

export default function Landing_Page() {
  const authState = useSelector((state) => state.auth);
  const authDispatch = useDispatch();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const prefersReduced = useReducedMotion();

  const [garments, setGarments] = React.useState(SAMPLE_GARMENTS);
  const [selectedIdx, setSelectedIdx] = React.useState(0);
  const [activeRotation, setActiveRotation] = React.useState(true);
  const [selectedDateId, setSelectedDateId] = React.useState('d1');
  const [demoQuery, setDemoQuery] = React.useState('');
  const [previewPublic, setPreviewPublic] = React.useState(false);

  const selectedGarment = garments[selectedIdx];
  const cleanCount = garments.filter((g) => g.clean).length;
  const activeDate = SAMPLE_DATES.find((d) => d.id === selectedDateId) || SAMPLE_DATES[0];

  const matchingGarments = React.useMemo(() => {
    const q = demoQuery.trim().toLowerCase();
    if (!q) return garments;
    return garments.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.fabric.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }, [demoQuery, garments]);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 160, damping: 24, mass: 0.4 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 160, damping: 24, mass: 0.4 });

  const unwrapRef = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: unwrapRef,
    offset: ['start start', 'end end'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.35 });

  // Clean non-occluding 3D unwrap fan: each layer reveals smoothly with 100% solid legibility
  const stageRotateX = useTransform(smoothScroll, [0, 0.5, 1], prefersReduced ? [0, 0, 0] : [10, 3, 0]);
  const stageRotateY = useTransform(smoothScroll, [0, 0.5, 1], prefersReduced ? [0, 0, 0] : [-10, -3, 0]);
  const stageScale = useTransform(smoothScroll, [0, 0.5, 1], prefersReduced ? [1, 1, 1] : [0.96, 0.99, 1]);

  const card1Y = useTransform(smoothScroll, [0, 0.5, 1], prefersReduced ? [0, 0, 0] : [0, -24, -42]);
  const card1X = useTransform(smoothScroll, [0, 0.5, 1], prefersReduced ? [0, 0, 0] : [0, -20, -32]);

  const card2Y = useTransform(smoothScroll, [0, 0.6, 1], prefersReduced ? [0, 0, 0] : [12, 6, 0]);

  const card3Y = useTransform(smoothScroll, [0, 0.7, 1], prefersReduced ? [0, 0, 0] : [26, 40, 56]);
  const card3X = useTransform(smoothScroll, [0, 0.7, 1], prefersReduced ? [0, 0, 0] : [14, 28, 42]);

  const ch1Opacity = useTransform(smoothScroll, [0, 0.3, 0.45], [1, 1, 0.55]);
  const ch2Opacity = useTransform(smoothScroll, [0.25, 0.45, 0.65, 0.78], [0.55, 1, 1, 0.55]);
  const ch3Opacity = useTransform(smoothScroll, [0.62, 0.8, 1], [0.55, 1, 1]);
  const progressScaleY = useTransform(smoothScroll, [0, 1], [0.1, 1]);

  React.useEffect(() => {
    authDispatch(isLoggedIn());
  }, [authDispatch]);

  const handleStageMouseMove = (e) => {
    if (prefersReduced || (typeof window !== 'undefined' && window.innerWidth < 1024)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    tiltX.set((0.5 - py) * 6);
    tiltY.set((px - 0.5) * 8);
  };

  const handleStageMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const toggleWash = (idx) => {
    setGarments((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, clean: !item.clean } : item))
    );
  };

  const renderSchematic = (category) => {
    if (category === 'Footwear') {
      return (
        <svg viewBox="0 0 180 100" className="w-full max-w-[168px] h-24 text-current" fill="none" aria-hidden="true">
          <path
            d="M28 66c0-18 12-34 26-34 10 0 18 9 32 15 16 7 44 6 62 12 8 3 12 9 12 15H24c-2-3-2-6 4-8Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M24 74h136v6H24v-6Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M54 32v18" stroke="#b54720" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    }
    if (category === 'Trousers') {
      return (
        <svg viewBox="0 0 160 120" className="w-full max-w-[140px] h-24 text-current" fill="none" aria-hidden="true">
          <path
            d="M44 14h72l10 92H94L80 54 66 106H34L44 14Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M44 24h72" stroke="#b54720" strokeWidth="1.5" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 160 120" className="w-full max-w-[140px] h-24 text-current" fill="none" aria-hidden="true">
        <path
          d="M52 20 80 14l28 6 26 24-14 14-14-12v58H54V46L40 58 26 44l26-24Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M80 14v90" stroke="#b54720" strokeWidth="1.5" strokeDasharray="3 3" />
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans flex flex-col justify-between transition-colors duration-150 overflow-x-clip">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-[#f7f4ee]/90 dark:bg-[#161513]/90 backdrop-blur-xl border-b border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] transition-colors duration-150">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 cursor-pointer select-none rounded-lg py-1 pr-1 shrink-0"
          >
            <span className="w-2 h-2 rounded-full bg-[#b54720] dark:bg-[#d97745]" aria-hidden="true" />
            <span className="font-medium text-sm sm:text-base">LookLoom</span>
          </button>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              )}
            </button>

            {!authState.loggedIn ? (
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="h-8 sm:h-9 px-2 sm:px-3 rounded-lg text-xs sm:text-sm text-[#5e554a] dark:text-[#b3aca0] hover:text-[#1f1b16] dark:hover:text-[#efe9de] transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/auth')}
                  className="h-8 sm:h-9 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <span className="hidden min-[380px]:inline">Create account</span>
                  <span className="min-[380px]:hidden">Join</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="h-8 sm:h-9 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  Open studio
                </button>
                <button
                  type="button"
                  onClick={() => authDispatch(logout())}
                  className="h-8 sm:h-9 px-2 sm:px-3 rounded-lg text-xs sm:text-sm text-[#5e554a] dark:text-[#b3aca0] hover:text-[#dc2626] dark:hover:text-[#e5484d] transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
      {/* SECTION 1: Clean Focal Opening (Three-Second Clarity + Single Dominant Work) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:pt-16 sm:pb-28 lg:min-h-[calc(100svh-3.5rem)] flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: UNSLOP_EASE }}
              className="lg:col-span-6 flex flex-col items-start gap-5"
            >
              <h1 className="text-[2rem] min-[400px]:text-[2.45rem] sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.03em] leading-[1.05] text-[#1f1b16] dark:text-[#efe9de]">
                Keep every outfit ready to wear.
              </h1>

              <p className="text-base sm:text-lg text-[#5e554a] dark:text-[#b3aca0] max-w-[40ch] leading-relaxed">
                Photograph garments once, organize collections, and assign looks to calendar dates in
                one private archive.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate(authState.loggedIn ? '/home' : '/auth')}
                  className="ts-button"
                >
                  <span>{authState.loggedIn ? 'Open studio' : 'Start your wardrobe'}</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                </button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center h-10 text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] underline underline-offset-4 decoration-[#b54720]/60 dark:decoration-[#d97745]/60 hover:decoration-[#b54720] dark:hover:decoration-[#d97745] transition-colors duration-150"
                >
                  See how it works
                </a>
              </div>
            </Motion.div>

            {/* Single Calm Visual Specimen */}
            <div
              className="lg:col-span-6 atelier-3d-stage"
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
            >
              <Motion.figure
                style={{
                  rotateX: smoothTiltX,
                  rotateY: smoothTiltY,
                  transformStyle: 'preserve-3d',
                }}
                className="flex flex-col gap-3"
              >
                <div className="aspect-[16/11] w-full rounded-2xl overflow-hidden bg-[#efe9df] dark:bg-[#262421]">
                  <img
                    src="/images/photo-1513569771920-c9e1d31714af.jpeg"
                    alt="Warm textured fabric study inside LookLoom archive"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="flex items-center justify-between gap-4 text-sm text-[#5e554a] dark:text-[#b3aca0]">
                  <span className="font-medium text-[#1f1b16] dark:text-[#efe9de]">
                    Autumn studio edit
                  </span>
                  <span>
                    {cleanCount} of {garments.length} garments clean
                  </span>
                </figcaption>
              </Motion.figure>
            </div>
          </div>
        </section>

        {/* SECTION 2: Interactive Garment & Wash Inspector */}
        <section className="border-t border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] bg-[#efe9df]/50 dark:bg-[#1c1a18]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 flex flex-col gap-3">
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em]">
                  Track wash status beside every piece
                </h2>
                <p className="text-sm sm:text-base text-[#5e554a] dark:text-[#b3aca0] leading-relaxed">
                  Select a garment and flip its wash status to see collection readiness recalculate
                  immediately.
                </p>
                <p className="text-sm text-[#686056] dark:text-[#9d968b] font-medium pt-1">
                  Sample wardrobe: {cleanCount} of {garments.length} clean
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-7 flex flex-col divide-y divide-[#1f1b16]/[0.08] dark:divide-[#efe9de]/[0.09] border-y border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.09]">
                  {garments.map((item, idx) => {
                    const isSelected = idx === selectedIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedIdx(idx)}
                        className={`w-full text-left py-4 px-3.5 flex items-center justify-between gap-4 transition-colors duration-150 cursor-pointer ${
                          isSelected
                            ? 'bg-[#fdfbf7] dark:bg-[#262421]'
                            : 'hover:bg-[#fdfbf7]/60 dark:hover:bg-[#262421]/50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-4 h-4 rounded border border-[#1f1b16]/[0.15] dark:border-[#efe9de]/[0.15] shrink-0"
                            style={{ backgroundColor: item.swatch }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-medium truncate">{item.name}</p>
                            <p className="text-sm text-[#686056] dark:text-[#9d968b] truncate">
                              {item.category}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-2 text-sm font-medium shrink-0">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              item.clean
                                ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                                : 'bg-amber-600 dark:bg-amber-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item.clean ? 'Clean' : 'In laundry'}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Garment Inspector */}
                <div className="md:col-span-5 rounded-2xl atelier-card p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-[#686056] dark:text-[#9d968b]">
                      {selectedGarment.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          selectedGarment.clean
                            ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                            : 'bg-amber-600 dark:bg-amber-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{selectedGarment.clean ? 'Clean' : 'In laundry'}</span>
                    </span>
                  </div>

                  <div className="py-2 flex items-center justify-center text-[#1f1b16] dark:text-[#efe9de]">
                    {renderSchematic(selectedGarment.category)}
                  </div>

                  <div>
                    <h3 className="text-base font-medium">{selectedGarment.name}</h3>
                    <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1">
                      {selectedGarment.fabric}
                    </p>
                    <p className="text-sm text-[#686056] dark:text-[#9d968b] mt-0.5">
                      {selectedGarment.care}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWash(selectedIdx)}
                    className="w-full h-10 px-3 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer"
                  >
                    {selectedGarment.clean ? 'Send to laundry' : 'Mark clean'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Scroll-Driven 3D Layer Unwrap */}
        <section
          id="how-it-works"
          ref={unwrapRef}
          className="border-t border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] relative lg:h-[200vh]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-0 lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] flex items-center">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 relative pl-0 lg:pl-6">
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute left-0 top-1 bottom-1 w-px bg-[#1f1b16]/[0.1] dark:bg-[#efe9de]/[0.1]"
                >
                  <Motion.div
                    style={{ scaleY: progressScaleY }}
                    className="w-full h-full origin-top bg-[#b54720] dark:bg-[#d97745]"
                  />
                </div>

                <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] mb-6 lg:mb-8">
                  How your archive fits together
                </h2>

                <div className="flex flex-col gap-5 lg:gap-6">
                  {UNWRAP_STEPS.map((step, idx) => {
                    const opacityStyle =
                      idx === 0 ? ch1Opacity : idx === 1 ? ch2Opacity : ch3Opacity;
                    return (
                      <Motion.div
                        key={step.title}
                        style={
                          prefersReduced || (typeof window !== 'undefined' && window.innerWidth < 1024)
                            ? undefined
                            : { opacity: opacityStyle }
                        }
                        className="flex flex-col gap-1.5"
                      >
                        <h3 className="text-base sm:text-lg font-medium">{step.title}</h3>
                        <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] leading-relaxed">
                          {step.detail}
                        </p>
                      </Motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Mobile / Tablet Sequence */}
              <div className="lg:hidden grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl atelier-card p-5 flex flex-col justify-between gap-4">
                  <span className="text-sm text-[#686056] dark:text-[#9d968b]">Garment</span>
                  <div className="py-2 flex justify-center text-[#1f1b16] dark:text-[#efe9de]">
                    {renderSchematic('Outerwear')}
                  </div>
                  <p className="text-sm font-medium">Cream linen overshirt</p>
                </div>

                <div className="rounded-2xl atelier-card p-5 flex flex-col justify-between gap-4">
                  <span className="text-sm text-[#686056] dark:text-[#9d968b]">Collection</span>
                  <div className="flex items-center gap-2">
                    {garments.map((g) => (
                      <div
                        key={g.id}
                        className="h-10 flex-1 rounded-lg border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.12]"
                        style={{ backgroundColor: g.swatch }}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-sm font-medium">Autumn studio edit</p>
                </div>

                <div className="rounded-2xl atelier-card p-5 flex flex-col justify-between gap-4">
                  <span className="text-sm text-[#686056] dark:text-[#9d968b]">Schedule</span>
                  <p className="text-2xl font-semibold tracking-tight">Dec 27</p>
                  <p className="text-sm font-medium">Gallery opening</p>
                </div>
              </div>

              {/* Desktop Sticky 3D Fan (zero text occlusion) */}
              <div className="hidden lg:flex lg:col-span-7 atelier-3d-stage items-center justify-center min-h-[430px]">
                <Motion.div
                  style={{
                    rotateX: stageRotateX,
                    rotateY: stageRotateY,
                    scale: stageScale,
                    transformStyle: 'preserve-3d',
                  }}
                  className="relative w-full max-w-md h-[320px]"
                >
                  {/* Back Plate: Calendar Slot (Title aligned bottom-right so never covered by Card 1) */}
                  <Motion.div
                    style={{ x: card3X, y: card3Y }}
                    className="absolute inset-0 rounded-2xl bg-[#e6decb] dark:bg-[#2f2b26] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.12] p-6 flex flex-col justify-end items-end text-right"
                  >
                    <p className="text-2xl font-semibold text-[#b54720] dark:text-[#d97745]">
                      Dec 27 · Gallery opening
                    </p>
                    <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1">
                      Scheduled collection
                    </p>
                  </Motion.div>

                  {/* Middle Plate: Collection (Centered swatches visible cleanly) */}
                  <Motion.div
                    style={{ y: card2Y }}
                    className="absolute inset-0 rounded-2xl bg-[#efe9df] dark:bg-[#25221f] border border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.1] p-6 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-end">
                      <span className="text-sm font-medium text-[#1f1b16] dark:text-[#efe9de]">
                        Autumn studio edit
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 my-auto">
                      {garments.map((g) => (
                        <div
                          key={g.id}
                          className="h-10 flex-1 rounded-lg border border-[#1f1b16]/[0.12] dark:border-[#efe9de]/[0.14]"
                          style={{ backgroundColor: g.swatch }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </Motion.div>

                  {/* Front Plate: Garment */}
                  <Motion.div
                    style={{ x: card1X, y: card1Y }}
                    className="relative rounded-2xl h-full bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.1] p-6 flex flex-col justify-between shadow-[0_16px_38px_rgba(31,27,22,0.12)] dark:shadow-none"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#686056] dark:text-[#9d968b]">Garment</span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            garments[0].clean
                              ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                              : 'bg-amber-600 dark:bg-amber-400'
                          }`}
                        />
                        {garments[0].clean ? 'Clean' : 'In laundry'}
                      </span>
                    </div>

                    <div className="py-2 flex justify-center text-[#1f1b16] dark:text-[#efe9de]">
                      {renderSchematic('Outerwear')}
                    </div>

                    <div>
                      <p className="text-base font-medium">Cream linen overshirt</p>
                      <p className="text-sm text-[#686056] dark:text-[#9d968b] mt-0.5">
                        100% Belgian linen · Compressed on-device
                      </p>
                    </div>
                  </Motion.div>
                </Motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Contrast Scale Break */}
        <section className="bg-[#1f1b16] text-[#efe9de] dark:bg-[#221f1c] py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-4">
            <h2 className="text-[1.75rem] sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.08]">
              Pack and dress with certainty.
            </h2>
            <p className="text-sm sm:text-base text-[#b3aca0] max-w-xl leading-relaxed">
              Wash status stays attached to every garment across all collections and calendar dates.
            </p>
          </div>
        </section>

        {/* SECTION 5: Collection Readiness Check */}
        <section className="border-t border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em]">
                One check before wearing an outfit
              </h2>
              <p className="text-sm sm:text-base text-[#5e554a] dark:text-[#b3aca0] leading-relaxed">
                When one piece enters laundry, the collection flags the missing garment before you
                set today’s rotation.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveRotation((prev) => !prev)}
                  className={`inline-flex items-center gap-2 h-10 px-4 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer ${
                    activeRotation
                      ? 'bg-[#1f1b16] text-[#fdfbf7] dark:bg-[#efe9de] dark:text-[#161513]'
                      : 'bg-[#efe9df] dark:bg-[#262421] text-[#1f1b16] dark:text-[#efe9de]'
                  }`}
                >
                  {activeRotation && <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />}
                  <span>
                    {activeRotation ? 'Selected for today’s rotation' : 'Set as today’s rotation'}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl atelier-card p-6 sm:p-8 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08]">
                <div>
                  <h3 className="text-lg font-medium">Autumn studio edit</h3>
                  <p className="text-sm text-[#686056] dark:text-[#9d968b] mt-0.5">
                    Sample collection
                  </p>
                </div>

                <span className="inline-flex items-center gap-2 text-sm font-medium">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      cleanCount === garments.length
                        ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                        : 'bg-amber-600 dark:bg-amber-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {cleanCount === garments.length
                      ? `All ${garments.length} garments clean`
                      : `${garments.length - cleanCount} in laundry`}
                  </span>
                </span>
              </div>

              <div className="flex flex-col divide-y divide-[#1f1b16]/[0.07] dark:divide-[#efe9de]/[0.08]">
                {garments.map((item, idx) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-4 h-4 rounded border border-[#1f1b16]/[0.14] dark:border-[#efe9de]/[0.14] shrink-0"
                        style={{ backgroundColor: item.swatch }}
                        aria-hidden="true"
                      />
                      <span className="text-sm sm:text-base font-medium">{item.name}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleWash(idx)}
                      className="h-9 px-3.5 rounded-lg text-xs font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d28] transition-colors duration-150 cursor-pointer"
                    >
                      {item.clean ? 'Send to laundry' : 'Mark clean'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: Event Calendar Schedule */}
        <section className="border-t border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] bg-[#efe9df]/50 dark:bg-[#1c1a18]/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col gap-3">
                {SAMPLE_DATES.map((slot) => {
                  const isCurrent = slot.id === selectedDateId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedDateId(slot.id)}
                      className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition-colors duration-150 flex items-center justify-between gap-4 cursor-pointer ${
                        isCurrent
                          ? 'bg-[#fdfbf7] dark:bg-[#262421] border-[#b54720] dark:border-[#d97745]'
                          : 'bg-[#fdfbf7]/60 dark:bg-[#1c1a18]/80 border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] hover:bg-[#fdfbf7] dark:hover:bg-[#262421]'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-16 h-12 rounded-xl bg-[#efe9df] dark:bg-[#161513] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.1] flex items-center justify-center shrink-0">
                          <span className="text-sm font-semibold text-[#b54720] dark:text-[#d97745]">
                            {slot.dateLabel}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-base font-medium truncate">{slot.occasion}</p>
                          <p className="text-sm text-[#686056] dark:text-[#9d968b] truncate">
                            {slot.collection}
                          </p>
                        </div>
                      </div>

                      <span className="text-sm text-[#686056] dark:text-[#9d968b] shrink-0 hidden sm:inline">
                        {slot.weekday}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col gap-4">
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em]">
                  Plan upcoming dates in advance
                </h2>
                <p className="text-sm sm:text-base text-[#5e554a] dark:text-[#b3aca0] leading-relaxed">
                  Pair any saved collection with a calendar date and move it directly if the
                  occasion shifts.
                </p>
                <div className="pt-3 border-t border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08]">
                  <p className="text-sm text-[#686056] dark:text-[#9d968b]">Selected schedule slot</p>
                  <p className="text-lg font-medium mt-1">
                    {activeDate.dateLabel} ({activeDate.weekday}) · {activeDate.occasion}
                  </p>
                  <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-0.5">
                    Assigned collection: {activeDate.collection}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7: Live Wardrobe Search & Privacy Switch */}
        <section className="border-t border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                  Filter garments fast
                </h2>
                <span className="text-xs text-[#686056] dark:text-[#9d968b]">
                  Keyboard: / or ⌘K inside app
                </span>
              </div>
              <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] leading-relaxed">
                Try filtering the sample archive by fabric, garment type, or name.
              </p>

              <div className="relative">
                <Search
                  className="w-4 h-4 stroke-[1.5] absolute left-3.5 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Filter sample archive"
                  value={demoQuery}
                  onChange={(e) => setDemoQuery(e.target.value)}
                  placeholder='Try "linen", "wool", or "loafers"'
                  className="w-full h-10 pl-10 pr-9 rounded-lg bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.12] dark:border-[#efe9de]/[0.12] text-sm text-[#1f1b16] dark:text-[#efe9de] placeholder:text-[#686056] dark:placeholder:text-[#9d968b] outline-none focus:border-[#b54720] dark:focus:border-[#d97745]"
                />
                {demoQuery && (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setDemoQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#1f1b16]/[0.08] dark:divide-[#efe9de]/[0.08] border-y border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08]">
                {matchingGarments.length > 0 ? (
                  matchingGarments.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium truncate">{item.name}</p>
                        <p className="text-sm text-[#686056] dark:text-[#9d968b] truncate">
                          {item.fabric}
                        </p>
                      </div>
                      <span className="text-sm text-[#5e554a] dark:text-[#b3aca0] shrink-0">
                        {item.clean ? 'Clean' : 'In laundry'}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-4 text-sm text-[#686056] dark:text-[#9d968b]">
                    No sample garments match “{demoQuery}”.
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] pt-8 lg:pt-0 lg:pl-10">
              <div className="flex flex-col gap-3">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                  Private until shared
                </h2>
                <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] leading-relaxed">
                  Wardrobes start private. Connect with friends or open public visibility when you
                  choose to share today’s rotation.
                </p>
              </div>

              <div className="rounded-2xl atelier-card p-5 flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2.5 text-sm font-medium">
                  {previewPublic ? (
                    <>
                      <Globe className="w-4 h-4 stroke-[1.5] text-[#16a34a] dark:text-[#4cc38a]" aria-hidden="true" />
                      <span>Public archive</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 stroke-[1.5] text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <span>Private archive</span>
                    </>
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => setPreviewPublic((prev) => !prev)}
                  className="h-9 px-3.5 rounded-lg text-xs font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d28] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] transition-colors duration-150 cursor-pointer"
                >
                  {previewPublic ? 'Make private' : 'Make public'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: Closing CTA */}
        <section className="border-t border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto flex flex-col items-center gap-5">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em]">
              Open your wardrobe archive.
            </h2>
            <p className="text-sm sm:text-base text-[#5e554a] dark:text-[#b3aca0]">
              Catalog your clothes once and decide tomorrow’s rotation in seconds.
            </p>
            <button
              type="button"
              onClick={() => navigate(authState.loggedIn ? '/home' : '/auth')}
              className="ts-button mt-1"
            >
              <span>{authState.loggedIn ? 'Go to Studio' : 'Create account'}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
