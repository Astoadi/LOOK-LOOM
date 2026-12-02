import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Plus,
  Heart,
  Trash2,
  Pencil,
  Check,
  X,
  ArrowRight,
} from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import SegmentedControl from '../components/SegmentedControl.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import {
  change_favorite_status,
  delete_dress,
  edit_dress_name,
  get_favorite_user_categories,
  get_user_dress,
} from '../redux/actions/dress';

function Dresses() {
  const dispatch = useDispatch();
  const dressSelector = useSelector((state) => state.dress);
  const navigate = useNavigate();

  const [selectedView, setSelectedView] = React.useState(0);
  const [userDresses, setUserDresses] = React.useState([]);
  const [favUserDresses, setFavUserDresses] = React.useState([]);
  const [displayDresses, setDisplayDresses] = React.useState([]);

  const [loading, setLoading] = React.useState(true);
  const [emptyMessage, setEmptyMessage] = React.useState('');

  const [editingDressId, setEditingDressId] = React.useState(null);
  const [newDressName, setNewDressName] = React.useState('');
  const [isRenaming, setIsRenaming] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState(null);
  const [deletingId, setDeletingId] = React.useState(null);
  const [togglingFavId, setTogglingFavId] = React.useState(null);

  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });
  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    const fetchDresses = async () => {
      try {
        setLoading(true);
        await dispatch(get_user_dress());
        await dispatch(get_favorite_user_categories());
      } catch (e) {
        if (import.meta?.env?.DEV) console.error('Error fetching dresses:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDresses();
  }, [dispatch]);

  React.useEffect(() => {
    setUserDresses(dressSelector.user_dress || []);
    setFavUserDresses(dressSelector.favorite_dress || []);
  }, [dressSelector.user_dress, dressSelector.favorite_dress]);

  React.useEffect(() => {
    if (selectedView === 0) {
      if (userDresses.length > 0) {
        setDisplayDresses(userDresses);
        setEmptyMessage('');
      } else {
        setDisplayDresses([]);
        setEmptyMessage(dressSelector.message || 'No collections created yet.');
      }
    } else {
      if (favUserDresses.length > 0) {
        setDisplayDresses(favUserDresses);
        setEmptyMessage('');
      } else {
        setDisplayDresses([]);
        setEmptyMessage('No favorite collections yet.');
      }
    }
  }, [selectedView, userDresses, favUserDresses, dressSelector.message]);

  const handleStartRename = (dress) => {
    setEditingDressId(dress.outfit_category_id);
    setNewDressName(dress.category_name);
  };

  const handleCancelRename = () => {
    setEditingDressId(null);
    setNewDressName('');
  };

  const handleSaveRename = async (dressId) => {
    if (!newDressName.trim() || isRenaming) return;

    try {
      setIsRenaming(true);
      closeSnackbar();
      const res = await dispatch(
        edit_dress_name({ outfit_category_id: dressId, category_name: newDressName.trim() })
      );
      if (!res.error) {
        const updateList = (list) =>
          list.map((d) =>
            d.outfit_category_id === dressId ? { ...d, category_name: newDressName.trim() } : d
          );
        setUserDresses(updateList);
        setDisplayDresses(updateList);
        setSnackbar({ show: true, type: 'success', message: 'Collection renamed.' });
        handleCancelRename();
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to rename collection.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'An unexpected error occurred.' });
    } finally {
      setIsRenaming(false);
    }
  };

  const handleToggleFavorite = async (dress) => {
    if (togglingFavId) return;

    const newStatus = !dress.is_favorite;
    try {
      setTogglingFavId(dress.outfit_category_id);
      const res = await dispatch(
        change_favorite_status({ outfit_category_id: dress.outfit_category_id, status: newStatus })
      );
      if (!res.error) {
        const updated = userDresses.map((d) =>
          d.outfit_category_id === dress.outfit_category_id ? { ...d, is_favorite: newStatus } : d
        );
        setUserDresses(updated);
        setFavUserDresses(updated.filter((d) => d.is_favorite));
        setDisplayDresses(selectedView === 0 ? updated : updated.filter((d) => d.is_favorite));
      }
    } catch (e) {
      if (import.meta?.env?.DEV) console.error(e);
    } finally {
      setTogglingFavId(null);
    }
  };

  const handleConfirmDelete = async () => {
    const dressId = confirmDeleteId;
    if (!dressId || deletingId) return;

    try {
      setDeletingId(dressId);
      closeSnackbar();
      const res = await dispatch(delete_dress({ outfit_category_id: dressId }));
      if (!res.error) {
        setUserDresses((prev) => prev.filter((d) => d.outfit_category_id !== dressId));
        setFavUserDresses((prev) => prev.filter((d) => d.outfit_category_id !== dressId));
        setDisplayDresses((prev) => prev.filter((d) => d.outfit_category_id !== dressId));
        setConfirmDeleteId(null);
        setSnackbar({ show: true, type: 'success', message: 'Collection removed.' });
        await dispatch(get_user_dress());
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to delete collection.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to delete collection.' });
    } finally {
      setDeletingId(null);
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
        title="Delete Collection?"
        description="This removes the collection grouping. Your individual outfits remain safe in your wardrobe."
        confirmLabel="Delete"
        loading={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-6">
          {/* Header */}
          <ScrollReveal y={10} duration={0.35}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                  Ensembles
                </span>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
                  Collections
                </h1>
                <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                  Group outfits into curated looks for daily rotation and occasions.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/outfits')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer w-fit active:scale-[0.98]"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                <span>New Collection</span>
              </button>
            </div>
          </ScrollReveal>

          {/* Filter Bar */}
          <ScrollReveal y={10} delay={0.04} duration={0.35}>
            <div className="flex items-center">
              <SegmentedControl
                value={selectedView}
                onChange={setSelectedView}
                options={[
                  { value: 0, label: 'All Collections', count: userDresses.length },
                  { value: 1, label: 'Favorites', count: favUserDresses.length },
                ]}
              />
            </div>
          </ScrollReveal>

          {/* Grid */}
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading collections..." />
            </div>
          ) : displayDresses.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayDresses.map((dress, index) => {
                const isEditing = editingDressId === dress.outfit_category_id;
                const isTogglingFav = togglingFavId === dress.outfit_category_id;
                const staggerDelay = Math.min((index % 4) * 0.04, 0.16);

                return (
                  <ScrollReveal
                    key={dress.outfit_category_id}
                    y={12}
                    delay={staggerDelay}
                    amount={0.08}
                    duration={0.35}
                    className="h-full"
                  >
                    <div className="h-full group rounded-3xl border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] dark:hover:border-white/[0.16] bg-white dark:bg-[#161618] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 flex flex-col justify-between gap-5">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7]">
                          <Layers className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isTogglingFav}
                            aria-label={dress.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                            onClick={() => handleToggleFavorite(dress)}
                            className="p-2 rounded-full text-[#6E6E73] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isTogglingFav ? (
                              <Spinner size="xs" />
                            ) : (
                              <Heart
                                className={`w-3.5 h-3.5 stroke-[1.75] ${
                                  dress.is_favorite ? 'fill-rose-500 text-rose-500' : ''
                                }`}
                                aria-hidden="true"
                              />
                            )}
                          </button>

                          <button
                            type="button"
                            aria-label="Delete collection"
                            onClick={() => setConfirmDeleteId(dress.outfit_category_id)}
                            className="p-2 rounded-full text-[#6E6E73] hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div>
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              aria-label="Rename collection"
                              value={newDressName}
                              onChange={(e) => setNewDressName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(dress.outfit_category_id);
                                if (e.key === 'Escape') handleCancelRename();
                              }}
                              disabled={isRenaming}
                              className="flex-1 min-w-0 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.1] dark:border-white/[0.1] px-2.5 py-1.5 text-xs sm:text-sm outline-none focus:border-[#0071E3]"
                              autoFocus
                            />
                            <button
                              type="button"
                              aria-label="Save name"
                              disabled={isRenaming}
                              onClick={() => handleSaveRename(dress.outfit_category_id)}
                              className="p-1.5 rounded-full bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F] cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label="Cancel rename"
                              disabled={isRenaming}
                              onClick={handleCancelRename}
                              className="p-1.5 rounded-full text-[#6E6E73] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="font-semibold text-base tracking-tight truncate">
                              {dress.category_name}
                            </h2>
                            <button
                              type="button"
                              aria-label="Rename collection"
                              onClick={() => handleStartRename(dress)}
                              className="p-1.5 rounded-full text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
                            >
                              <Pencil className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/dresses/${dress.outfit_category_id}`)}
                        className="w-full inline-flex items-center justify-between px-4 py-2 rounded-full text-xs font-medium bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors cursor-pointer"
                      >
                        <span>Open Collection</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Layers}
              title={selectedView === 0 ? 'No collections yet' : 'No favorite collections'}
              description={emptyMessage}
              actionLabel={selectedView === 0 ? 'Create Collection' : undefined}
              onAction={selectedView === 0 ? () => navigate('/outfits') : undefined}
            />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedDresses = Auth_Guard(Dresses);
export default ProtectedDresses;
