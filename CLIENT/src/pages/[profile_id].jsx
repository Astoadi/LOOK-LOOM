import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Clock, UserPlus, Lock } from 'lucide-react';
import {
  addFriend,
  checkPendingStatusOfOtherProfile,
  getFriendorOtherProfile,
} from '../redux/actions/connection';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import OutfitImage from '../components/OutfitImage.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import { getAvatarForGender, isValidRouteId } from '../utils/security.js';

export default function ProfileId() {
  const { pId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const connSelector = useSelector((state) => state.connection);

  const [clickedPending, setClickedPending] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [userProfile, setUserProfile] = React.useState([]);
  const [message, setMessage] = React.useState('');
  const [isFollowing, setIsFollowing] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });

  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    if (!isValidRouteId(pId)) {
      setLoading(false);
      setMessage('Invalid profile identifier.');
      return;
    }

    async function fetchProfile() {
      setLoading(true);
      try {
        await dispatch(getFriendorOtherProfile({ pId })).unwrap();
      } catch {
        setMessage('Unable to load profile.');
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [dispatch, pId]);

  React.useEffect(() => {
    if (!isValidRouteId(pId)) return;
    async function fetchStatus() {
      try {
        const res = await dispatch(checkPendingStatusOfOtherProfile({ pId })).unwrap();
        setClickedPending(Boolean(res?.status));
      } catch (e) {
        if (import.meta?.env?.DEV) console.error(e);
      }
    }
    fetchStatus();
  }, [dispatch, pId]);

  React.useEffect(() => {
    if (connSelector.otherPersonProfile?.length > 0) {
      setUserProfile(connSelector.otherPersonProfile);
      setMessage('');
    } else {
      setUserProfile([]);
      setMessage('Profile is locked or private. Connect to view their wardrobe.');
    }
  }, [connSelector.otherPersonProfile]);

  const handleFollow = async () => {
    if (isFollowing || clickedPending || !isValidRouteId(pId)) return;

    try {
      setIsFollowing(true);
      closeSnackbar();
      const res = await dispatch(addFriend({ connection_id: Number(pId) }));
      if (!res.error) {
        setClickedPending(true);
        setSnackbar({ show: true, type: 'success', message: 'Connection request sent.' });
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to send request.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to connect. Please try again.' });
    } finally {
      setIsFollowing(false);
    }
  };

  const profileData = userProfile[0]?.ProfileDetails;
  const isFriend = userProfile[0]?.isFriend;
  const todayDressName = userProfile[0]?.TodayDressName;
  const todayDresses = userProfile[0]?.TodayDresses;

  const avatarSrc = getAvatarForGender(profileData?.gender);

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

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-6">
          <ScrollReveal y={10} duration={0.3}>
            <button
              type="button"
              onClick={() => navigate('/connections')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] transition-all cursor-pointer w-fit select-none active:scale-[0.98] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>Back to People</span>
            </button>
          </ScrollReveal>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading profile..." />
            </div>
          ) : userProfile.length > 0 && profileData ? (
            <div className="flex flex-col gap-6">
              {/* Profile Hero */}
              <ScrollReveal y={12} duration={0.35}>
                <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 text-center sm:text-left min-w-0">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-black/[0.08] dark:border-white/[0.1] p-1 flex-shrink-0 bg-[#F5F5F7] dark:bg-[#232326]">
                      <img
                        src={avatarSrc}
                        alt={profileData?.user_name || 'Avatar'}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>

                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight truncate">
                          @{profileData?.user_name}
                        </h1>

                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium border select-none ${
                            profileData?.is_public
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              profileData?.is_public ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          <span>{profileData?.is_public ? 'Public' : 'Private'}</span>
                        </span>
                      </div>

                      <p className="text-base text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80 font-medium">
                        {profileData?.first_name} {profileData?.last_name}
                      </p>

                      <div className="pt-2 flex items-center justify-center sm:justify-start gap-4 text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                        <span>
                          <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">
                            {userProfile[0]?.TotalOutfits ?? 0}
                          </strong>{' '}
                          Outfits
                        </span>
                        <span>·</span>
                        <span>
                          <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">
                            {userProfile[0]?.TotalDresses ?? 0}
                          </strong>{' '}
                          Collections
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {isFriend ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 select-none">
                        <Check className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
                        <span>Connected</span>
                      </span>
                    ) : clickedPending ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 select-none">
                        <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>Pending</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isFollowing}
                        onClick={handleFollow}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 select-none"
                      >
                        {isFollowing ? (
                          <>
                            <Spinner size="xs" color="currentColor" />
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>Connect</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </ScrollReveal>

              {/* Today's Look */}
              {userProfile[0]?.TodayDressId ? (
                <ScrollReveal y={12} delay={0.06} duration={0.35}>
                  <div className="flex flex-col gap-4">
                    <h2 className="text-lg sm:text-xl font-semibold tracking-tight">
                      Today’s Look:{' '}
                      <span className="text-[#6E6E73] dark:text-[#A1A1A6] font-medium">
                        {todayDressName}
                      </span>
                    </h2>

                    {todayDresses?.length > 0 ? (
                      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {todayDresses.map((outfit, index) => (
                          <ScrollReveal
                            key={outfit.outfit_id || index}
                            y={12}
                            delay={Math.min((index % 4) * 0.04, 0.16)}
                            amount={0.08}
                            duration={0.35}
                          >
                            <div className="rounded-3xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col">
                              <div className="relative aspect-[4/5] w-full overflow-hidden">
                                <OutfitImage src={outfit.image_url} alt={outfit.body || 'Outfit'} />
                              </div>
                              <div className="p-4 flex flex-col gap-1">
                                <h3 className="font-medium text-sm truncate">
                                  {outfit.body || 'Untitled Look'}
                                </h3>
                                <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                                  {outfit.created_at
                                    ? new Date(outfit.created_at).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                      })
                                    : 'Cataloged'}
                                </span>
                              </div>
                            </div>
                          </ScrollReveal>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                        No outfits in today’s collection.
                      </p>
                    )}
                  </div>
                </ScrollReveal>
              ) : (
                <div className="rounded-3xl p-8 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] text-center text-[#6E6E73] dark:text-[#A1A1A6] text-sm">
                  No collection selected for today.
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl p-12 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] flex flex-col items-center justify-center text-center gap-4 max-w-lg mx-auto shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center">
                <Lock className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight">
                {message || 'Profile Private'}
              </h2>
              <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                This profile is private. Send a connection request to view their wardrobe.
              </p>

              {isValidRouteId(pId) &&
                (!clickedPending ? (
                  <button
                    type="button"
                    disabled={isFollowing}
                    onClick={handleFollow}
                    className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isFollowing ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>Send Request</span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 select-none mt-2">
                    <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>Request Pending</span>
                  </span>
                ))}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
