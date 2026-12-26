import './App.css';
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import LoadingCursor from './utils/loading_cursor.jsx';

import Landing_Page from './pages/landing_page.jsx';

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
    <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full rounded-2xl bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] p-8 text-center">
        <p className="font-mono-tabular text-xs text-[#686056] dark:text-[#9d968b] mb-2">404</p>
        <h1 className="text-xl font-medium mb-2">Page not found</h1>
        <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mb-6">
          Check the address or return to LookLoom.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors"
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
