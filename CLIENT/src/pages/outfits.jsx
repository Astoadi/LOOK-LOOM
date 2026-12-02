import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Plus,
  Heart,
  Trash2,
  Check,
  Shirt,
  Layers,
} from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import OutfitImage from '../components/OutfitImage.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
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
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B0B0D] text-[#1D1D1F] dark:text-[#F5F5F7] font-sans flex flex-col justify-between transition-colors duration-200">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete Outfit?"
        description="This will permanently remove this outfit from your wardrobe."
        confirmLabel="Delete"
        loading={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-6">
          {/* Header & Search */}
          <ScrollReveal y={10} duration={0.35}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                  Wardrobe
                </span>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
                  Outfits
                </h1>
                <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                  Browse, favorite, and group garments into collections.
                </p>
              </div>

              <div className="relative w-full md:w-72 sm:w-80">
                <Search
                  className="w-3.5 h-3.5 stroke-[1.75] absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Search outfits"
                  value={searchParams}
                  onChange={(e) => setSearchParams(e.target.value)}
                  placeholder="Search outfits..."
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

          {/* Controls Bar */}
          <ScrollReveal y={10} delay={0.04} duration={0.35}>
            <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <SegmentedControl
                value={outfitListTab}
                onChange={(val) => {
                  setOutfitListTab(val);
                  if (searchParams) setSearchParams('');
                }}
                options={[
                  { value: 'all', label: 'All Outfits', count: userOutfits.length },
                  { value: 'favorites', label: 'Favorites', count: favUserOutfits.length },
                ]}
              />

              <button
                type="button"
                onClick={() => {
                  setInCDMode((prev) => !prev);
                  if (inCDMode) {
                    setOutfitIds([]);
                    setDressName('');
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer select-none active:scale-[0.98] ${
                  inCDMode
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-[#1D1D1F] dark:text-[#F5F5F7]'
                    : 'bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white'
                }`}
              >
                {inCDMode ? (
                  <>
                    <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                    <span>Cancel Selection</span>
                  </>
                ) : (
                  <>
                    <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>New Collection</span>
                  </>
                )}
              </button>
            </div>
          </ScrollReveal>

          {/* Collection Creation Bar */}
          {inCDMode && (
            <ScrollReveal y={8} duration={0.25}>
              <div className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#161618] border border-black/[0.08] dark:border-white/[0.1] shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1">
                  <input
                    type="text"
                    aria-label="Collection name"
                    value={dressName}
                    onChange={(e) => setDressName(e.target.value)}
                    placeholder="Collection name (e.g., Summer Linen, Workwear)..."
                    className="w-full rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.08] px-3.5 py-2 text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                    {outfitIds.length} selected
                  </span>
                  <button
                    type="button"
                    disabled={!dressName.trim() || outfitIds.length === 0 || isCreatingDress}
                    onClick={handleDressCreation}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    {isCreatingDress ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                        <span>Create Collection</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* Outfits Grid */}
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading wardrobe..." />
            </div>
          ) : displayOutfits.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayOutfits.map((uo, index) => {
                const isSelected = outfitIds.includes(uo.outfit_id);
                const isTogglingFav = togglingFavId === uo.outfit_id;
                const staggerDelay = Math.min((index % 4) * 0.04, 0.16);

                return (
                  <ScrollReveal
                    key={uo.outfit_id}
                    y={12}
                    delay={staggerDelay}
                    amount={0.08}
                    duration={0.35}
                    className="h-full"
                  >
                    <div
                      onClick={() => {
                        if (inCDMode) handleCheckboxChange(uo.outfit_id);
                      }}
                      className={`h-full group rounded-3xl border bg-white dark:bg-[#161618] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 flex flex-col ${
                        inCDMode ? 'cursor-pointer' : ''
                      } ${
                        isSelected
                          ? 'border-[#0071E3] ring-2 ring-[#0071E3]/25'
                          : 'border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] dark:hover:border-white/[0.16]'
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

                        {/* Status Pill */}
                        <div className="absolute top-3 left-3 pointer-events-none">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium backdrop-blur-md border ${
                              uo.is_active
                                ? 'bg-white/85 dark:bg-black/65 text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.08] dark:border-white/[0.12]'
                                : 'bg-amber-500/90 text-white border-amber-400/40'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                uo.is_active ? 'bg-emerald-500' : 'bg-white'
                              }`}
                            />
                            <span>{uo.is_active ? 'Clean' : 'Laundry'}</span>
                          </span>
                        </div>

                        {/* Selection Indicator or Quick Actions */}
                        {inCDMode ? (
                          <div
                            className={`absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                              isSelected
                                ? 'bg-[#0071E3] border-[#0071E3] text-white'
                                : 'bg-black/35 border-white/60 text-transparent backdrop-blur-md'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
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
                              className="w-8 h-8 rounded-full bg-white/85 dark:bg-black/60 backdrop-blur-md border border-black/[0.08] dark:border-white/[0.12] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7] hover:scale-105 transition-transform cursor-pointer"
                            >
                              {isTogglingFav ? (
                                <Spinner size="xs" />
                              ) : (
                                <Heart
                                  className={`w-3.5 h-3.5 stroke-[1.75] ${
                                    uo.is_favorite ? 'fill-rose-500 text-rose-500' : ''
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
                              className="w-8 h-8 rounded-full bg-white/85 dark:bg-black/60 backdrop-blur-md border border-black/[0.08] dark:border-white/[0.12] flex items-center justify-center text-[#6E6E73] hover:text-rose-600 dark:text-[#A1A1A6] dark:hover:text-rose-400 hover:scale-105 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
                          className="text-left text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors cursor-pointer flex-1"
                        >
                          {uo.body || 'Untitled Outfit'}
                        </button>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Shirt}
              title={searchParams ? 'No matching outfits' : 'No outfits yet'}
              description={emptyMessage || 'Add your first outfit from the Studio dashboard.'}
              actionLabel={!searchParams && outfitListTab === 'all' ? 'Add Outfit' : undefined}
              onAction={!searchParams && outfitListTab === 'all' ? () => navigate('/home') : undefined}
            />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedOutfits = Auth_Guard(Outfits);
export default ProtectedOutfits;
