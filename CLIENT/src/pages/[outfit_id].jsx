import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Camera, Check, Pencil, Heart, Shirt, Maximize2, X, Trash2 } from 'lucide-react';
import { AnimatePresence, motion as Motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ShareButton from '../components/ShareButton.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import { UNSLOP_EASE } from '../hooks/useScrollAnimations.js';
import {
  change_favorite_status,
  change_is_active_status,
  delete_outfit,
  get_favorite_outfits,
  get_outfit,
  get_outfit_by_id,
  update_outfit_body,
  update_outfit_image,
} from '../redux/actions/outfits';
import { isValidRouteId, sanitizeImageUrl, validateImageFile } from '../utils/security.js';
import { compressImageFile } from '../utils/imageCompression.js';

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
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });

  const prefersReduced = useReducedMotion();
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 160, damping: 24, mass: 0.4 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 160, damping: 24, mass: 0.4 });

  React.useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const imageInputRef = React.useRef(null);
  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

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

  const handleImageFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setSnackbar({ show: true, type: 'error', message: validation.error });
      if (imageInputRef.current) imageInputRef.current.value = '';
      return;
    }

    const optimizedFile = await compressImageFile(file);
    if (newImagePreview && newImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(newImagePreview);
    }
    setNewOutfitImage(optimizedFile);
    setNewImagePreview(URL.createObjectURL(optimizedFile));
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
        message: newWearable ? 'Marked clean and available for rotation.' : 'Moved to laundry.',
      });
      await dispatch(get_outfit());
    } catch {
      setWearable(!newWearable);
      setSnackbar({ show: true, type: 'error', message: 'Failed to update wash status.' });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    try {
      setIsDeleting(true);
      const res = await dispatch(delete_outfit({ outfit_id }));
      if (!res.error) {
        setConfirmDeleteOpen(false);
        navigate('/outfits', { replace: true });
      } else {
        setSnackbar({ show: true, type: 'error', message: res.payload?.message || 'Failed to delete outfit.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to delete outfit.' });
    } finally {
      setIsDeleting(false);
    }
  };

  const resolvedImgSrc = sanitizeImageUrl(newImagePreview || outfitImage || currOutfit?.image_url);

  return (
    <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans flex flex-col justify-between transition-colors duration-150">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete outfit"
        description="This permanently removes this garment from your wardrobe."
        confirmLabel="Delete"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      <AnimatePresence>
        {lightboxOpen && resolvedImgSrc && (
          <div
            className="fixed inset-0 z-[260] flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Outfit photo preview"
          >
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setLightboxOpen(false)}
              className="fixed inset-0 bg-[#161513]/85 backdrop-blur-sm cursor-zoom-out"
            />
            <Motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: UNSLOP_EASE }}
              className="relative z-10 max-w-4xl max-h-[88vh] flex items-center justify-center"
            >
              <img
                src={resolvedImgSrc}
                alt={outfitBody || 'Outfit'}
                className="max-h-[88vh] max-w-full rounded-2xl object-contain border border-white/10"
              />
              <button
                type="button"
                aria-label="Close photo preview"
                onClick={() => setLightboxOpen(false)}
                className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#161513]/75 hover:bg-[#161513] text-[#efe9de] border border-white/15 flex items-center justify-center cursor-pointer transition-colors duration-150"
              >
                <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </button>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>

      <div>
        <Navbar />

        <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-6 outline-none">
          <ScrollReveal y={8} duration={0.3} className="flex flex-col gap-6">
            <div>
              <button
                type="button"
                onClick={() => navigate('/outfits')}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer w-fit select-none"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
                <span>Back to outfits</span>
              </button>
            </div>

            {pending ? (
              <div className="py-24 flex flex-col items-center justify-center gap-3">
                <Spinner size="lg" label="Loading outfit" />
              </div>
            ) : currOutfit ? (
              <div className="rounded-2xl atelier-card overflow-hidden flex flex-col md:flex-row">
                {/* Image Showcase */}
                <div
                  className="relative md:w-1/2 min-h-[260px] sm:min-h-[340px] bg-[#efe9df] dark:bg-[#262421] overflow-hidden atelier-3d-stage"
                  onMouseMove={(e) => {
                    if (prefersReduced || (typeof window !== 'undefined' && window.innerWidth < 1024)) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const px = (e.clientX - rect.left) / rect.width;
                    const py = (e.clientY - rect.top) / rect.height;
                    tiltX.set((0.5 - py) * 7);
                    tiltY.set((px - 0.5) * 7);
                  }}
                  onMouseLeave={() => {
                    tiltX.set(0);
                    tiltY.set(0);
                  }}
                >
                  {resolvedImgSrc ? (
                    <Motion.img
                      onClick={() => setLightboxOpen(true)}
                      style={
                        prefersReduced
                          ? undefined
                          : { rotateX: smoothTiltX, rotateY: smoothTiltY }
                      }
                      className="w-full h-full min-h-[260px] sm:min-h-[340px] max-h-[420px] md:max-h-[540px] object-cover cursor-zoom-in"
                      src={resolvedImgSrc}
                      alt={outfitBody || 'Outfit'}
                      decoding="async"
                    />
                  ) : null}

                  {resolvedImgSrc && !newOutfitImage && (
                    <button
                      type="button"
                      aria-label="Zoom photo"
                      onClick={() => setLightboxOpen(true)}
                      className="absolute bottom-4 right-4 w-8 h-8 rounded-lg text-[#efe9de] bg-[#161513]/75 hover:bg-[#161513]/90 border border-white/15 backdrop-blur-sm flex items-center justify-center cursor-pointer transition-colors duration-150"
                      title="View full size"
                    >
                      <Maximize2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    </button>
                  )}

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
                      className="absolute top-4 right-4 inline-flex items-center gap-2 h-8 px-3 rounded-lg text-xs font-medium text-[#efe9de] bg-[#161513]/75 hover:bg-[#161513]/90 border border-white/15 backdrop-blur-sm cursor-pointer transition-colors duration-150"
                    >
                      <Camera className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      <span>Update photo</span>
                    </label>
                  ) : (
                    <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl bg-[#1c1a18]/95 backdrop-blur-md border border-white/15 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-[#efe9de] font-medium truncate">
                        Use this photo?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isUpdatingImage}
                          onClick={handleOutfitImageUpdation}
                          className="h-8 px-3 rounded-lg text-xs font-medium text-[#161513] bg-[#efe9de] hover:bg-white disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
                        >
                          {isUpdatingImage ? (
                            <Spinner size="xs" color="currentColor" />
                          ) : (
                            <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                          )}
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          disabled={isUpdatingImage}
                          onClick={handleCancelNewImage}
                          className="h-8 px-3 rounded-lg text-xs font-medium text-[#aaa398] hover:text-[#efe9de] bg-white/10 hover:bg-white/15 cursor-pointer disabled:opacity-50"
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
                          <h1 className="text-xl sm:text-2xl font-medium truncate">
                            {outfitBody || 'Untitled outfit'}
                          </h1>
                          <button
                            type="button"
                            aria-label="Edit notes"
                            onClick={() => {
                              setNewOutfitBody(outfitBody);
                              setEditMode(true);
                            }}
                            className="p-1.5 rounded-lg text-[#686056] hover:text-[#1f1b16] dark:text-[#9d968b] dark:hover:text-[#efe9de] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer"
                            title="Edit notes"
                          >
                            <Pencil className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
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
                            className="w-full h-9 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] px-3 text-sm outline-none focus:border-[#b54720] dark:focus:border-[#d97745]"
                            autoFocus
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isUpdatingBody}
                              onClick={handleOutfitBodyUpdation}
                              className="h-8 px-4 rounded-lg text-xs font-medium bg-[#1f1b16] text-[#fdfbf7] dark:bg-[#efe9de] dark:text-[#161513] cursor-pointer disabled:opacity-50"
                            >
                              {isUpdatingBody ? 'Saving' : 'Save'}
                            </button>
                            <button
                              type="button"
                              disabled={isUpdatingBody}
                              onClick={() => setEditMode(false)}
                              className="h-8 px-3 rounded-lg text-xs font-medium text-[#5e554a] hover:text-[#1f1b16] dark:text-[#b3aca0] dark:hover:text-[#efe9de] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Readiness Status */}
                    <div className="rounded-xl p-4 bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.06] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            wearable
                              ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                              : 'bg-amber-600 dark:bg-amber-400'
                          }`}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-medium">
                            {wearable ? 'Clean' : 'In laundry'}
                          </p>
                          <p className="text-xs text-[#5e554a] dark:text-[#b3aca0]">
                            {wearable
                              ? 'Available in your wardrobe rotation'
                              : 'Excluded from clean counts until marked clean'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={handleToggleWearable}
                        className="h-8 px-3 rounded-lg text-xs font-medium bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] hover:bg-[#efe9df] dark:hover:bg-[#302d29] transition-colors duration-150 cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {isUpdatingStatus ? 'Updating' : wearable ? 'Send to laundry' : 'Mark clean'}
                      </button>
                    </div>
                  </div>

                  {/* Favorite, Share & Delete Actions */}
                  <div className="pt-4 border-t border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteOpen(true)}
                      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium text-[#dc2626] dark:text-[#e5484d] hover:bg-[#dc2626]/10 transition-colors duration-150 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      <span>Delete outfit</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <ShareButton
                        title={outfitBody || 'LookLoom Outfit'}
                        onCopied={(msg) => setSnackbar({ show: true, type: 'info', message: msg })}
                      />
                      <button
                        type="button"
                        onClick={handleToggleFavorite}
                        className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium border transition-colors duration-150 cursor-pointer ${
                          like
                            ? 'bg-[#dc2626]/10 text-[#dc2626] dark:bg-[#e5484d]/15 dark:text-[#e5484d] border-[#dc2626]/25'
                            : 'bg-[#efe9df] dark:bg-[#262421] text-[#1f1b16] dark:text-[#efe9de] border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08]'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 stroke-[1.5] ${
                            like ? 'fill-[#dc2626] text-[#dc2626] dark:fill-[#e5484d] dark:text-[#e5484d]' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{like ? 'Favorited' : 'Favorite'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Shirt}
                title="Outfit not found"
                description={emptyMessage || 'This outfit may have been removed.'}
                actionLabel="Back to outfits"
                onAction={() => navigate('/outfits')}
              />
            )}
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedSOutfit = Auth_Guard(SOutfit);
export default ProtectedSOutfit;
