import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Shirt,
  Layers,
  Users,
  ArrowRight,
  Shield,
  Lock,
  Globe,
  UserX,
} from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import EmptyState from '../components/EmptyState.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import {
  ChangePublicVisibilityToPrivate,
  ChangePublicVisibilityToPublic,
  getProfile,
} from '../redux/actions/profile';
import { getAvatarForGender } from '../utils/security.js';

function MyProfile() {
  const profileSelector = useSelector((state) => state.profile);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = React.useState(null);
  const [visibility, setVisibility] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [isChangingVisibility, setIsChangingVisibility] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });

  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        await dispatch(getProfile());
      } catch (e) {
        if (import.meta?.env?.DEV) console.error('Error fetching profile:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [dispatch]);

  React.useEffect(() => {
    if (profileSelector.user_profile) {
      setUserProfile(profileSelector.user_profile);
      setVisibility(Boolean(profileSelector.user_profile?.profile?.is_public));
    }
  }, [profileSelector.user_profile]);

  const handleToggleVisibility = async () => {
    if (isChangingVisibility) return;

    try {
      setIsChangingVisibility(true);
      closeSnackbar();
      const targetPublic = !visibility;
      const action = targetPublic
        ? ChangePublicVisibilityToPublic()
        : ChangePublicVisibilityToPrivate();
      const res = await dispatch(action);

      if (!res.error) {
        setVisibility(targetPublic);
        setSnackbar({
          show: true,
          type: 'success',
          message: targetPublic
            ? 'Profile is now Public.'
            : 'Profile is now Private.',
        });
        await dispatch(getProfile());
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to update visibility.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'An unexpected error occurred.' });
    } finally {
      setIsChangingVisibility(false);
    }
  };

  const avatarSrc = getAvatarForGender(userProfile?.profile?.gender);

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B0B0D] text-[#1D1D1F] dark:text-[#F5F5F7] font-sans flex flex-col justify-between transition-colors duration-200">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      <div>
        <Navbar />

        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-6">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading profile..." />
            </div>
          ) : userProfile?.profile ? (
            <>
              {/* Profile Hero Card */}
              <ScrollReveal y={12} duration={0.35}>
                <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-black/[0.08] dark:border-white/[0.1] p-1 flex-shrink-0 bg-[#F5F5F7] dark:bg-[#232326]">
                    <img
                      src={avatarSrc}
                      alt={userProfile?.profile?.user_name || 'Profile Avatar'}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left gap-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight truncate">
                        @{userProfile.profile.user_name}
                      </h1>

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium border select-none ${
                          visibility
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            visibility ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        <span>{visibility ? 'Public' : 'Private'}</span>
                      </span>
                    </div>

                    <p className="text-base text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80 font-medium">
                      {userProfile.profile.first_name} {userProfile.profile.last_name}
                    </p>

                    <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] max-w-lg">
                      Member since{' '}
                      {userProfile.profile.created_at
                        ? new Date(userProfile.profile.created_at).toLocaleDateString('en-US', {
                            month: 'long',
                            year: 'numeric',
                          })
                        : 'recently'}
                      .
                    </p>

                    <div className="pt-3 flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('/outfits')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] border border-black/[0.05] dark:border-white/[0.07] transition-colors cursor-pointer"
                      >
                        <Shirt className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>Outfits</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/dresses')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] border border-black/[0.05] dark:border-white/[0.07] transition-colors cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>Collections</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/connections')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] border border-black/[0.05] dark:border-white/[0.07] transition-colors cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>People</span>
                      </button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* Stats Bento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <ScrollReveal y={12} delay={0.04} duration={0.35} className="h-full">
                  <button
                    type="button"
                    onClick={() => navigate('/outfits')}
                    className="w-full h-full text-left group rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] dark:hover:border-white/[0.16] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 cursor-pointer flex flex-col justify-between gap-5"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="w-11 h-11 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7]">
                        <Shirt className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                      </div>
                      <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] group-hover:text-[#1D1D1F] dark:group-hover:text-[#F5F5F7] transition-colors inline-flex items-center gap-1 font-medium">
                        <span>View All</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </span>
                    </div>

                    <div>
                      <div className="text-3xl sm:text-4xl font-semibold tracking-tight">
                        {userProfile.totalOutfits?.count ?? 0}
                      </div>
                      <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                        Cataloged outfits
                      </p>
                    </div>
                  </button>
                </ScrollReveal>

                <ScrollReveal y={12} delay={0.07} duration={0.35} className="h-full">
                  <button
                    type="button"
                    onClick={() => navigate('/dresses')}
                    className="w-full h-full text-left group rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] dark:hover:border-white/[0.16] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 cursor-pointer flex flex-col justify-between gap-5"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="w-11 h-11 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7]">
                        <Layers className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                      </div>
                      <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] group-hover:text-[#1D1D1F] dark:group-hover:text-[#F5F5F7] transition-colors inline-flex items-center gap-1 font-medium">
                        <span>View All</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </span>
                    </div>

                    <div>
                      <div className="text-3xl sm:text-4xl font-semibold tracking-tight">
                        {userProfile.totalDresses?.count ?? 0}
                      </div>
                      <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                        Curated collections
                      </p>
                    </div>
                  </button>
                </ScrollReveal>
              </div>

              {/* Privacy & Visibility Card */}
              <ScrollReveal y={12} delay={0.1} duration={0.35}>
                <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7] flex-shrink-0 mt-0.5">
                      <Shield className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h2 className="text-base sm:text-lg font-semibold tracking-tight">
                        Wardrobe Visibility
                      </h2>
                      <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] max-w-lg leading-relaxed">
                        {visibility
                          ? 'Your profile is Public. Friends and other members can view your cataloged looks.'
                          : 'Your profile is Private. Only you can view your wardrobe and scheduled looks.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isChangingVisibility}
                    onClick={handleToggleVisibility}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 select-none flex-shrink-0"
                  >
                    {isChangingVisibility ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Updating...</span>
                      </>
                    ) : visibility ? (
                      <>
                        <Lock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>Make Private</span>
                      </>
                    ) : (
                      <>
                        <Globe className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>Make Public</span>
                      </>
                    )}
                  </button>
                </div>
              </ScrollReveal>
            </>
          ) : (
            <EmptyState
              icon={UserX}
              title="Unable to load profile"
              description="Please check your connection and try again."
              actionLabel="Back to Studio"
              onAction={() => navigate('/home')}
            />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedMyProfile = Auth_Guard(MyProfile);
export default ProtectedMyProfile;
