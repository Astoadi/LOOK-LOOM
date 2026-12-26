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
import ShareButton from '../components/ShareButton.jsx';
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
  const [loadError, setLoadError] = React.useState(false);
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
      setLoadError(false);
      try {
        await dispatch(getFriendorOtherProfile({ pId })).unwrap();
      } catch (err) {
        const errMsg = typeof err?.message === 'string' ? err.message : '';
        if (errMsg.toLowerCase().includes('private')) {
          setMessage('Profile is private. Connect to view their wardrobe.');
        } else {
          setLoadError(true);
          setMessage('Could not load this profile. Check your connection and try again.');
        }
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
      setLoadError(false);
      setMessage('');
    } else if (!loadError && !loading) {
      setUserProfile([]);
      setMessage('Profile is private. Connect to view their wardrobe.');
    }
  }, [connSelector.otherPersonProfile, loadError, loading]);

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
    <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans flex flex-col justify-between transition-colors duration-150">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      <div>
        <Navbar />

        <main id="main-content" tabIndex={-1} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-6 outline-none">
          <ScrollReveal y={8} duration={0.32} className="flex flex-col gap-6">
            <div>
              <button
                type="button"
                onClick={() => navigate('/connections')}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer w-fit select-none"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
                <span>Back to people</span>
              </button>
            </div>

            {loading ? (
              <div className="py-24 flex flex-col items-center justify-center gap-3">
                <Spinner size="lg" label="Loading profile" />
              </div>
            ) : userProfile.length > 0 && profileData ? (
              <div className="flex flex-col gap-6">
                {/* Profile Hero */}
                <div className="rounded-2xl p-6 sm:p-8 atelier-card flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 text-center sm:text-left min-w-0">
                    <div className="w-24 h-24 rounded-full border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] p-1 shrink-0 bg-[#efe9df] dark:bg-[#262421]">
                      <img
                        src={avatarSrc}
                        alt={profileData?.user_name || 'Avatar'}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>

                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                        <h1 className="text-2xl sm:text-3xl font-medium truncate">
                          @{profileData?.user_name}
                        </h1>

                        <span className="inline-flex items-center gap-2 text-xs text-[#5e554a] dark:text-[#b3aca0] select-none">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              profileData?.is_public
                                ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                                : 'bg-amber-600 dark:bg-amber-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{profileData?.is_public ? 'Public' : 'Private'}</span>
                        </span>
                      </div>

                      <p className="text-base text-[#1f1b16]/85 dark:text-[#efe9de]/85">
                        {profileData?.first_name} {profileData?.last_name}
                      </p>

                      <div className="pt-2 flex items-center justify-center sm:justify-start gap-4 text-sm text-[#5e554a] dark:text-[#b3aca0]">
                        <span>
                          <strong className="font-mono-tabular font-medium text-[#1f1b16] dark:text-[#efe9de]">
                            {userProfile[0]?.TotalOutfits ?? 0}
                          </strong>{' '}
                          outfits
                        </span>
                        <span>·</span>
                        <span>
                          <strong className="font-mono-tabular font-medium text-[#1f1b16] dark:text-[#efe9de]">
                            {userProfile[0]?.TotalDresses ?? 0}
                          </strong>{' '}
                          collections
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-wrap items-center justify-center sm:justify-end gap-2">
                    <ShareButton
                      title={profileData?.user_name ? `@${profileData.user_name} on LookLoom` : 'LookLoom'}
                      onCopied={(msg) => setSnackbar({ show: true, type: 'info', message: msg })}
                    />
                    {isFriend ? (
                      <span className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm font-medium text-[#16a34a] dark:text-[#4cc38a] bg-[#16a34a]/10 border border-[#16a34a]/20 select-none">
                        <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        <span>Connected</span>
                      </span>
                    ) : clickedPending ? (
                      <span className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 select-none">
                        <Clock className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        <span>Pending</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isFollowing}
                        onClick={handleFollow}
                        className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium bg-[#b54720] text-[#fdfbf7] hover:bg-[#9b3b19] dark:bg-[#d97745] dark:text-[#161513] dark:hover:bg-[#e38656] transition-colors duration-150 cursor-pointer disabled:opacity-50 select-none"
                      >
                        {isFollowing ? (
                          <>
                            <Spinner size="xs" color="currentColor" />
                            <span>Connecting</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            <span>Connect</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Today's Look */}
                {userProfile[0]?.TodayDressId ? (
                  <div className="flex flex-col gap-4">
                    <h2 className="text-lg font-medium">
                      Today’s rotation ·{' '}
                      <span className="text-[#5e554a] dark:text-[#b3aca0] font-normal">
                        {todayDressName}
                      </span>
                    </h2>

                    {todayDresses?.length > 0 ? (
                      <div className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {todayDresses.map((outfit, index) => (
                          <div
                            key={outfit.outfit_id || index}
                            className="group h-full rounded-2xl atelier-card hover:!border-[#1f1b16]/[0.18] dark:hover:!border-[#efe9de]/[0.2] hover:-translate-y-0.5 overflow-hidden transition-[transform,border-color] duration-200 flex flex-col"
                          >
                            <div className="relative aspect-[4/5] w-full overflow-hidden">
                              <OutfitImage src={outfit.image_url} alt={outfit.body || 'Outfit'} />
                            </div>
                            <div className="p-4 flex flex-col gap-1">
                              <h3 className="font-medium text-sm truncate">
                                {outfit.body || 'Untitled look'}
                              </h3>
                              <span className="font-mono-tabular text-xs text-[#686056] dark:text-[#9d968b]">
                                {outfit.created_at
                                  ? new Date(outfit.created_at).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })
                                  : 'Cataloged'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#5e554a] dark:text-[#b3aca0]">
                        No outfits in today’s rotation.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl p-8 bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] text-center text-[#5e554a] dark:text-[#b3aca0] text-sm">
                    No collection selected for today.
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl p-12 bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] flex flex-col items-center justify-center text-center gap-4 max-w-lg mx-auto">
                <div className="w-10 h-10 rounded-lg bg-[#efe9df] dark:bg-[#262421] text-[#686056] dark:text-[#9d968b] flex items-center justify-center">
                  <Lock className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-medium">{loadError ? 'Profile unavailable' : 'Private profile'}</h2>
                <p className="text-sm text-[#5e554a] dark:text-[#b3aca0]">
                  {message || 'This profile is private. Send a connection request to view their wardrobe.'}
                </p>

                {!loadError && isValidRouteId(pId) &&
                  (!clickedPending ? (
                    <button
                      type="button"
                      disabled={isFollowing}
                      onClick={handleFollow}
                      className="mt-2 inline-flex items-center gap-2 h-9 px-5 rounded-lg text-sm font-medium bg-[#b54720] text-[#fdfbf7] hover:bg-[#9b3b19] dark:bg-[#d97745] dark:text-[#161513] dark:hover:bg-[#e38656] transition-colors duration-150 cursor-pointer disabled:opacity-50"
                    >
                      {isFollowing ? (
                        <>
                          <Spinner size="xs" color="currentColor" />
                          <span>Sending</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                          <span>Send request</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 select-none mt-2">
                      <Clock className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      <span>Request pending</span>
                    </span>
                  ))}
              </div>
            )}
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}
