import './App.css';
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ScrollProgressBar } from './components/motion/index.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import LoadingCursor from './utils/loading_cursor.jsx';

const Landing_Page = lazy(() => import('./pages/landing_page.jsx'));
const Home_page = lazy(() => import('./pages/home_page.jsx'));
const Auth_Page = lazy(() => import('./pages/auth.jsx'));
const Outfits = lazy(() => import('./pages/outfits.jsx'));
const Future_plans = lazy(() => import('./pages/future_plans.jsx'));
const SOutfit = lazy(() => import('./pages/[outfit_id].jsx'));
const Dresses = lazy(() => import('./pages/dresses.jsx'));
const SDress = lazy(() => import('./pages/[outfit_category_id].jsx'));
const MyProfile = lazy(() => import('./pages/myProfile.jsx'));
const Connections = lazy(() => import('./pages/connections.jsx'));
const ProfileId = lazy(() => import('./pages/[profile_id].jsx'));

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B0B0D] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#6E6E73] dark:text-[#A1A1A6] mb-2">
          404
        </p>
        <h1 className="text-2xl font-semibold tracking-tight mb-2">Page not found</h1>
        <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6] mb-6">
          The page you are looking for doesn’t exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-colors"
        >
          Return to LookLoom
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <ScrollProgressBar />
          <Router>
            <Suspense fallback={<LoadingCursor />}>
              <Routes>
                <Route path="/" element={<Landing_Page />} />
                <Route path="/home" element={<Home_page />} />
                <Route path="/auth" element={<Auth_Page />} />
                <Route path="/outfits" element={<Outfits />} />
                <Route path="/outfits/:outfit_id" element={<SOutfit />} />
                <Route path="/dresses" element={<Dresses />} />
                <Route path="/future_plans" element={<Future_plans />} />
                <Route path="/dresses/:outfit_category_id" element={<SDress />} />
                <Route path="/myProfile" element={<MyProfile />} />
                <Route path="/connections" element={<Connections />} />
                <Route path="/user/:pId" element={<ProfileId />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </Router>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
