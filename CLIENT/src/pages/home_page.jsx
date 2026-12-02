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
import { ScrollReveal } from '../components/motion/index.jsx';
import { create_outfit, get_outfit } from '../redux/actions/outfits';
import { get_today_dress, is_today_dress_chosen } from '../redux/actions/outfit_category_actions';
import { isValidRouteId, validateImageFile } from '../utils/security.js';

function Home_Page() {
  const outfitCategoryState = useSelector((state) => state.outfit_category) || {};
  const authState = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [outfitBody, setOutfitBody] = React.useState('');
  const [outfitImage, setOutfitImage] = React.useState(null);
  const [imageFile, setImageFile] = React.useState(null);
  const [isReadingImage, setIsReadingImage] = React.useState(false);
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
    async function checkTodayDress() {
      try {
        const res = await dispatch(is_today_dress_chosen()).unwrap();
        setTodayDressStatus(Boolean(res?.status));
        await dispatch(get_today_dress());
      } catch (e) {
        if (import.meta?.env?.DEV) console.error('Error checking today dress:', e);
      }
    }
    checkTodayDress();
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

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setSnackbar({ show: true, type: 'error', message: validation.error });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsReadingImage(true);
    setOutfitImage(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImageFile(reader.result);
      setIsReadingImage(false);
    };
    reader.onerror = () => {
      setIsReadingImage(false);
      setOutfitImage(null);
      setSnackbar({ show: true, type: 'error', message: 'Failed to read image file.' });
    };
    reader.readAsDataURL(file);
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
          message: res.payload?.message || 'Failed to save outfit.',
        });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'An unexpected error occurred.' });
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
          {/* Top Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Welcome Card */}
            <ScrollReveal y={10} duration={0.35} className="h-full">
              <div className="h-full rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                    Studio
                  </span>

                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                    Welcome, @{authState?.user?.user_name || 'Curator'}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                    Manage your garments, assemble collections, and keep your daily rotation ready.
                  </p>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate('/outfits')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer select-none active:scale-[0.98]"
                  >
                    <Shirt className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>Browse Outfits</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/future_plans')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] border border-black/[0.05] dark:border-white/[0.07] transition-colors cursor-pointer select-none active:scale-[0.98]"
                  >
                    <Calendar className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>Schedule</span>
                  </button>
                </div>
              </div>
            </ScrollReveal>

            {/* Today's Look Card */}
            <ScrollReveal y={10} delay={0.05} duration={0.35} className="h-full">
              <div className="h-full rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                      Today’s Rotation
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                        todayDressStatus
                          ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20'
                          : 'text-[#6E6E73] dark:text-[#A1A1A6] bg-[#F5F5F7] dark:bg-[#232326] border-black/[0.06] dark:border-white/[0.08]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          todayDressStatus ? 'bg-emerald-500' : 'bg-zinc-400'
                        }`}
                      />
                      <span>{todayDressStatus ? 'Selected' : 'Unassigned'}</span>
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
                        className="text-left text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>{todayDress}</span>
                        <ArrowUpRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    ) : (
                      <p className="text-base sm:text-lg font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                        {todayEmptyDressMsg || 'No collection assigned for today yet.'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-1">
                  {todayDressStatus && todayDress ? (
                    <button
                      type="button"
                      onClick={openTodayDress}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] border border-black/[0.05] dark:border-white/[0.07] transition-colors cursor-pointer select-none active:scale-[0.98]"
                    >
                      <span>View Collection</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('/dresses')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer select-none active:scale-[0.98]"
                    >
                      <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>Choose for Today</span>
                    </button>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Add Outfit Card */}
          <ScrollReveal y={14} delay={0.08} duration={0.35}>
            <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] border border-black/[0.05] dark:border-white/[0.07] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <Plus className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7]">
                    Add New Outfit
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                    Upload a photo and add a short note to catalog it in your wardrobe.
                  </p>
                </div>
              </div>

              <form onSubmit={handleOutfitCreation} className="flex flex-col gap-4">
                <input
                  disabled={isFormLocked}
                  aria-label="Outfit description"
                  className="w-full rounded-2xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.08] px-4 py-3 text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] outline-none focus:border-[#0071E3] focus:ring-2 focus:ring-[#0071E3]/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  onChange={(e) => setOutfitBody(e.target.value)}
                  value={outfitBody}
                  type="text"
                  placeholder="Describe your outfit (e.g., Navy linen blazer with cream trousers)..."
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
                    className={`border border-dashed border-black/[0.14] dark:border-white/[0.16] rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center gap-2 transition-all ${
                      isFormLocked
                        ? 'opacity-50 cursor-not-allowed bg-[#F5F5F7] dark:bg-[#1C1C1E]'
                        : 'bg-[#F5F5F7]/60 hover:bg-[#F5F5F7] dark:bg-[#1C1C1E]/60 dark:hover:bg-[#1C1C1E] hover:border-black/25 dark:hover:border-white/25 cursor-pointer group'
                    }`}
                  >
                    {isReadingImage ? (
                      <div className="flex flex-col items-center gap-2">
                        <Spinner size="sm" />
                        <span className="text-xs text-[#6E6E73] dark:text-[#A1A1A6]">
                          Preparing image...
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-white dark:bg-[#232326] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center group-hover:scale-105 transition-transform">
                          <UploadCloud className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                          Choose Outfit Photo
                        </span>
                        <span className="text-[11px] text-[#86868B]">
                          PNG, JPG, WEBP, GIF, or AVIF up to 10 MB
                        </span>
                      </>
                    )}
                  </label>
                ) : (
                  <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#1C1C1E] p-3 sm:p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-black/[0.08] dark:border-white/[0.08] flex-shrink-0 bg-zinc-200 dark:bg-zinc-800">
                        <img
                          src={imageFile}
                          alt="Selected outfit preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                          {outfitImage?.name || 'Selected outfit image'}
                        </span>
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          {outfitImage?.size
                            ? `${(outfitImage.size / (1024 * 1024)).toFixed(2)} MB · Ready`
                            : 'Ready'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <label
                        htmlFor={isFormLocked ? undefined : 'outfit-file-upload'}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          isFormLocked
                            ? 'opacity-40 cursor-not-allowed bg-transparent border-transparent'
                            : 'bg-white hover:bg-zinc-100 dark:bg-[#2C2C2E] dark:hover:bg-[#3A3A3C] border-black/[0.08] dark:border-white/[0.08] cursor-pointer text-[#1D1D1F] dark:text-[#F5F5F7]'
                        }`}
                      >
                        Change
                      </label>
                      <button
                        type="button"
                        disabled={isFormLocked}
                        onClick={handleClearImage}
                        className="px-3 py-1.5 rounded-full text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-start pt-1">
                  <button
                    type="submit"
                    disabled={isFormLocked}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-full font-medium text-xs sm:text-sm bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    {isCreating ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                        <span>Save to Wardrobe</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedHomePage = Auth_Guard(Home_Page);
export default ProtectedHomePage;
