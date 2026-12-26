import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Search, X, Plus, Heart, Trash2, Check, Shirt, Layers } from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import OutfitImage from '../components/OutfitImage.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import { useDebounce } from '../hooks/useDebounce';
import {
  delete_outfit,
  get_favorite_outfits,
  get_outfit,
  get_outfit_by_body_name,
  change_favorite_status,
} from '../redux/actions/outfits';
import { create_category } from '../redux/actions/dress';

function Outfits() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const outfitSelector = useSelector((state) => state.outfit);

  const [outfitListTab, setOutfitListTab] = React.useState('all');
  const [washFilter, setWashFilter] = React.useState('all');
  const [userOutfits, setUserOutfits] = React.useState([]);
  const [favUserOutfits, setFavUserOutfits] = React.useState([]);
  const [displayOutfits, setDisplayOutfits] = React.useState([]);

  const [loading, setLoading] = React.useState(true);
  const [emptyMessage, setEmptyMessage] = React.useState('');
  const [inCDMode, setInCDMode] = React.useState(false);

  const [searchParams, setSearchParams] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const debouncedSearch = useDebounce(searchParams, 350);

  const [dressName, setDressName] = React.useState('');
  const [outfitIds, setOutfitIds] = React.useState([]);
  const [isCreatingDress, setIsCreatingDress] = React.useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = React.useState(null);
  const [deletingId, setDeletingId] = React.useState(null);
  const [togglingFavId, setTogglingFavId] = React.useState(null);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });
  const searchInputRef = React.useRef(null);
  const dressInputRef = React.useRef(null);

  React.useEffect(() => {
    if (inCDMode) {
      setTimeout(() => dressInputRef.current?.focus(), 20);
    }
  }, [inCDMode]);

  const visibleOutfits = React.useMemo(
    () =>
      displayOutfits.filter((item) => {
        if (washFilter === 'clean') return Boolean(item.is_active);
        if (washFilter === 'laundry') return !item.is_active;
        return true;
      }),
    [displayOutfits, washFilter]
  );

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

  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    const fetchOutfits = async () => {
      try {
        setLoading(true);
        await dispatch(get_outfit());
        await dispatch(get_favorite_outfits());
      } catch (e) {
        if (import.meta?.env?.DEV) console.error('Error fetching outfits:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchOutfits();
  }, [dispatch]);

  React.useEffect(() => {
    setUserOutfits(outfitSelector.user_outfits || []);
    setFavUserOutfits(outfitSelector.favorite_outfits || []);
  }, [outfitSelector.user_outfits, outfitSelector.favorite_outfits]);

  React.useEffect(() => {
    if (searchParams.trim()) return;
    if (outfitListTab === 'all') {
      if (userOutfits.length > 0) {
        setDisplayOutfits(userOutfits);
        setEmptyMessage('');
      } else {
        setDisplayOutfits([]);
        setEmptyMessage(outfitSelector.message || 'No outfits in your wardrobe yet.');
      }
    } else {
      if (favUserOutfits.length > 0) {
        setDisplayOutfits(favUserOutfits);
        setEmptyMessage('');
      } else {
        setDisplayOutfits([]);
        setEmptyMessage('No favorite outfits saved yet.');
      }
    }
  }, [outfitListTab, favUserOutfits, userOutfits, searchParams, outfitSelector.message]);

  React.useEffect(() => {
    if (!debouncedSearch.trim()) return;

    let isCurrent = true;
    const performSearch = async () => {
      try {
        setIsSearching(true);
        const res = await dispatch(get_outfit_by_body_name({ body: debouncedSearch.trim() }));
        if (!isCurrent) return;
        if (res.payload?.outfits?.length > 0) {
          setDisplayOutfits(res.payload.outfits);
          setEmptyMessage('');
        } else {
          setDisplayOutfits([]);
          setEmptyMessage('No outfits found matching your search.');
        }
      } catch {
        if (isCurrent) setEmptyMessage('Search failed. Please try again.');
      } finally {
        if (isCurrent) setIsSearching(false);
      }
    };

    performSearch();
    return () => {
      isCurrent = false;
    };
  }, [debouncedSearch, dispatch]);

  const handleClearSearch = () => {
    setSearchParams('');
    setDisplayOutfits(outfitListTab === 'all' ? userOutfits : favUserOutfits);
    setEmptyMessage('');
  };

  const handleCheckboxChange = (outfitId) => {
    setOutfitIds((prev) =>
      prev.includes(outfitId) ? prev.filter((id) => id !== outfitId) : [...prev, outfitId]
    );
  };

  const handleDressCreation = async () => {
    if (!dressName.trim() || outfitIds.length === 0 || isCreatingDress) return;

    try {
      setIsCreatingDress(true);
      closeSnackbar();
      const res = await dispatch(
        create_category({ dressName: dressName.trim(), outfit_ids: outfitIds })
      );
      const isSuccess = !res.error && (res.type?.endsWith('/fulfilled') ?? false);

      if (isSuccess) {
        setSnackbar({
          show: true,
          type: 'success',
          message: res.payload?.message || 'Collection created.',
        });
        setInCDMode(false);
        setOutfitIds([]);
        setDressName('');
        setTimeout(() => navigate('/dresses'), 700);
      } else {
        setSnackbar({
          show: true,
          type: 'error',
          message: res.payload?.message || 'Failed to create collection.',
        });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'An unexpected error occurred.' });
    } finally {
      setIsCreatingDress(false);
    }
  };

  const handleConfirmDelete = async () => {
    const outfitId = confirmDeleteId;
    if (!outfitId || deletingId) return;

    try {
      setDeletingId(outfitId);
      closeSnackbar();
      const res = await dispatch(delete_outfit({ outfit_id: outfitId }));
      const isSuccess = !res.error && (res.type?.endsWith('/fulfilled') ?? false);

      if (isSuccess) {
        setSnackbar({ show: true, type: 'success', message: 'Outfit removed.' });
        setUserOutfits((prev) => prev.filter((uo) => uo.outfit_id !== outfitId));
        setFavUserOutfits((prev) => prev.filter((uo) => uo.outfit_id !== outfitId));
        setDisplayOutfits((prev) => prev.filter((uo) => uo.outfit_id !== outfitId));
        setConfirmDeleteId(null);
        await dispatch(get_outfit());
        await dispatch(get_favorite_outfits());
      } else {
        setSnackbar({
          show: true,
          type: 'error',
          message: res.payload?.message || 'Failed to delete outfit.',
        });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to delete outfit.' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleFavorite = async (outfit) => {
    if (togglingFavId) return;

    const newFavStatus = !outfit.is_favorite;
    try {
      setTogglingFavId(outfit.outfit_id);
      const res = await dispatch(
        change_favorite_status({ status: newFavStatus, outfit_id: outfit.outfit_id })
      );
      if (!res.error) {
        const updateOutfitList = (list) =>
          list.map((item) =>
            item.outfit_id === outfit.outfit_id ? { ...item, is_favorite: newFavStatus } : item
          );
        setUserOutfits(updateOutfitList);
        setDisplayOutfits(updateOutfitList);
        await dispatch(get_favorite_outfits());
      }
    } catch (e) {
      if (import.meta?.env?.DEV) console.error(e);
    } finally {
      setTogglingFavId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans flex flex-col justify-between transition-colors duration-150">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete outfit"
        description="This will permanently remove this outfit from your wardrobe."
        confirmLabel="Delete"
        loading={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <div>
        <Navbar />

        <main id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 outline-none">
          <ScrollReveal y={8} duration={0.32} className="flex flex-col gap-6">
            {/* Header & Search */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-medium text-[#1f1b16] dark:text-[#efe9de]">
                  Outfits
                </h1>
                <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1">
                  Browse garments, filter by wash readiness, and combine pieces into collections
                </p>
              </div>

              <div className="relative w-full md:w-72 sm:w-80">
                <Search
                  className="w-4 h-4 stroke-[1.5] absolute left-3 top-1/2 -translate-y-1/2 text-[#686056] dark:text-[#9d968b] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  aria-label="Search outfits"
                  value={searchParams}
                  onChange={(e) => setSearchParams(e.target.value)}
                  placeholder="Search outfits"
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

            {/* Controls Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <SegmentedControl
                  value={outfitListTab}
                  onChange={(val) => {
                    setOutfitListTab(val);
                    if (searchParams) setSearchParams('');
                  }}
                  options={[
                    { value: 'all', label: 'All outfits', count: userOutfits.length },
                    { value: 'favorites', label: 'Favorites', count: favUserOutfits.length },
                  ]}
                />

                <div
                  role="group"
                  aria-label="Wash status filter"
                  className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#efe9df]/70 dark:bg-[#262421]/70 border border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.08]"
                >
                  {[
                    { value: 'all', label: 'All status' },
                    { value: 'clean', label: 'Clean' },
                    { value: 'laundry', label: 'In laundry' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setWashFilter(opt.value)}
                      aria-pressed={washFilter === opt.value}
                      className={`h-8 px-2.5 sm:px-3 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                        washFilter === opt.value
                          ? 'bg-[#fdfbf7] dark:bg-[#1c1a18] text-[#1f1b16] dark:text-[#efe9de] shadow-[0_1px_2px_rgba(31,27,22,0.06)] dark:shadow-none'
                          : 'text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setInCDMode((prev) => !prev);
                  if (inCDMode) {
                    setOutfitIds([]);
                    setDressName('');
                  }
                }}
                className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer select-none w-fit ${
                  inCDMode
                    ? 'bg-[#efe9df] dark:bg-[#262421] text-[#1f1b16] dark:text-[#efe9de] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08]'
                    : 'bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white'
                }`}
              >
                {inCDMode ? (
                  <>
                    <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Cancel selection</span>
                  </>
                ) : (
                  <>
                    <Layers className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>New collection</span>
                  </>
                )}
              </button>
            </div>

            {/* Collection Creation Bar */}
            {inCDMode && (
              <div className="rounded-2xl p-4 bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1">
                  <input
                    ref={dressInputRef}
                    type="text"
                    aria-label="Collection name"
                    value={dressName}
                    onChange={(e) => setDressName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && dressName.trim() && outfitIds.length > 0) {
                        handleDressCreation();
                      }
                      if (e.key === 'Escape') {
                        setInCDMode(false);
                        setOutfitIds([]);
                        setDressName('');
                      }
                    }}
                    placeholder="Collection name (click outfits below to include)"
                    className="w-full h-9 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] px-3 text-sm text-[#1f1b16] dark:text-[#efe9de] placeholder:text-[#686056] dark:placeholder:text-[#9d968b] outline-none focus:border-[#b54720] dark:focus:border-[#d97745]"
                  />
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="font-mono-tabular text-xs text-[#5e554a] dark:text-[#b3aca0]">
                    {outfitIds.length} selected
                  </span>
                  <button
                    type="button"
                    disabled={!dressName.trim() || outfitIds.length === 0 || isCreatingDress}
                    onClick={handleDressCreation}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium bg-[#b54720] text-[#fdfbf7] hover:bg-[#9b3b19] dark:bg-[#d97745] dark:text-[#161513] dark:hover:bg-[#e38656] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
                  >
                    {isCreatingDress ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Creating</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        <span>Save collection</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Outfits Grid */}
            {loading ? (
              <SkeletonGrid variant="outfits" count={8} />
            ) : visibleOutfits.length > 0 ? (
              <div className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleOutfits.map((uo) => {
                  const isSelected = outfitIds.includes(uo.outfit_id);
                  const isTogglingFav = togglingFavId === uo.outfit_id;

                  return (
                    <div
                      key={uo.outfit_id}
                      onClick={() => {
                        if (inCDMode) handleCheckboxChange(uo.outfit_id);
                      }}
                      className={`card-auto-render group h-full rounded-2xl atelier-card overflow-hidden transition-[transform,border-color] duration-200 hover:-translate-y-0.5 flex flex-col ${
                        inCDMode ? 'cursor-pointer' : ''
                      } ${
                        isSelected
                          ? '!border-[#b54720] dark:!border-[#d97745] ring-2 ring-[#b54720]/20 dark:ring-[#d97745]/20'
                          : 'hover:!border-[#1f1b16]/[0.18] dark:hover:!border-[#efe9de]/[0.2]'
                      }`}
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden">
                        <OutfitImage
                          src={uo.image_url}
                          alt={uo.body || 'Outfit'}
                          onClick={() => {
                            if (!inCDMode) navigate(`/outfits/${uo.outfit_id}`);
                          }}
                        />

                        {/* Status Tag */}
                        <div className="absolute top-3 left-3 pointer-events-none">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#fdfbf7]/90 dark:bg-[#161513]/85 text-[#1f1b16] dark:text-[#efe9de] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.12] backdrop-blur-sm">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                uo.is_active
                                  ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                                  : 'bg-amber-600 dark:bg-amber-400'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{uo.is_active ? 'Clean' : 'In laundry'}</span>
                          </span>
                        </div>

                        {/* Selection or Quick Actions */}
                        {inCDMode ? (
                          <div
                            className={`absolute top-3 right-3 w-6 h-6 rounded-md flex items-center justify-center border transition-colors duration-150 ${
                              isSelected
                                ? 'bg-[#b54720] border-[#b54720] dark:bg-[#d97745] dark:border-[#d97745] text-white'
                                : 'bg-[#161513]/40 border-white/60 text-transparent backdrop-blur-sm'
                            }`}
                          >
                            <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                          </div>
                        ) : (
                          <div className="absolute top-3 right-3 flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isTogglingFav}
                              aria-label={uo.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleFavorite(uo);
                              }}
                              className={`w-8 h-8 rounded-lg bg-[#fdfbf7]/90 dark:bg-[#161513]/80 backdrop-blur-sm border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.12] flex items-center justify-center text-[#5e554a] dark:text-[#aaa398] hover:text-[#1f1b16] dark:hover:text-[#efe9de] transition-[opacity,colors] duration-150 cursor-pointer ${
                                uo.is_favorite
                                  ? 'opacity-100'
                                  : '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100'
                              }`}
                            >
                              {isTogglingFav ? (
                                <Spinner size="xs" />
                              ) : (
                                <Heart
                                  className={`w-4 h-4 stroke-[1.5] ${
                                    uo.is_favorite ? 'fill-[#dc2626] text-[#dc2626] dark:fill-[#e5484d] dark:text-[#e5484d]' : ''
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                            </button>

                            <button
                              type="button"
                              aria-label="Delete outfit"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(uo.outfit_id);
                              }}
                              className="w-8 h-8 rounded-lg bg-[#fdfbf7]/90 dark:bg-[#161513]/80 backdrop-blur-sm border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.12] flex items-center justify-center text-[#5e554a] hover:text-[#dc2626] dark:text-[#aaa398] dark:hover:text-[#e5484d] transition-[opacity,colors] duration-150 cursor-pointer [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
                            >
                              <Trash2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="p-4 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            if (inCDMode) return;
                            e.stopPropagation();
                            navigate(`/outfits/${uo.outfit_id}`);
                          }}
                          className="text-left text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] truncate hover:text-[#b54720] dark:hover:text-[#d97745] transition-colors duration-150 cursor-pointer flex-1"
                        >
                          {uo.body || 'Untitled outfit'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : displayOutfits.length > 0 && visibleOutfits.length === 0 ? (
              <EmptyState
                icon={Shirt}
                title={washFilter === 'clean' ? 'No clean outfits in this view' : 'No outfits in laundry'}
                description="Switch the wash filter to view the other garments."
                actionLabel="Show all status"
                onAction={() => setWashFilter('all')}
              />
            ) : (
              <EmptyState
                icon={Shirt}
                title={searchParams ? 'No matching outfits' : 'No outfits yet'}
                description={emptyMessage || 'Add your first outfit from the Studio.'}
                actionLabel={!searchParams && outfitListTab === 'all' ? 'Add outfit' : undefined}
                onAction={!searchParams && outfitListTab === 'all' ? () => navigate('/home') : undefined}
              />
            )}
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedOutfits = Auth_Guard(Outfits);
export default ProtectedOutfits;
