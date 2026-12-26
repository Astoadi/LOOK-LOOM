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
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';
import { useTheme } from '../context/ThemeContext';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import SegmentedControl from '../components/SegmentedControl.jsx';

const initialForm = { first_name: '', last_name: '', gender: '', user_name: '', password: '' };
const inputBase =
  'w-full h-10 pl-9 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] text-sm text-[#1f1b16] dark:text-[#efe9de] placeholder:text-[#686056] dark:placeholder:text-[#9d968b] outline-none focus:border-[#b54720] dark:focus:border-[#d97745] transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed';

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
            (isReg ? 'Account created. Sign in to continue.' : 'Signed in. Opening studio.'),
        });
        if (isReg) {
          const registeredUsername = form.user_name;
          setIsLogin(true);
          setForm({ ...initialForm, user_name: registeredUsername });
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
            (isReg ? 'Could not create account. Check your details.' : 'Incorrect username or password.'),
        });
        if (!isReg) {
          setForm((prev) => ({ ...prev, password: '' }));
        }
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
    <div className="min-h-screen w-full flex items-center justify-center px-4 pt-16 pb-8 sm:p-6 md:p-10 bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans transition-colors duration-150 relative">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      {/* Top Controls */}
      <div className="absolute top-4 left-4 right-4 max-w-4xl mx-auto flex items-center justify-between pointer-events-none z-20">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="pointer-events-auto inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] cursor-pointer transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
          <span>LookLoom</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="pointer-events-auto w-9 h-9 rounded-lg flex items-center justify-center text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] cursor-pointer transition-colors duration-150"
        >
          {isDark ? (
            <Sun className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          )}
        </button>
      </div>

      <Motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.16 : 0.36, ease: UNSLOP_EASE }}
        className="w-full max-w-4xl rounded-2xl overflow-hidden atelier-card flex flex-col md:flex-row relative z-10"
      >
        {/* Left Visual Panel */}
        <div className="relative h-48 sm:h-60 md:h-auto md:w-1/2 bg-[url('/images/photo-1513569771920-c9e1d31714af.jpeg')] bg-center bg-cover overflow-hidden flex flex-col justify-end p-6 sm:p-8 border-b md:border-b-0 md:border-r border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08]">
          <div className="absolute inset-0 bg-gradient-to-t from-[#161513]/85 via-[#161513]/35 to-[#161513]/15 pointer-events-none" />

          <div className="relative z-10 text-[#efe9de] flex flex-col gap-2">
            <h2 className="font-display text-2xl sm:text-3xl font-normal leading-tight text-[#efe9de]">
              Catalog garments before you dress
            </h2>
            <p className="text-xs sm:text-sm text-[#efe9de]/80 max-w-xs leading-relaxed">
              Keep clothes sorted by wash status, build collections, and assign looks to dates.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-10">
          <div className="w-full max-w-sm flex flex-col">
            <div className="mb-6">
              <SegmentedControl
                fullWidth
                value={isLogin}
                onChange={(val) => {
                  if (isSubmitting) return;
                  setIsLogin(val);
                  closeSnackbar();
                }}
                options={[
                  { value: true, label: 'Sign in' },
                  { value: false, label: 'Create account' },
                ]}
              />
            </div>

            <div className="mb-6">
              <h1 className="text-xl font-medium text-[#1f1b16] dark:text-[#efe9de] mb-1">
                {isLogin ? 'Sign in to LookLoom' : 'Create your account'}
              </h1>
              <p className="text-sm text-[#5e554a] dark:text-[#b3aca0]">
                {isLogin
                  ? 'Enter your username and password.'
                  : 'Create a private archive for your wardrobe.'}
              </p>
            </div>

            <form className="space-y-3" onSubmit={handle_user_auth}>
              <AnimatePresence initial={false}>
                {!isLogin && (
                  <Motion.div
                    key="register-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: UNSLOP_EASE }}
                    className="space-y-3 overflow-hidden"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2.5">
                      {[
                        { name: 'first_name', placeholder: 'First name', autoComplete: 'given-name' },
                        { name: 'last_name', placeholder: 'Last name', autoComplete: 'family-name' },
                      ].map(({ name, placeholder, autoComplete }) => (
                        <div key={name} className="relative">
                          <User
                            className="w-4 h-4 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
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
                        className="w-4 h-4 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
                        aria-hidden="true"
                      />
                      <select
                        name="gender"
                        aria-label="Gender"
                        disabled={isSubmitting}
                        className={`${inputBase} pr-9 appearance-none cursor-pointer ${
                          !form.gender ? '!text-[#686056] dark:!text-[#9d968b]' : ''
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
                        className="w-4 h-4 stroke-[1.5] absolute right-3 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </Motion.div>
                )}
              </AnimatePresence>

              <div className="relative">
                <AtSign
                  className="w-4 h-4 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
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

              <div className="relative">
                <Lock
                  className="w-4 h-4 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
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
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] transition-colors duration-150 cursor-pointer p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  )}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 px-6 rounded-lg font-medium text-sm bg-[#b54720] text-[#fdfbf7] hover:bg-[#9b3b19] dark:bg-[#d97745] dark:text-[#161513] dark:hover:bg-[#e38656] transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <Spinner size="xs" color="currentColor" />
                    <span>{isLogin ? 'Signing in' : 'Creating account'}</span>
                  </span>
                ) : (
                  <span>{isLogin ? 'Sign in' : 'Create account'}</span>
                )}
              </button>
            </form>

            <div className="text-center mt-5 text-xs text-[#5e554a] dark:text-[#b3aca0]">
              <span>{isLogin ? "Don't have an account?" : 'Already have an account?'}</span>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setIsLogin((prev) => !prev);
                  closeSnackbar();
                }}
                className="text-[#b54720] dark:text-[#d97745] font-medium ml-1.5 hover:underline cursor-pointer disabled:cursor-not-allowed"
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
