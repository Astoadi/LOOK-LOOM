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
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import { useDebounce } from '../hooks/useDebounce';
import {
  AcceptRequest,
  CancelSentRequest,
  GetFollowing,
  GetFriendByUserName,
  GetMyIncomingRequests,
  GetMySentRequests,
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
  const [sentRequests, setSentRequests] = React.useState([]);

  const [searchParams, setSearchParams] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchPeople, setSearchPeople] = React.useState([]);

  const [selectedView, setSelectedView] = React.useState(1);
  const [showList, setShowList] = React.useState([]);
  const [emptyMessage, setEmptyMessage] = React.useState('');
  const [loading, setLoading] = React.useState(true);

  const [processingId, setProcessingId] = React.useState(null);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });
  const searchInputRef = React.useRef(null);

  React.useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const debouncedSearch = useDebounce(searchParams, 350);
  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        await Promise.allSettled([
          dispatch(GetFollowing()),
          dispatch(getFollowers()),
          dispatch(GetMyIncomingRequests()),
          dispatch(GetMySentRequests()),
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
    setSentRequests(connSelector.sentRequests || []);
  }, [
    connSelector.followers,
    connSelector.following,
    connSelector.pendingRequests,
    connSelector.sentRequests,
  ]);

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
    } else if (selectedView === 4) {
      setShowList(sentRequests);
      setEmptyMessage(
        sentRequests.length > 0 ? '' : 'You have not sent any pending requests.'
      );
    }
  }, [
    selectedView,
    searchPeople,
    followers,
    following,
    pendingRequests,
    sentRequests,
    searchParams,
  ]);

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

  const handleCancelSentRequest = async (item) => {
    if (processingId) return;

    try {
      setProcessingId(item.user_id);
      closeSnackbar();
      const res = await dispatch(CancelSentRequest({ connection_id: item.user_id }));
      if (!res.error) {
        setSentRequests((prev) => prev.filter((p) => p.user_id !== item.user_id));
        setSnackbar({ show: true, type: 'info', message: `Cancelled request to @${item.user_name}.` });
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to cancel request.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to cancel request.' });
    } finally {
      setProcessingId(null);
    }
  };

  const tabOptions = [
    ...(searchParams ? [{ value: 0, label: 'Results', count: searchPeople.length }] : []),
    { value: 1, label: 'Followers', count: followers.length },
    { value: 2, label: 'Following', count: following.length },
    { value: 3, label: 'Requests', count: pendingRequests.length },
    { value: 4, label: 'Sent', count: sentRequests.length },
  ];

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

        <main id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 outline-none">
          <ScrollReveal y={8} duration={0.32} className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-medium">People</h1>
                <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1">
                  Connect with friends, review requests, and view public wardrobes
                </p>
              </div>

              <div className="relative w-full sm:w-80">
                <Search
                  className="w-4 h-4 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  aria-label="Search people by username"
                  value={searchParams}
                  onChange={(e) => setSearchParams(e.target.value)}
                  placeholder="Search by username"
                  className="w-full h-9 pl-9 pr-9 rounded-lg bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] text-sm text-[#1f1b16] dark:text-[#efe9de] placeholder:text-[#686056] dark:placeholder:text-[#9d968b] outline-none focus:border-[#b54720] dark:focus:border-[#d97745] transition-colors duration-150"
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
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#686056] hover:text-[#1f1b16] dark:text-[#9d968b] dark:hover:text-[#efe9de] p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none hidden sm:inline-flex items-center justify-center w-5 h-5 rounded border border-[#1f1b16]/[0.12] dark:border-[#efe9de]/[0.12] bg-[#efe9df] dark:bg-[#262421] font-mono-tabular text-[11px] text-[#686056] dark:text-[#9d968b] absolute right-2.5 top-1/2 -translate-y-1/2">
                    /
                  </kbd>
                )}
              </div>
            </div>

            <div className="flex items-center overflow-x-auto">
              <SegmentedControl
                value={selectedView}
                onChange={setSelectedView}
                options={tabOptions}
              />
            </div>

            {loading ? (
              <SkeletonGrid variant="people" count={8} />
            ) : showList.length > 0 ? (
              <div className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {showList.map((item, index) => {
                  const isProcessing = processingId === item.user_id;
                  const avatarSrc = getAvatarForGender(item.gender);

                  return (
                    <div
                      key={item.user_id || index}
                      className="h-full rounded-2xl atelier-card hover:!border-[#1f1b16]/[0.18] dark:hover:!border-[#efe9de]/[0.2] hover:-translate-y-0.5 p-5 transition-[transform,border-color] duration-200 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-full border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.1] p-0.5 shrink-0 bg-[#efe9df] dark:bg-[#262421]">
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
                            className="text-left font-medium text-sm sm:text-base text-[#1f1b16] dark:text-[#efe9de] hover:text-[#b54720] dark:hover:text-[#d97745] transition-colors duration-150 cursor-pointer truncate"
                          >
                            @{item.user_name}
                          </button>
                          <span className="text-xs text-[#5e554a] dark:text-[#b3aca0] truncate">
                            {item.first_name && item.last_name
                              ? `${item.first_name} ${item.last_name}`
                              : 'Wardrobe member'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.06] flex items-center justify-between gap-2">
                        {selectedView === 3 ? (
                          <div className="flex items-center gap-2 w-full">
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleAcceptRequest(item)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Spinner size="xs" color="currentColor" />
                              ) : (
                                <>
                                  <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                                  <span>Accept</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleRejectRequest(item)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium text-[#dc2626] dark:text-[#e5484d] bg-[#dc2626]/10 hover:bg-[#dc2626]/15 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                            >
                              <span>Decline</span>
                            </button>
                          </div>
                        ) : selectedView === 4 ? (
                          <div className="flex items-center gap-2 w-full">
                            <button
                              type="button"
                              onClick={() => navigate(`/user/${item.user_id}`)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] transition-colors duration-150 cursor-pointer"
                            >
                              <span>View profile</span>
                            </button>
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleCancelSentRequest(item)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium text-[#dc2626] dark:text-[#e5484d] bg-[#dc2626]/10 hover:bg-[#dc2626]/15 transition-colors duration-150 cursor-pointer disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Spinner size="xs" color="currentColor" />
                              ) : (
                                <span>Cancel</span>
                              )}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate(`/user/${item.user_id}`)}
                            className="w-full inline-flex items-center justify-between h-9 px-3.5 rounded-lg text-sm font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] transition-colors duration-150 cursor-pointer"
                          >
                            <span>View profile</span>
                            <ArrowRight className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title={selectedView === 0 ? 'Search members' : 'No connections in this view'}
                description={emptyMessage || 'Search by username to connect with friends.'}
                actionLabel={selectedView !== 0 ? 'Search by username' : undefined}
                onAction={
                  selectedView !== 0
                    ? () => {
                        setSelectedView(0);
                        searchInputRef.current?.focus();
                      }
                    : undefined
                }
              />
            )}
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedConnections = Auth_Guard(Connections);
export default ProtectedConnections;
