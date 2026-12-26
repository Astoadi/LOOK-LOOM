import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Layers, CalendarCheck2, X, RefreshCw, Check, Shirt } from 'lucide-react';
import Auth_Guard from '../utils/auth_guard';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Snackbar from '../components/snackbar';
import Spinner from '../components/spinner';
import OutfitImage from '../components/OutfitImage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { ScrollReveal } from '../components/motion/index.jsx';
import { get_dress_outfits } from '../redux/actions/dress';
import {
  get_today_dress,
  is_this_today_dress,
  is_today_dress_chosen,
  remove_today_dress,
  set_today_dress,
  update_today_dress,
} from '../redux/actions/outfit_category_actions';
import { make_plan } from '../redux/actions/planner';
import { isValidRouteId } from '../utils/security.js';

function SDress() {
  const { outfit_category_id } = useParams();
  const dispatch = useDispatch();
  const dressSelector = useSelector((state) => state.dress);
  const navigate = useNavigate();

  const [pending, setPending] = React.useState(true);
  const [emptyMessage, setEmptyMessage] = React.useState('');

  const [hasGlobalTodayDress, setHasGlobalTodayDress] = React.useState(false);
  const [isThisTodayDress, setIsThisTodayDress] = React.useState(false);
  const [isUpdatingToday, setIsUpdatingToday] = React.useState(false);

  const [planNote, setPlanNote] = React.useState('');
  const [planDate, setPlanDate] = React.useState('');
  const [isPlanning, setIsPlanning] = React.useState(false);

  const [outfits, setOutfits] = React.useState([]);
  const [categoryName, setCategoryName] = React.useState('');
  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });

  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    if (!isValidRouteId(outfit_category_id)) {
      setPending(false);
      setEmptyMessage('Invalid collection identifier.');
      return;
    }

    const fetchOutfits = async () => {
      setPending(true);
      try {
        await dispatch(get_dress_outfits({ outfit_category_id }));
      } catch (e) {
        if (import.meta?.env?.DEV) console.error(e);
        setEmptyMessage('Failed to load collection outfits.');
      } finally {
        setPending(false);
      }
    };
    fetchOutfits();
  }, [dispatch, outfit_category_id]);

  React.useEffect(() => {
    if (!isValidRouteId(outfit_category_id)) return;
    async function checkStatus() {
      try {
        const res1 = await dispatch(is_today_dress_chosen()).unwrap();
        setHasGlobalTodayDress(Boolean(res1?.status));
        await dispatch(get_today_dress());

        const res2 = await dispatch(is_this_today_dress({ outfit_category_id })).unwrap();
        setIsThisTodayDress(Boolean(res2?.status));
      } catch (e) {
        if (import.meta?.env?.DEV) console.error(e);
      }
    }
    checkStatus();
  }, [dispatch, outfit_category_id]);

  React.useEffect(() => {
    if (dressSelector.dress_outfits?.length > 0) {
      setOutfits(dressSelector.dress_outfits);
      setCategoryName(dressSelector.dress_outfits[0]?.category_name || 'Collection');
      setEmptyMessage('');
    } else {
      setOutfits([]);
      setEmptyMessage('No outfits associated with this collection yet.');
    }
  }, [dressSelector.dress_outfits]);

  const handleMakePlan = async (e) => {
    e?.preventDefault();
    if (!planNote.trim() || !planDate || isPlanning) return;

    try {
      setIsPlanning(true);
      closeSnackbar();
      const res = await dispatch(
        make_plan({ outfit_category_id, plan_date: planDate, notes: planNote.trim() })
      );
      if (!res.error) {
        setSnackbar({ show: true, type: 'success', message: 'Event scheduled.' });
        setPlanDate('');
        setPlanNote('');
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to schedule event.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to schedule event.' });
    } finally {
      setIsPlanning(false);
    }
  };

  const handleToggleTodayDress = async () => {
    if (isUpdatingToday) return;

    try {
      setIsUpdatingToday(true);
      closeSnackbar();

      if (isThisTodayDress) {
        await dispatch(remove_today_dress());
        setIsThisTodayDress(false);
        setHasGlobalTodayDress(false);
        setSnackbar({ show: true, type: 'info', message: "Removed from today’s rotation." });
      } else if (hasGlobalTodayDress) {
        await dispatch(update_today_dress({ outfit_category_id }));
        setIsThisTodayDress(true);
        setSnackbar({ show: true, type: 'success', message: "Switched today’s rotation." });
      } else {
        await dispatch(set_today_dress({ outfit_category_id }));
        setIsThisTodayDress(true);
        setHasGlobalTodayDress(true);
        setSnackbar({ show: true, type: 'success', message: "Set as today’s rotation." });
      }
      await dispatch(get_today_dress());
    } catch {
      setSnackbar({ show: true, type: 'error', message: "Could not update today’s rotation." });
    } finally {
      setIsUpdatingToday(false);
    }
  };

  const cleanOutfitsCount = outfits.filter((o) => o.is_active).length;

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
            <div>
              <button
                type="button"
                onClick={() => navigate('/dresses')}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] bg-[#fdfbf7] dark:bg-[#1c1a18] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer w-fit select-none"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
                <span>Back to collections</span>
              </button>
            </div>

            {/* Top Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 h-full rounded-2xl p-6 sm:p-8 atelier-card flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs text-[#686056] dark:text-[#9d968b]">
                      <Layers className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      <span>Collection</span>
                    </span>

                    <span className="inline-flex items-center gap-2 text-xs text-[#5e554a] dark:text-[#b3aca0]">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isThisTodayDress
                            ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                            : 'bg-[#686056] dark:bg-[#9d968b]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{isThisTodayDress ? 'Today’s rotation' : 'Saved collection'}</span>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-medium">
                    {categoryName || 'Collection'}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#5e554a] dark:text-[#b3aca0]">
                    <span>
                      <span className="font-mono-tabular">{outfits.length}</span>{' '}
                      {outfits.length === 1 ? 'garment' : 'garments'}
                    </span>
                    {outfits.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-medium text-[#1f1b16] dark:text-[#efe9de]">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              cleanOutfitsCount === outfits.length
                                ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                                : 'bg-amber-600 dark:bg-amber-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            {cleanOutfitsCount === outfits.length
                              ? `All ${outfits.length} clean`
                              : `${outfits.length - cleanOutfitsCount} in laundry`}
                          </span>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    disabled={isUpdatingToday}
                    onClick={handleToggleTodayDress}
                    className={`inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 select-none ${
                      isThisTodayDress
                        ? 'text-[#dc2626] dark:text-[#e5484d] bg-[#dc2626]/10 hover:bg-[#dc2626]/15 border border-[#dc2626]/20'
                        : 'bg-[#b54720] text-[#fdfbf7] hover:bg-[#9b3b19] dark:bg-[#d97745] dark:text-[#161513] dark:hover:bg-[#e38656]'
                    }`}
                  >
                    {isUpdatingToday ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Updating</span>
                      </>
                    ) : isThisTodayDress ? (
                      <>
                        <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        <span>Remove from today’s rotation</span>
                      </>
                    ) : hasGlobalTodayDress ? (
                      <>
                        <RefreshCw className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        <span>Switch today’s rotation</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                        <span>Set as today’s rotation</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 h-full rounded-2xl p-6 sm:p-8 atelier-card flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <span className="inline-flex items-center gap-2 text-xs text-[#686056] dark:text-[#9d968b]">
                    <CalendarCheck2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                    <span>Schedule</span>
                  </span>
                  <h2 className="text-xl font-medium">Assign to a calendar date</h2>
                  <p className="text-sm text-[#5e554a] dark:text-[#b3aca0]">
                    Add an occasion note and pick the date you plan to wear this collection
                  </p>
                </div>

                <form onSubmit={handleMakePlan} className="flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      aria-label="Event note"
                      disabled={isPlanning}
                      value={planNote}
                      onChange={(e) => setPlanNote(e.target.value)}
                      placeholder="Event note"
                      className="h-10 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] px-3 text-sm outline-none focus:border-[#b54720] dark:focus:border-[#d97745] disabled:opacity-50"
                      required
                    />

                    <input
                      type="date"
                      aria-label="Event date"
                      disabled={isPlanning}
                      value={planDate}
                      onChange={(e) => setPlanDate(e.target.value)}
                      className="h-10 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] px-3 text-sm outline-none focus:border-[#b54720] dark:focus:border-[#d97745] disabled:opacity-50 cursor-pointer"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isPlanning || !planNote.trim() || !planDate}
                    className="w-full sm:w-fit h-9 px-4 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
                  >
                    {isPlanning ? 'Scheduling' : 'Add to schedule'}
                  </button>
                </form>
              </div>
            </div>

            {/* Outfits Grid */}
            {pending ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <Spinner size="lg" label="Loading collection outfits" />
              </div>
            ) : outfits.length > 0 ? (
              <div className="grid gap-4 sm:gap-5 grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {outfits.map((outfit) => (
                  <div
                    key={outfit.outfit_id}
                    className="group h-full rounded-2xl atelier-card hover:!border-[#1f1b16]/[0.18] dark:hover:!border-[#efe9de]/[0.2] hover:-translate-y-0.5 overflow-hidden transition-[transform,border-color] duration-200 flex flex-col"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <OutfitImage
                        src={outfit.image_url}
                        alt={outfit.body || 'Outfit'}
                        onClick={() => navigate(`/outfits/${outfit.outfit_id}`)}
                      />
                      <div className="absolute top-3 left-3 pointer-events-none">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#fdfbf7]/90 dark:bg-[#161513]/85 text-[#1f1b16] dark:text-[#efe9de] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.12] backdrop-blur-sm">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              outfit.is_active
                                ? 'bg-[#16a34a] dark:bg-[#4cc38a]'
                                : 'bg-amber-600 dark:bg-amber-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{outfit.is_active ? 'Clean' : 'In laundry'}</span>
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/outfits/${outfit.outfit_id}`)}
                        className="text-left text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] truncate w-full hover:text-[#b54720] dark:hover:text-[#d97745] transition-colors duration-150 cursor-pointer"
                      >
                        {outfit.body || 'Untitled outfit'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Shirt}
                title="No outfits in this collection"
                description={emptyMessage}
                actionLabel="Browse outfits"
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

const ProtectedSDress = Auth_Guard(SDress);
export default ProtectedSDress;
