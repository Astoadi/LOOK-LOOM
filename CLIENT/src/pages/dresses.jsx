import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Layers, Plus, Heart, Trash2, Pencil, Check, X, ArrowRight } from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import SegmentedControl from '../components/SegmentedControl.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import SkeletonGrid from '../components/SkeletonGrid.jsx';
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
    <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans flex flex-col justify-between transition-colors duration-150">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete collection"
        description="This removes the collection grouping. Your individual outfits remain safe in your wardrobe."
        confirmLabel="Delete"
        loading={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <div>
        <Navbar />

        <main id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 outline-none">
          <ScrollReveal y={8} duration={0.32} className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-medium">Collections</h1>
                <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1">
                  Open a collection to check garment readiness, set today’s rotation, or schedule an event
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/outfits')}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                <span>Select outfits</span>
              </button>
            </div>

            {/* Filter */}
            <div className="flex items-center">
              <SegmentedControl
                value={selectedView}
                onChange={setSelectedView}
                options={[
                  { value: 0, label: 'All collections', count: userDresses.length },
                  { value: 1, label: 'Favorites', count: favUserDresses.length },
                ]}
              />
            </div>

            {/* Grid */}
            {loading ? (
              <SkeletonGrid variant="cards" count={8} />
            ) : displayDresses.length > 0 ? (
              <div className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {displayDresses.map((dress) => {
                  const isEditing = editingDressId === dress.outfit_category_id;
                  const isTogglingFav = togglingFavId === dress.outfit_category_id;

                  return (
                    <div
                      key={dress.outfit_category_id}
                      className="h-full rounded-2xl atelier-card hover:!border-[#1f1b16]/[0.18] dark:hover:!border-[#efe9de]/[0.2] hover:-translate-y-0.5 p-5 transition-[transform,border-color] duration-200 flex flex-col justify-between gap-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-9 h-9 rounded-lg bg-[#efe9df] dark:bg-[#262421] border border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.06] flex items-center justify-center text-[#686056] dark:text-[#9d968b]">
                          <Layers className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isTogglingFav}
                            aria-label={dress.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                            onClick={() => handleToggleFavorite(dress)}
                            className="p-2 rounded-lg text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer disabled:opacity-50"
                          >
                            {isTogglingFav ? (
                              <Spinner size="xs" />
                            ) : (
                              <Heart
                                className={`w-4 h-4 stroke-[1.5] ${
                                  dress.is_favorite ? 'fill-[#dc2626] text-[#dc2626] dark:fill-[#e5484d] dark:text-[#e5484d]' : ''
                                }`}
                                aria-hidden="true"
                              />
                            )}
                          </button>

                          <button
                            type="button"
                            aria-label="Delete collection"
                            onClick={() => setConfirmDeleteId(dress.outfit_category_id)}
                            className="p-2 rounded-lg text-[#686056] dark:text-[#9d968b] hover:text-[#dc2626] dark:hover:text-[#e5484d] hover:bg-[#dc2626]/10 transition-colors duration-150 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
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
                              className="flex-1 min-w-0 h-8 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] px-2.5 text-sm outline-none focus:border-[#b54720] dark:focus:border-[#d97745]"
                              autoFocus
                            />
                            <button
                              type="button"
                              aria-label="Save name"
                              disabled={isRenaming}
                              onClick={() => handleSaveRename(dress.outfit_category_id)}
                              className="p-1.5 rounded-lg bg-[#1f1b16] text-[#fdfbf7] dark:bg-[#efe9de] dark:text-[#161513] cursor-pointer"
                            >
                              <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label="Cancel rename"
                              disabled={isRenaming}
                              onClick={handleCancelRename}
                              className="p-1.5 rounded-lg text-[#686056] dark:text-[#9d968b] hover:bg-[#efe9df] dark:hover:bg-[#262421] cursor-pointer"
                            >
                              <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="font-medium text-base truncate">{dress.category_name}</h2>
                            <button
                              type="button"
                              aria-label="Rename collection"
                              onClick={() => handleStartRename(dress)}
                              className="p-1.5 rounded-lg text-[#686056] dark:text-[#9d968b] hover:text-[#1f1b16] dark:hover:text-[#efe9de] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer shrink-0"
                            >
                              <Pencil className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/dresses/${dress.outfit_category_id}`)}
                        className="w-full inline-flex items-center justify-between h-9 px-3.5 rounded-lg text-sm font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] text-[#1f1b16] dark:text-[#efe9de] transition-colors duration-150 cursor-pointer"
                      >
                        <span>Open collection</span>
                        <ArrowRight className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Layers}
                title={selectedView === 0 ? 'No collections yet' : 'No favorite collections'}
                description={emptyMessage}
                actionLabel={selectedView === 0 ? 'Select outfits' : undefined}
                onAction={selectedView === 0 ? () => navigate('/outfits') : undefined}
              />
            )}
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedDresses = Auth_Guard(Dresses);
export default ProtectedDresses;
