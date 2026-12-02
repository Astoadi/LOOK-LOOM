import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Layers,
  CalendarCheck2,
  X,
  RefreshCw,
  Check,
  Shirt,
} from 'lucide-react';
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
        setSnackbar({
          show: true,
          type: 'success',
          message: 'Event scheduled.',
        });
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
        setSnackbar({ show: true, type: 'info', message: "Removed from today's look." });
      } else if (hasGlobalTodayDress) {
        await dispatch(update_today_dress({ outfit_category_id }));
        setIsThisTodayDress(true);
        setSnackbar({ show: true, type: 'success', message: "Updated today's look." });
      } else {
        await dispatch(set_today_dress({ outfit_category_id }));
        setIsThisTodayDress(true);
        setHasGlobalTodayDress(true);
        setSnackbar({ show: true, type: 'success', message: "Set as today's look." });
      }
      await dispatch(get_today_dress());
    } catch {
      setSnackbar({ show: true, type: 'error', message: "Failed to update today's look." });
    } finally {
      setIsUpdatingToday(false);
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

      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-6">
          <ScrollReveal y={10} duration={0.3}>
            <button
              type="button"
              onClick={() => navigate('/dresses')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] transition-all cursor-pointer w-fit select-none active:scale-[0.98] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>Back to Collections</span>
            </button>
          </ScrollReveal>

          {/* Top Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <ScrollReveal y={12} duration={0.35} className="lg:col-span-6 h-full">
              <div className="h-full rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                      <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>Collection</span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                        isThisTodayDress
                          ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20'
                          : 'text-[#6E6E73] dark:text-[#A1A1A6] bg-[#F5F5F7] dark:bg-[#232326] border-black/[0.06] dark:border-white/[0.08]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isThisTodayDress ? 'bg-emerald-500' : 'bg-zinc-400'
                        }`}
                      />
                      <span>{isThisTodayDress ? "Today's Look" : 'In Wardrobe'}</span>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                    {categoryName || 'Collection'}
                  </h1>

                  <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] leading-relaxed">
                    {outfits.length} outfit{outfits.length === 1 ? '' : 's'} in this collection.
                    Wear it today or schedule it for an upcoming date.
                  </p>
                </div>

                <div className="pt-6">
                  <button
                    type="button"
                    disabled={isUpdatingToday}
                    onClick={handleToggleTodayDress}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer active:scale-[0.98] disabled:opacity-50 select-none ${
                      isThisTodayDress
                        ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/25'
                        : 'bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white'
                    }`}
                  >
                    {isUpdatingToday ? (
                      <>
                        <Spinner size="xs" color="currentColor" />
                        <span>Updating...</span>
                      </>
                    ) : isThisTodayDress ? (
                      <>
                        <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                        <span>Remove as Today’s Look</span>
                      </>
                    ) : hasGlobalTodayDress ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>Switch to Today’s Look</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                        <span>Set as Today’s Look</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal y={12} delay={0.05} duration={0.35} className="lg:col-span-6 h-full">
              <div className="h-full rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#161618] border border-black/[0.06] dark:border-white/[0.08] flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <div className="flex flex-col gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                    <CalendarCheck2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>Schedule</span>
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
                    Plan for an Event
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6]">
                    Add a note and pick a calendar date for this collection.
                  </p>
                </div>

                <form onSubmit={handleMakePlan} className="pt-4 flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      aria-label="Event note"
                      disabled={isPlanning}
                      value={planNote}
                      onChange={(e) => setPlanNote(e.target.value)}
                      placeholder="Event note (e.g., Dinner)..."
                      className="rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-[#0071E3] disabled:opacity-50"
                      required
                    />

                    <input
                      type="date"
                      aria-label="Event date"
                      disabled={isPlanning}
                      value={planDate}
                      onChange={(e) => setPlanDate(e.target.value)}
                      className="rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-[#0071E3] disabled:opacity-50 cursor-pointer"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isPlanning || !planNote.trim() || !planDate}
                    className="w-full sm:w-fit px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer active:scale-[0.98]"
                  >
                    {isPlanning ? 'Scheduling...' : 'Add to Schedule'}
                  </button>
                </form>
              </div>
            </ScrollReveal>
          </div>

          {/* Outfits Grid */}
          {pending ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading collection outfits..." />
            </div>
          ) : outfits.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {outfits.map((outfit, index) => (
                <ScrollReveal
                  key={outfit.outfit_id}
                  y={12}
                  delay={Math.min((index % 4) * 0.04, 0.16)}
                  amount={0.08}
                  duration={0.35}
                >
                  <div className="group rounded-3xl border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#161618] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col">
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <OutfitImage
                        src={outfit.image_url}
                        alt={outfit.body || 'Outfit'}
                        onClick={() => navigate(`/outfits/${outfit.outfit_id}`)}
                      />
                    </div>
                    <div className="p-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/outfits/${outfit.outfit_id}`)}
                        className="text-left text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7] truncate w-full hover:text-[#0071E3] dark:hover:text-[#2997FF] transition-colors cursor-pointer"
                      >
                        {outfit.body || 'Untitled Outfit'}
                      </button>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Shirt}
              title="No outfits in this collection"
              description={emptyMessage}
              actionLabel="Browse Outfits"
              onAction={() => navigate('/outfits')}
            />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedSDress = Auth_Guard(SDress);
export default ProtectedSDress;
