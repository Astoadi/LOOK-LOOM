import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, X, Users, ArrowRight, Check } from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import SegmentedControl from '../components/SegmentedControl.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import { useDebounce } from '../hooks/useDebounce';
import {
  AcceptRequest,
  GetFollowing,
  GetFriendByUserName,
  GetMyIncomingRequests,
  RejectRequest,
  getFollowers,
} from '../redux/actions/connection';
import { getAvatarForGender } from '../utils/security.js';

function Connections() {
  const connSelector = useSelector((state) => state.connection);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [followers, setFollowers] = React.useState([]);
  const [following, setFollowing] = React.useState([]);
  const [pendingRequests, setPendingRequests] = React.useState([]);

  const [searchParams, setSearchParams] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchPeople, setSearchPeople] = React.useState([]);

  const [selectedView, setSelectedView] = React.useState(1);
  const [showList, setShowList] = React.useState([]);
  const [emptyMessage, setEmptyMessage] = React.useState('');
  const [loading, setLoading] = React.useState(true);

  const [processingId, setProcessingId] = React.useState(null);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });

  const debouncedSearch = useDebounce(searchParams, 350);
  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        await Promise.all([
          dispatch(GetFollowing()).unwrap(),
          dispatch(getFollowers()).unwrap(),
          dispatch(GetMyIncomingRequests()).unwrap(),
        ]);
      } catch (e) {
        if (import.meta?.env?.DEV) console.error('Error fetching connections:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [dispatch]);

  React.useEffect(() => {
    setFollowers(connSelector.followers || []);
    setFollowing(connSelector.following || []);
    setPendingRequests(connSelector.pendingRequests || []);
  }, [connSelector.followers, connSelector.following, connSelector.pendingRequests]);

  React.useEffect(() => {
    if (!debouncedSearch.trim()) {
      setSearchPeople([]);
      if (selectedView === 0) {
        setShowList([]);
        setEmptyMessage('Type a username above to find people.');
      }
      return;
    }

    let isCurrent = true;
    const performSearch = async () => {
      try {
        setIsSearching(true);
        setSelectedView(0);
        const result = await dispatch(
          GetFriendByUserName({ searchUserName: debouncedSearch.trim() })
        ).unwrap();

        if (!isCurrent) return;
        if (result?.SearchResults?.length > 0) {
          setSearchPeople(result.SearchResults);
          setShowList(result.SearchResults);
          setEmptyMessage('');
        } else {
          setSearchPeople([]);
          setShowList([]);
          setEmptyMessage('No users found matching that username.');
        }
      } catch {
        if (isCurrent) {
          setSearchPeople([]);
          setShowList([]);
          setEmptyMessage('Search failed. Please try again.');
        }
      } finally {
        if (isCurrent) setIsSearching(false);
      }
    };

    performSearch();
    return () => {
      isCurrent = false;
    };
  }, [debouncedSearch, dispatch, selectedView]);

  React.useEffect(() => {
    if (selectedView === 0) {
      setShowList(searchPeople);
      setEmptyMessage(
        searchPeople.length > 0
          ? ''
          : searchParams.trim()
          ? 'No users found matching that username.'
          : 'Type a username above to find people.'
      );
    } else if (selectedView === 1) {
      setShowList(followers);
      setEmptyMessage(followers.length > 0 ? '' : 'You do not have any followers yet.');
    } else if (selectedView === 2) {
      setShowList(following);
      setEmptyMessage(following.length > 0 ? '' : 'You are not following anyone yet.');
    } else if (selectedView === 3) {
      setShowList(pendingRequests);
      setEmptyMessage(
        pendingRequests.length > 0 ? '' : 'No pending connection requests right now.'
      );
    }
  }, [selectedView, searchPeople, followers, following, pendingRequests, searchParams]);

  const handleClearSearch = () => {
    setSearchParams('');
    setSearchPeople([]);
    setSelectedView(1);
  };

  const handleAcceptRequest = async (item) => {
    if (processingId) return;

    try {
      setProcessingId(item.user_id);
      closeSnackbar();
      const res = await dispatch(AcceptRequest({ connection_id: Number(item.user_id) }));
      if (!res.error) {
        setPendingRequests((prev) => prev.filter((p) => p.user_id !== item.user_id));
        setFollowers((prev) => [...prev, item]);
        setSnackbar({ show: true, type: 'success', message: `Connected with @${item.user_name}.` });
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to accept request.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to accept request.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectRequest = async (item) => {
    if (processingId) return;

    try {
      setProcessingId(item.user_id);
      closeSnackbar();
      const res = await dispatch(RejectRequest({ connection_id: item.user_id }));
      if (!res.error) {
        setPendingRequests((prev) => prev.filter((p) => p.user_id !== item.user_id));
        setSnackbar({ show: true, type: 'info', message: 'Request declined.' });
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to decline request.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to decline request.' });
    } finally {
      setProcessingId(null);
    }
  };

  const tabOptions = [
    ...(searchParams ? [{ value: 0, label: 'Results', count: searchPeople.length }] : []),
    { value: 1, label: 'Followers', count: followers.length },
    { value: 2, label: 'Following', count: following.length },
    { value: 3, label: 'Requests', count: pendingRequests.length },
  ];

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

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-6">
          <ScrollReveal y={10} duration={0.35}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                  Community
                </span>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
                  People
                </h1>
                <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                  Connect with friends and explore public wardrobes.
                </p>
              </div>

              <div className="relative w-full sm:w-80">
                <Search
                  className="w-3.5 h-3.5 stroke-[1.75] absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Search people by username"
                  value={searchParams}
                  onChange={(e) => setSearchParams(e.target.value)}
                  placeholder="Search by username..."
                  className="w-full pl-9 pr-8 py-2 rounded-full bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.08] text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15 transition-all"
                />
                {isSearching ? (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Spinner size="xs" />
                  </span>
                ) : searchParams ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={handleClearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal y={10} delay={0.04} duration={0.35}>
            <div className="flex items-center overflow-x-auto">
              <SegmentedControl
                value={selectedView}
                onChange={setSelectedView}
                options={tabOptions}
              />
            </div>
          </ScrollReveal>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading connections..." />
            </div>
          ) : showList.length > 0 ? (
            <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {showList.map((item, index) => {
                const isProcessing = processingId === item.user_id;
                const staggerDelay = Math.min((index % 4) * 0.04, 0.16);
                const avatarSrc = getAvatarForGender(item.gender);

                return (
                  <ScrollReveal
                    key={item.user_id || index}
                    y={12}
                    delay={staggerDelay}
                    amount={0.08}
                    duration={0.35}
                    className="h-full"
                  >
                    <div className="h-full rounded-3xl border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] dark:hover:border-white/[0.16] bg-white dark:bg-[#161618] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 flex flex-col justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-full border border-black/[0.08] dark:border-white/[0.1] p-0.5 flex-shrink-0 bg-[#F5F5F7] dark:bg-[#232326]">
                          <img
                            src={avatarSrc}
                            alt={item.user_name || 'User'}
                            className="w-full h-full rounded-full object-cover"
                          />
                        </div>

                        <div className="flex flex-col min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate(`/user/${item.user_id}`)}
                            className="text-left font-semibold text-sm sm:text-base text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors cursor-pointer truncate"
                          >
                            @{item.user_name}
                          </button>
                          <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] truncate">
                            {item.first_name && item.last_name
                              ? `${item.first_name} ${item.last_name}`
                              : 'Wardrobe Member'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2">
                        {selectedView !== 3 ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/user/${item.user_id}`)}
                            className="w-full inline-flex items-center justify-between px-4 py-2 rounded-full text-xs font-medium bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                          >
                            <span>View Profile</span>
                            <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 w-full">
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleAcceptRequest(item)}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full text-xs font-medium text-white bg-[#1D1D1F] hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Spinner size="xs" color="currentColor" />
                              ) : (
                                <>
                                  <Check className="w-3 h-3 stroke-[2.25]" aria-hidden="true" />
                                  <span>Accept</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleRejectRequest(item)}
                              className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/15 transition-all cursor-pointer disabled:opacity-50"
                            >
                              <span>Decline</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No connections"
              description={emptyMessage || 'No people in this view.'}
              actionLabel={selectedView !== 0 ? 'Find People' : undefined}
              onAction={selectedView !== 0 ? () => setSelectedView(0) : undefined}
            />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedConnections = Auth_Guard(Connections);
export default ProtectedConnections;
