import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion as Motion, useReducedMotion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Sun,
  Moon,
  User,
  AtSign,
  Lock,
  Eye,
  EyeOff,
  ChevronDown,
  Users,
} from 'lucide-react';
import { login, register } from '../redux/actions/auth_actions';
import { emptyMessage } from '../redux/reducers/auth_reducers/index.js';
import { APPLE_EASE } from '../hooks/useScrollAnimations.js';
import { useTheme } from '../context/ThemeContext';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import SegmentedControl from '../components/SegmentedControl.jsx';

const initialForm = { first_name: '', last_name: '', gender: '', user_name: '', password: '' };
const inputBase =
  'w-full pl-9 py-2.5 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.08] text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed';

export default function Auth_Page() {
  const [isLogin, setIsLogin] = React.useState(true);
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [form, setForm] = React.useState(initialForm);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });

  const authState = useSelector((state) => state.auth);
  const authDispatch = useDispatch();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { isDark, toggleTheme } = useTheme();

  const updateForm = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  const handle_user_auth = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    closeSnackbar();

    try {
      const isReg = !isLogin;
      const action = isReg
        ? register(form)
        : login({ user_name: form.user_name, password: form.password });
      const res = await authDispatch(action);
      const isSuccess = !res.error && (res.type?.endsWith('/fulfilled') ?? false);

      if (isSuccess) {
        setSnackbar({
          show: true,
          type: 'success',
          message:
            res.payload?.message ||
            (isReg ? 'Account created. Please sign in.' : 'Signed in. Opening studio...'),
        });
        if (isReg) {
          setIsLogin(true);
          setForm(initialForm);
        } else {
          setForm((prev) => ({ ...prev, password: '' }));
        }
      } else {
        setSnackbar({
          show: true,
          type: 'error',
          message:
            res.payload?.message ||
            res.error?.message ||
            (isReg ? 'Registration failed. Please check your details.' : 'Invalid credentials.'),
        });
        setForm((prev) => ({ ...prev, password: '' }));
      }
    } catch {
      setSnackbar({
        show: true,
        type: 'error',
        message: 'A network error occurred. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  React.useEffect(() => {
    if (authState.loggedIn) {
      const timer = setTimeout(() => navigate('/home'), 450);
      return () => clearTimeout(timer);
    }
  }, [authState.loggedIn, navigate]);

  React.useEffect(() => {
    if (snackbar.show) {
      const timer = setTimeout(() => {
        closeSnackbar();
        authDispatch(emptyMessage());
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [snackbar.show, authDispatch, closeSnackbar]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 md:p-10 bg-[#F5F5F7] dark:bg-[#0B0B0D] text-[#1D1D1F] dark:text-[#F5F5F7] font-sans transition-colors duration-200 relative">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      {/* Top Floating Controls */}
      <div className="absolute top-4 left-4 right-4 max-w-4xl mx-auto flex items-center justify-between pointer-events-none z-20">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-white/85 dark:bg-[#161618]/85 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] shadow-sm cursor-pointer active:scale-[0.98] transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>LookLoom</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="pointer-events-auto w-8 h-8 rounded-full flex items-center justify-center text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] bg-white/85 dark:bg-[#161618]/85 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] shadow-sm cursor-pointer"
        >
          {isDark ? (
            <Sun className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          ) : (
            <Moon className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          )}
        </button>
      </div>

      <Motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.2 : 0.4, ease: APPLE_EASE }}
        className="w-full max-w-4xl rounded-3xl overflow-hidden border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] flex flex-col md:flex-row shadow-[0_12px_40px_rgba(0,0,0,0.06)] relative z-10 mt-12 md:mt-0"
      >
        {/* Left Visual Panel */}
        <div className="relative h-48 sm:h-60 md:h-auto md:w-1/2 bg-[url('/images/photo-1513569771920-c9e1d31714af.jpeg')] bg-center bg-cover overflow-hidden flex flex-col justify-end p-6 sm:p-8 border-b md:border-b-0 md:border-r border-black/[0.06] dark:border-white/[0.08]">
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15 pointer-events-none" />

          <div className="relative z-10 text-white">
            <span className="text-[10px] tracking-[0.16em] uppercase text-white/75 font-semibold mb-1.5 block">
              Wardrobe Studio
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight mb-1 text-white">
              Your personal archive.
            </h2>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-xs hidden sm:block">
              Organize outfits, build collections, and plan what you wear with quiet precision.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-10">
          <div className="w-full max-w-sm flex flex-col">
            <div className="flex justify-center mb-6">
              <SegmentedControl
                fullWidth
                value={isLogin}
                onChange={(val) => {
                  if (isSubmitting) return;
                  setIsLogin(val);
                  closeSnackbar();
                }}
                options={[
                  { value: true, label: 'Sign In' },
                  { value: false, label: 'Create Account' },
                ]}
              />
            </div>

            <div className="text-center mb-6">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mb-1">
                {isLogin ? 'Welcome back' : 'Create your account'}
              </h1>
              <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                {isLogin
                  ? 'Sign in with your LookLoom username and password.'
                  : 'Set up your personal wardrobe in seconds.'}
              </p>
            </div>

            <form className="space-y-3.5" onSubmit={handle_user_auth}>
              <AnimatePresence initial={false}>
                {!isLogin && (
                  <Motion.div
                    key="register-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: APPLE_EASE }}
                    className="space-y-3.5 overflow-hidden"
                  >
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { name: 'first_name', placeholder: 'First name', autoComplete: 'given-name' },
                        { name: 'last_name', placeholder: 'Last name', autoComplete: 'family-name' },
                      ].map(({ name, placeholder, autoComplete }) => (
                        <div key={name} className="relative">
                          <User
                            className="w-3.5 h-3.5 stroke-[1.75] absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            name={name}
                            autoComplete={autoComplete}
                            disabled={isSubmitting}
                            placeholder={placeholder}
                            className={`${inputBase} pr-3`}
                            required
                            value={form[name]}
                            onChange={updateForm}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="relative">
                      <Users
                        className="w-3.5 h-3.5 stroke-[1.75] absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
                        aria-hidden="true"
                      />
                      <select
                        name="gender"
                        aria-label="Gender"
                        disabled={isSubmitting}
                        className={`${inputBase} pr-9 appearance-none cursor-pointer ${
                          !form.gender ? '!text-[#86868B]' : ''
                        }`}
                        required
                        value={form.gender}
                        onChange={updateForm}
                      >
                        <option value="">Select gender</option>
                        <option value="M">Male</option>
                        <option value="F">Female</option>
                        <option value="O">Other</option>
                      </select>
                      <ChevronDown
                        className="w-3.5 h-3.5 stroke-[1.75] absolute right-3 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </Motion.div>
                )}
              </AnimatePresence>

              {/* Username Input */}
              <div className="relative">
                <AtSign
                  className="w-3.5 h-3.5 stroke-[1.75] absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  name="user_name"
                  autoComplete="username"
                  disabled={isSubmitting}
                  placeholder="Username"
                  className={`${inputBase} pr-3.5`}
                  required
                  value={form.user_name}
                  onChange={updateForm}
                />
              </div>

              {/* Password Input */}
              <div className="relative">
                <Lock
                  className="w-3.5 h-3.5 stroke-[1.75] absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  disabled={isSubmitting}
                  placeholder="Password"
                  className={`${inputBase} pr-10`}
                  required
                  value={form.password}
                  onChange={updateForm}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  )}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-6 rounded-full font-medium text-xs sm:text-sm bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-1 active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <Spinner size="xs" color="currentColor" />
                    <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                  </span>
                ) : (
                  <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                )}
              </button>
            </form>

            <div className="text-center mt-5 text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
              <span>{isLogin ? "Don't have an account?" : 'Already have an account?'}</span>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setIsLogin((prev) => !prev);
                  closeSnackbar();
                }}
                className="text-[#0071E3] dark:text-[#2997FF] font-medium ml-1.5 hover:underline cursor-pointer disabled:cursor-not-allowed"
              >
                {isLogin ? 'Create one' : 'Sign in'}
              </button>
            </div>
          </div>
        </div>
      </Motion.div>
    </div>
  );
}
