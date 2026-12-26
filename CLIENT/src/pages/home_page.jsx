import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Shirt,
  Calendar,
  Layers,
  Plus,
  UploadCloud,
  ArrowUpRight,
  ArrowRight,
} from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import MovingDots from '../components/dots';
import OutfitImage from '../components/OutfitImage.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import { create_outfit, get_outfit } from '../redux/actions/outfits';
import { get_user_dress } from '../redux/actions/dress';
import { get_today_plan } from '../redux/actions/planner';
import { get_today_dress, is_today_dress_chosen } from '../redux/actions/outfit_category_actions';
import { isValidRouteId, validateImageFile } from '../utils/security.js';
import { compressImageFile } from '../utils/imageCompression.js';

function Home_Page() {
  const outfitCategoryState = useSelector((state) => state.outfit_category) || {};
  const outfitState = useSelector((state) => state.outfit) || {};
  const dressState = useSelector((state) => state.dress) || {};
  const plannerState = useSelector((state) => state.planner) || {};
  const authState = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [outfitBody, setOutfitBody] = React.useState('');
  const [outfitImage, setOutfitImage] = React.useState(null);
  const [imageFile, setImageFile] = React.useState(null);
  const [isReadingImage, setIsReadingImage] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isCreating, setIsCreating] = React.useState(false);

  const [todayDressStatus, setTodayDressStatus] = React.useState(false);
  const [todayDress, setTodayDress] = React.useState('');
  const [todayEmptyDressMsg, setTodayEmptyDressMsg] = React.useState('');
  const [tDressID, setTDressID] = React.useState(null);

  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });
  const fileInputRef = React.useRef(null);

  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    async function loadStudio() {
      const [todayRes] = await Promise.allSettled([
        dispatch(is_today_dress_chosen()).unwrap(),
        dispatch(get_today_dress()),
        dispatch(get_outfit()),
        dispatch(get_user_dress()),
        dispatch(get_today_plan()),
      ]);
      if (todayRes.status === 'fulfilled') {
        setTodayDressStatus(Boolean(todayRes.value?.status));
      }
    }
    loadStudio();
  }, [dispatch]);

  React.useEffect(() => {
    if (outfitCategoryState?.today_dress_set !== undefined) {
      setTodayDressStatus(Boolean(outfitCategoryState.today_dress_set));
    }
    if (outfitCategoryState?.today_dress_name) {
      setTodayDress(outfitCategoryState.today_dress_name);
      setTDressID(outfitCategoryState.today_dress_id);
      setTodayEmptyDressMsg('');
    } else {
      setTodayDress('');
      setTDressID(null);
      setTodayEmptyDressMsg(outfitCategoryState?.message || '');
    }
  }, [
    outfitCategoryState?.today_dress_set,
    outfitCategoryState?.today_dress_name,
    outfitCategoryState?.today_dress_id,
    outfitCategoryState?.message,
  ]);

  const userOutfits = Array.isArray(outfitState.user_outfits) ? outfitState.user_outfits : [];
  const userCollections = Array.isArray(dressState.user_dress) ? dressState.user_dress : [];
  const todayPlans = Array.isArray(plannerState.today_plans) ? plannerState.today_plans : [];

  const cleanOutfitsCount = userOutfits.filter((o) => o.is_active).length;
  const laundryOutfitsCount = userOutfits.length - cleanOutfitsCount;
  const recentOutfits = userOutfits.slice(0, 4);

  const processSelectedFile = async (file) => {
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setSnackbar({ show: true, type: 'error', message: validation.error });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsReadingImage(true);
    const optimizedFile = await compressImageFile(file);
    setOutfitImage(optimizedFile);
    const reader = new FileReader();
    reader.onload = () => {
      setImageFile(reader.result);
      setIsReadingImage(false);
    };
    reader.onerror = () => {
      setIsReadingImage(false);
      setOutfitImage(null);
      setSnackbar({ show: true, type: 'error', message: 'Could not read image file.' });
    };
    reader.readAsDataURL(optimizedFile);
  };

  const handleImageChange = (e) => {
    processSelectedFile(e.target.files?.[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isFormLocked) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (isFormLocked) return;
    processSelectedFile(e.dataTransfer?.files?.[0]);
  };

  const handleClearImage = () => {
    setOutfitImage(null);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleOutfitCreation = async (e) => {
    e.preventDefault();
    if (!outfitBody.trim() || !outfitImage || isCreating) return;

    try {
      setIsCreating(true);
      closeSnackbar();

      const res = await dispatch(
        create_outfit({ body: outfitBody.trim(), outfit_image: outfitImage })
      );
      const isSuccess = !res.error && (res.type?.endsWith('/fulfilled') ?? false);

      if (isSuccess) {
        setSnackbar({
          show: true,
          type: 'success',
          message: res.payload?.message || 'Outfit saved to your wardrobe.',
        });
        setOutfitBody('');
        handleClearImage();
        await dispatch(get_outfit());
      } else {
        setSnackbar({
          show: true,
          type: 'error',
          message: res.payload?.message || 'Could not save outfit. Try again.',
        });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Network error while saving outfit.' });
    } finally {
      setIsCreating(false);
    }
  };

  const openTodayDress = () => {
    if (isValidRouteId(tDressID)) {
      navigate(`/dresses/${Number(tDressID)}`);
    }
  };

  const isFormLocked = isCreating || isReadingImage;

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
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h1 className="text-2xl sm:text-3xl font-medium text-[#1f1b16] dark:text-[#efe9de]">
                  Studio
                </h1>
                <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1">
                  Check today’s readiness, switch your active rotation, or add a new garment
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[#686056] dark:text-[#9d968b]">
                @{authState?.user?.user_name || 'member'}
              </span>
            </div>

            {/* Wardrobe Readiness Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#1f1b16]/[0.09] dark:border-[#efe9de]/[0.09] divide-y lg:divide-y-0 lg:divide-x divide-[#1f1b16]/[0.08] dark:divide-[#efe9de]/[0.08]">
              <button
                type="button"
                onClick={() => navigate('/outfits')}
                className="text-left py-4 px-2 sm:px-4 hover:bg-[#efe9df]/50 dark:hover:bg-[#1c1a18] transition-colors duration-150 cursor-pointer flex flex-col gap-1"
              >
                <span className="text-xs text-[#686056] dark:text-[#9d968b]">Garments</span>
                <span className="font-mono-tabular text-xl font-medium">
                  {userOutfits.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/outfits')}
                className="text-left py-4 px-2 sm:px-4 hover:bg-[#efe9df]/50 dark:hover:bg-[#1c1a18] transition-colors duration-150 cursor-pointer flex flex-col gap-1"
              >
                <span className="text-xs text-[#686056] dark:text-[#9d968b]">Wash readiness</span>
                <span className="font-mono-tabular text-sm sm:text-base font-medium flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                  <span className="text-[#16a34a] dark:text-[#4cc38a]">{cleanOutfitsCount} clean</span>
                  <span className="text-[#686056] dark:text-[#9d968b]">·</span>
                  <span>{laundryOutfitsCount} laundry</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/dresses')}
                className="text-left py-4 px-2 sm:px-4 hover:bg-[#efe9df]/50 dark:hover:bg-[#1c1a18] transition-colors duration-150 cursor-pointer flex flex-col gap-1"
              >
                <span className="text-xs text-[#686056] dark:text-[#9d968b]">Collections</span>
                <span className="font-mono-tabular text-xl font-medium">
                  {userCollections.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/future_plans')}
                className="text-left py-4 px-2 sm:px-4 hover:bg-[#efe9df]/50 dark:hover:bg-[#1c1a18] transition-colors duration-150 cursor-pointer flex flex-col gap-1"
              >
                <span className="text-xs text-[#686056] dark:text-[#9d968b]">Scheduled today</span>
                <span className="font-mono-tabular text-xl font-medium">
                  {todayPlans.length}
                </span>
              </button>
            </div>

            {/* Primary Worktop Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Today's Rotation Card */}
              <div className="lg:col-span-7 h-full rounded-2xl p-6 atelier-card flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#686056] dark:text-[#9d968b]">
                      Today’s rotation
                    </span>

                    <span className="inline-flex items-center gap-2 text-xs text-[#5e554a] dark:text-[#b3aca0]">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          todayDressStatus
                            ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                            : 'bg-[#686056] dark:bg-[#9d968b]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{todayDressStatus ? 'Active' : 'Not set'}</span>
                    </span>
                  </div>

                  <div>
                    {outfitCategoryState?.isPending ? (
                      <div className="py-2">
                        <MovingDots />
                      </div>
                    ) : todayDressStatus && todayDress ? (
                      <button
                        type="button"
                        onClick={openTodayDress}
                        className="text-left text-xl sm:text-2xl font-medium text-[#1f1b16] dark:text-[#efe9de] hover:text-[#b54720] dark:hover:text-[#d97745] transition-colors duration-150 inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>{todayDress}</span>
                        <ArrowUpRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      </button>
                    ) : (
                      <p className="text-base font-medium text-[#5e554a] dark:text-[#b3aca0]">
                        {todayEmptyDressMsg || 'No collection chosen for today'}
                      </p>
                    )}

                    {todayPlans.length > 0 && (
                      <p className="text-xs text-[#5e554a] dark:text-[#b3aca0] mt-2">
                        Today’s calendar: <strong className="font-medium text-[#1f1b16] dark:text-[#efe9de]">{todayPlans[0].notes}</strong>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {todayDressStatus && todayDress ? (
                    <button
                      type="button"
                      onClick={openTodayDress}
                      className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] transition-colors duration-150 cursor-pointer select-none"
                    >
                      <span>Open collection</span>
                      <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('/dresses')}
                      className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium bg-[#b54720] text-[#fdfbf7] hover:bg-[#9b3b19] dark:bg-[#d97745] dark:text-[#161513] dark:hover:bg-[#e38656] transition-colors duration-150 cursor-pointer select-none"
                    >
                      <Layers className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      <span>Choose today’s rotation</span>
                    </button>
                  )}

                  {todayPlans.length > 0 && (
                    <button
                      type="button"
                      onClick={() => navigate('/future_plans')}
                      className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-xs font-medium text-[#5e554a] dark:text-[#b3aca0] hover:text-[#1f1b16] dark:hover:text-[#efe9de] transition-colors duration-150 cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      <span>Open schedule</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Archive Links */}
              <div className="lg:col-span-5 h-full rounded-2xl p-6 atelier-card flex flex-col justify-between gap-5">
                <div>
                  <span className="text-xs text-[#686056] dark:text-[#9d968b]">Archive views</span>
                  <h2 className="text-lg font-medium text-[#1f1b16] dark:text-[#efe9de] mt-1">
                    Open garments or calendar
                  </h2>
                  <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1 leading-relaxed">
                    Filter clean garments for packing, group collections, or check upcoming event
                    dates.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate('/outfits')}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer select-none"
                  >
                    <Shirt className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Browse outfits</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/future_plans')}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] transition-colors duration-150 cursor-pointer select-none"
                  >
                    <Calendar className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Open schedule</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Add Outfit Form */}
            <div className="rounded-2xl p-6 sm:p-8 atelier-card flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#efe9df] dark:bg-[#262421] border border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.06] flex items-center justify-center text-[#686056] dark:text-[#9d968b]">
                  <Plus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-medium text-[#1f1b16] dark:text-[#efe9de]">
                    Add outfit
                  </h2>
                  <p className="text-sm text-[#5e554a] dark:text-[#b3aca0]">
                    Add a photo and short description to save a garment
                  </p>
                </div>
              </div>

              <form onSubmit={handleOutfitCreation} className="flex flex-col gap-4">
                <input
                  disabled={isFormLocked}
                  aria-label="Outfit description"
                  className="w-full h-10 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] px-3.5 text-sm text-[#1f1b16] dark:text-[#efe9de] placeholder:text-[#686056] dark:placeholder:text-[#9d968b] outline-none focus:border-[#b54720] dark:focus:border-[#d97745] transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                  onChange={(e) => setOutfitBody(e.target.value)}
                  value={outfitBody}
                  type="text"
                  placeholder="Outfit description (e.g. Cream linen overshirt)"
                  required
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  disabled={isFormLocked}
                  onChange={handleImageChange}
                  className="hidden"
                  id="outfit-file-upload"
                />

                {!imageFile ? (
                  <label
                    htmlFor={isFormLocked ? undefined : 'outfit-file-upload'}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border border-dashed rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center gap-2 transition-colors duration-150 ${
                      isFormLocked
                        ? 'opacity-50 cursor-not-allowed bg-[#f7f4ee] dark:bg-[#262421] border-[#1f1b16]/[0.16] dark:border-[#efe9de]/[0.16]'
                        : isDragging
                        ? 'border-[#b54720] dark:border-[#d97745] bg-[#b54720]/[0.06] dark:bg-[#d97745]/[0.08] cursor-pointer'
                        : 'border-[#1f1b16]/[0.16] dark:border-[#efe9de]/[0.16] bg-[#f7f4ee]/60 hover:bg-[#efe9df]/70 dark:bg-[#262421]/50 dark:hover:bg-[#262421] cursor-pointer'
                    }`}
                  >
                    {isReadingImage ? (
                      <div className="flex flex-col items-center gap-2">
                        <Spinner size="sm" />
                        <span className="text-xs text-[#5e554a] dark:text-[#b3aca0]">
                          Compressing photo
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="w-9 h-9 rounded-lg bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] text-[#686056] dark:text-[#9d968b] flex items-center justify-center">
                          <UploadCloud className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        </div>
                        <span className="text-sm font-medium text-[#1f1b16] dark:text-[#efe9de]">
                          Choose outfit photo
                        </span>
                        <span className="font-mono-tabular text-xs text-[#686056] dark:text-[#9d968b]">
                          PNG, JPG, WEBP, GIF, AVIF · max 10 MB
                        </span>
                      </>
                    )}
                  </label>
                ) : (
                  <div className="rounded-xl border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] bg-[#f7f4ee] dark:bg-[#262421] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] shrink-0 bg-[#efe9df] dark:bg-[#1c1a18]">
                        <img
                          src={imageFile}
                          alt="Selected outfit draft preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] truncate">
                          {outfitImage?.name || 'Draft photo'}
                        </span>
                        <span className="font-mono-tabular text-xs text-[#16a34a] dark:text-[#4cc38a]">
                          {outfitImage?.size
                            ? `${(outfitImage.size / (1024 * 1024)).toFixed(2)} MB · Ready to upload`
                            : 'Ready to upload'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label
                        htmlFor={isFormLocked ? undefined : 'outfit-file-upload'}
                        className={`inline-flex items-center h-8 px-3 rounded-lg text-xs font-medium border transition-colors duration-150 ${
                          isFormLocked
                            ? 'opacity-40 cursor-not-allowed border-transparent'
                            : 'bg-[#fdfbf7] hover:bg-[#efe9df] dark:bg-[#1c1a18] dark:hover:bg-[#302d29] border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] cursor-pointer text-[#1f1b16] dark:text-[#efe9de]'
                        }`}
                      >
                        Replace
                      </label>
                      <button
                        type="button"
                        disabled={isFormLocked}
                        onClick={handleClearImage}
                        className="h-8 px-3 rounded-lg text-xs font-medium text-[#dc2626] dark:text-[#e5484d] hover:bg-[#dc2626]/10 cursor-pointer transition-colors duration-150 disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-start pt-1">
                  <button
                    type="submit"
                    disabled={isFormLocked || !outfitBody.trim() || !outfitImage}
                    className="w-full sm:w-auto h-10 px-5 rounded-lg font-medium text-sm bg-[#b54720] text-[#fdfbf7] hover:bg-[#9b3b19] dark:bg-[#d97745] dark:text-[#161513] dark:hover:bg-[#e38656] transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none inline-flex items-center justify-center gap-2"
                  >
                    {isCreating ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Saving</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        <span>Save outfit</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Recent Garments in Archive */}
            {recentOutfits.length > 0 && (
              <div className="flex flex-col gap-4 pt-2">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-medium">Recent garments</h2>
                  <button
                    type="button"
                    onClick={() => navigate('/outfits')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#b54720] dark:text-[#d97745] hover:underline cursor-pointer"
                  >
                    <span>View all ({userOutfits.length})</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4">
                  {recentOutfits.map((uo) => (
                    <div
                      key={uo.outfit_id}
                      onClick={() => navigate(`/outfits/${uo.outfit_id}`)}
                      className="group h-full rounded-2xl atelier-card hover:!border-[#1f1b16]/[0.18] dark:hover:!border-[#efe9de]/[0.2] hover:-translate-y-0.5 overflow-hidden transition-[transform,border-color] duration-200 cursor-pointer flex flex-col"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden">
                        <OutfitImage src={uo.image_url} alt={uo.body || 'Garment'} />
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
                      </div>
                      <div className="p-4">
                        <p className="text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] truncate group-hover:text-[#b54720] dark:group-hover:text-[#d97745] transition-colors duration-150">
                          {uo.body || 'Untitled garment'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedHomePage = Auth_Guard(Home_Page);
export default ProtectedHomePage;
