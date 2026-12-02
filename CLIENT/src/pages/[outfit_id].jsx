import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Camera,
  Check,
  Pencil,
  Heart,
  Sparkles,
  Shirt,
} from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import EmptyState from '../components/EmptyState.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import {
  change_favorite_status,
  change_is_active_status,
  get_favorite_outfits,
  get_outfit,
  get_outfit_by_id,
  update_outfit_body,
  update_outfit_image,
} from '../redux/actions/outfits';
import { isValidRouteId, sanitizeImageUrl, validateImageFile } from '../utils/security.js';

function SOutfit() {
  const { outfit_id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const outfitState = useSelector((state) => state.outfit);

  const [currOutfit, setCurrOutfit] = React.useState(null);
  const [emptyMessage, setEmptyMessage] = React.useState('');
  const [pending, setPending] = React.useState(true);

  const [like, setLike] = React.useState(false);
  const [wearable, setWearable] = React.useState(true);
  const [outfitBody, setOutfitBody] = React.useState('');
  const [outfitImage, setOutfitImage] = React.useState('');
  const [newOutfitImage, setNewOutfitImage] = React.useState(null);
  const [newImagePreview, setNewImagePreview] = React.useState(null);

  const [inEditMode, setEditMode] = React.useState(false);
  const [newOutfitBody, setNewOutfitBody] = React.useState('');

  const [isUpdatingImage, setIsUpdatingImage] = React.useState(false);
  const [isUpdatingBody, setIsUpdatingBody] = React.useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });

  const imageInputRef = React.useRef(null);
  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  // Revoke object URL on change or unmount to avoid memory leaks
  React.useEffect(() => {
    return () => {
      if (newImagePreview && newImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(newImagePreview);
      }
    };
  }, [newImagePreview]);

  React.useEffect(() => {
    if (!isValidRouteId(outfit_id)) {
      setPending(false);
      setEmptyMessage('Invalid outfit identifier.');
      return;
    }

    const fetchOutfit = async () => {
      try {
        setPending(true);
        await dispatch(get_outfit_by_id({ outfit_id }));
      } catch (e) {
        if (import.meta?.env?.DEV) console.error(e);
        setEmptyMessage('Failed to load outfit details.');
      } finally {
        setPending(false);
      }
    };
    fetchOutfit();
  }, [dispatch, outfit_id]);

  React.useEffect(() => {
    if (outfitState.outfit) {
      setCurrOutfit(outfitState.outfit);
      setLike(outfitState.outfit.is_favorite);
      setWearable(outfitState.outfit.is_active);
      setOutfitImage(outfitState.outfit.image_url);
      setOutfitBody(outfitState.outfit.body);
    } else if (outfitState.message) {
      setEmptyMessage(outfitState.message);
    }
  }, [outfitState.outfit, outfitState.message]);

  const handleImageFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setSnackbar({ show: true, type: 'error', message: validation.error });
      if (imageInputRef.current) imageInputRef.current.value = '';
      return;
    }

    if (newImagePreview && newImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(newImagePreview);
    }
    setNewOutfitImage(file);
    setNewImagePreview(URL.createObjectURL(file));
  };

  const handleCancelNewImage = () => {
    if (newImagePreview && newImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(newImagePreview);
    }
    setNewOutfitImage(null);
    setNewImagePreview(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const handleOutfitImageUpdation = async () => {
    if (!newOutfitImage || isUpdatingImage) return;

    try {
      setIsUpdatingImage(true);
      closeSnackbar();
      const res = await dispatch(update_outfit_image({ outfit_id, outfit_image: newOutfitImage }));
      if (!res.error) {
        setOutfitImage(newImagePreview);
        setNewOutfitImage(null);
        setNewImagePreview(null);
        if (imageInputRef.current) imageInputRef.current.value = '';
        setSnackbar({ show: true, type: 'success', message: 'Outfit photo updated.' });
        await dispatch(get_outfit());
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to update photo.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'An unexpected error occurred.' });
    } finally {
      setIsUpdatingImage(false);
    }
  };

  const handleOutfitBodyUpdation = async () => {
    if (isUpdatingBody) return;
    if (!newOutfitBody.trim()) {
      setEditMode(false);
      return;
    }

    try {
      setIsUpdatingBody(true);
      closeSnackbar();
      const res = await dispatch(update_outfit_body({ outfit_id, body: newOutfitBody.trim() }));
      if (!res.error) {
        setOutfitBody(newOutfitBody.trim());
        setEditMode(false);
        setNewOutfitBody('');
        setSnackbar({ show: true, type: 'success', message: 'Notes updated.' });
        await dispatch(get_outfit());
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to update description.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to update description.' });
    } finally {
      setIsUpdatingBody(false);
    }
  };

  const handleToggleFavorite = async () => {
    const newStatus = !like;
    try {
      setLike(newStatus);
      await dispatch(change_favorite_status({ status: newStatus, outfit_id }));
      await dispatch(get_outfit());
      await dispatch(get_favorite_outfits());
    } catch (e) {
      if (import.meta?.env?.DEV) console.error(e);
      setLike(!newStatus);
    }
  };

  const handleToggleWearable = async () => {
    if (isUpdatingStatus) return;
    const newWearable = !wearable;

    try {
      setIsUpdatingStatus(true);
      setWearable(newWearable);
      await dispatch(change_is_active_status({ outfit_id, is_active_status: newWearable }));
      setSnackbar({
        show: true,
        type: 'info',
        message: newWearable ? 'Marked as clean and ready to wear.' : 'Marked for laundry.',
      });
      await dispatch(get_outfit());
    } catch {
      setWearable(!newWearable);
      setSnackbar({ show: true, type: 'error', message: 'Failed to update garment status.' });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const resolvedImgSrc = sanitizeImageUrl(newImagePreview || outfitImage || currOutfit?.image_url);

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
          <ScrollReveal y={10} duration={0.3}>
            <button
              type="button"
              onClick={() => navigate('/outfits')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] transition-all cursor-pointer w-fit select-none active:scale-[0.98] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>Back to Outfits</span>
            </button>
          </ScrollReveal>

          {pending ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading outfit..." />
            </div>
          ) : currOutfit ? (
            <ScrollReveal y={14} duration={0.4}>
              <div className="rounded-3xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col md:flex-row">
                {/* Image Showcase */}
                <div className="relative md:w-1/2 min-h-[340px] bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                  {resolvedImgSrc ? (
                    <img
                      className="w-full h-full min-h-[340px] max-h-[540px] object-cover"
                      src={resolvedImgSrc}
                      alt={outfitBody || 'Outfit'}
                      decoding="async"
                    />
                  ) : null}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15 pointer-events-none" />

                  <input
                    ref={imageInputRef}
                    onChange={handleImageFileSelect}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    id="outfit-image-change"
                    className="hidden"
                    disabled={isUpdatingImage}
                  />

                  {!newOutfitImage ? (
                    <label
                      htmlFor="outfit-image-change"
                      className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-white bg-black/55 hover:bg-black/75 border border-white/20 backdrop-blur-md cursor-pointer transition-all active:scale-[0.98]"
                    >
                      <Camera className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>Update Photo</span>
                    </label>
                  ) : (
                    <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-[#1C1C1E]/95 backdrop-blur-xl border border-white/15 flex items-center justify-between gap-2 shadow-xl">
                      <span className="text-xs text-white font-medium truncate">
                        Use this photo?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isUpdatingImage}
                          onClick={handleOutfitImageUpdation}
                          className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#1D1D1F] bg-white hover:bg-zinc-100 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                        >
                          {isUpdatingImage ? (
                            <Spinner size="xs" color="currentColor" />
                          ) : (
                            <Check className="w-3 h-3 stroke-[2.25]" aria-hidden="true" />
                          )}
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          disabled={isUpdatingImage}
                          onClick={handleCancelNewImage}
                          className="px-3 py-1.5 rounded-full text-xs font-medium text-zinc-300 hover:text-white bg-white/10 hover:bg-white/20 cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Details & Controls */}
                <div className="p-6 sm:p-8 md:w-1/2 flex flex-col justify-between gap-6">
                  <div className="flex flex-col gap-5">
                    <div className="flex items-start justify-between gap-3">
                      {!inEditMode ? (
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">
                            {outfitBody || 'Untitled Outfit'}
                          </h1>
                          <button
                            type="button"
                            aria-label="Edit notes"
                            onClick={() => {
                              setNewOutfitBody(outfitBody);
                              setEditMode(true);
                            }}
                            className="p-1.5 rounded-full text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                            title="Edit notes"
                          >
                            <Pencil className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col gap-2.5">
                          <input
                            type="text"
                            aria-label="Edit outfit description"
                            value={newOutfitBody}
                            onChange={(e) => setNewOutfitBody(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleOutfitBodyUpdation();
                              if (e.key === 'Escape') setEditMode(false);
                            }}
                            disabled={isUpdatingBody}
                            className="w-full rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.08] px-3.5 py-2 text-sm outline-none focus:border-[#0071E3]"
                            autoFocus
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isUpdatingBody}
                              onClick={handleOutfitBodyUpdation}
                              className="px-4 py-1.5 rounded-full text-xs font-medium bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F] cursor-pointer disabled:opacity-50"
                            >
                              {isUpdatingBody ? 'Saving...' : 'Save'}
                            </button>
                            <button
                              type="button"
                              disabled={isUpdatingBody}
                              onClick={() => setEditMode(false)}
                              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Readiness Status */}
                    <div className="rounded-2xl p-4 bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            wearable
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          <Sparkles className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold">
                            {wearable ? 'Clean & Ready' : 'In Laundry'}
                          </p>
                          <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6]">
                            {wearable ? 'Available for daily rotation' : 'Needs washing before next wear'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={handleToggleWearable}
                        className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#2C2C2E] border border-black/[0.08] dark:border-white/[0.1] hover:bg-zinc-100 dark:hover:bg-[#3A3A3C] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isUpdatingStatus ? 'Updating...' : wearable ? 'Mark Dirty' : 'Mark Clean'}
                      </button>
                    </div>
                  </div>

                  {/* Favorite Action */}
                  <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                      {like ? 'Saved in Favorites' : 'Save to Favorites'}
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleFavorite}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer active:scale-[0.98] ${
                        like
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
                          : 'bg-[#F5F5F7] dark:bg-[#232326] text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.06] dark:border-white/[0.08]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 stroke-[1.75] ${like ? 'fill-rose-500 text-rose-500' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{like ? 'Favorited' : 'Favorite'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <EmptyState
              icon={Shirt}
              title="Outfit not found"
              description={emptyMessage || 'This outfit may have been removed.'}
              actionLabel="Back to Outfits"
              onAction={() => navigate('/outfits')}
            />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedSOutfit = Auth_Guard(SOutfit);
export default ProtectedSOutfit;
