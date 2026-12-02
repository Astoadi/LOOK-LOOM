import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  CalendarCheck2,
  Pencil,
  Trash2,
  X,
  Check,
  ArrowRight,
  Calendar,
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
  delete_plan,
  get_future_plans,
  get_history_plans,
  get_today_plan,
  update_plan_date,
} from '../redux/actions/planner';

function Future_Plans() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const planSelector = useSelector((state) => state.planner);

  const [todayPlans, setTodayPlans] = React.useState([]);
  const [futurePlans, setFuturePlans] = React.useState([]);
  const [pastPlans, setPastPlans] = React.useState([]);
  const [displayPlans, setDisplayPlans] = React.useState([]);

  const [displayMode, setDisplayMode] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [emptyPlansMsg, setEmptyPlansMsg] = React.useState('');

  const [editingPlanId, setEditingPlanId] = React.useState(null);
  const [newPlanDate, setNewPlanDate] = React.useState('');
  const [isUpdatingDate, setIsUpdatingDate] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState(null);
  const [deletingId, setDeletingId] = React.useState(null);

  const [snackbar, setSnackbar] = React.useState({ show: false, type: 'success', message: '' });
  const closeSnackbar = React.useCallback(
    () => setSnackbar((prev) => ({ ...prev, show: false })),
    []
  );

  React.useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoading(true);
        await Promise.all([
          dispatch(get_today_plan()).unwrap(),
          dispatch(get_future_plans()).unwrap(),
          dispatch(get_history_plans()).unwrap(),
        ]);
      } catch (e) {
        if (import.meta?.env?.DEV) console.error('Error fetching plans:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, [dispatch]);

  React.useEffect(() => {
    setTodayPlans(planSelector.today_plans || []);
    setFuturePlans(planSelector.future_plans || []);
    setPastPlans(planSelector.past_plans || []);
  }, [planSelector.today_plans, planSelector.future_plans, planSelector.past_plans]);

  React.useEffect(() => {
    if (displayMode === 0) {
      setDisplayPlans(todayPlans);
      setEmptyPlansMsg(todayPlans.length === 0 ? 'No events scheduled for today.' : '');
    } else if (displayMode === 1) {
      setDisplayPlans(futurePlans);
      setEmptyPlansMsg(futurePlans.length === 0 ? 'No upcoming events planned.' : '');
    } else {
      setDisplayPlans(pastPlans);
      setEmptyPlansMsg(pastPlans.length === 0 ? 'No past event history.' : '');
    }
  }, [displayMode, todayPlans, futurePlans, pastPlans]);

  const handleUpdateDate = async (planId) => {
    if (!newPlanDate || isUpdatingDate) return;

    try {
      setIsUpdatingDate(true);
      closeSnackbar();
      const res = await dispatch(
        update_plan_date({ outfit_category_planner_id: planId, new_plan_date: newPlanDate })
      );

      if (!res.error) {
        const updatePlanList = (list) =>
          list.map((p) =>
            p.outfit_category_planner_id === planId ? { ...p, plan_date: newPlanDate } : p
          );
        setTodayPlans(updatePlanList);
        setFuturePlans(updatePlanList);
        setPastPlans(updatePlanList);
        setSnackbar({ show: true, type: 'success', message: 'Schedule date updated.' });
        setEditingPlanId(null);
        setNewPlanDate('');
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to update schedule date.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'An unexpected error occurred.' });
    } finally {
      setIsUpdatingDate(false);
    }
  };

  const handleConfirmDelete = async () => {
    const planId = confirmDeleteId;
    if (!planId || deletingId) return;

    try {
      setDeletingId(planId);
      closeSnackbar();
      const res = await dispatch(delete_plan({ outfit_category_planner_id: planId }));

      if (!res.error) {
        const removePlan = (list) =>
          list.filter((p) => p.outfit_category_planner_id !== planId);
        setTodayPlans(removePlan);
        setFuturePlans(removePlan);
        setPastPlans(removePlan);
        setConfirmDeleteId(null);
        setSnackbar({ show: true, type: 'success', message: 'Event removed from schedule.' });
      } else {
        setSnackbar({ show: true, type: 'error', message: 'Failed to delete event.' });
      }
    } catch {
      setSnackbar({ show: true, type: 'error', message: 'Failed to delete event.' });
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
        title="Remove Scheduled Event?"
        description="This will remove the event from your look calendar."
        confirmLabel="Remove"
        loading={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <div>
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-6">
          <ScrollReveal y={10} duration={0.35}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73] dark:text-[#A1A1A6]">
                  Calendar
                </span>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
                  Event Schedule
                </h1>
                <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] mt-1">
                  Plan collections and dates for upcoming occasions.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/dresses')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium bg-[#1D1D1F] text-white hover:bg-black dark:bg-[#F5F5F7] dark:text-[#1D1D1F] dark:hover:bg-white transition-all cursor-pointer w-fit active:scale-[0.98]"
              >
                <CalendarPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>Schedule a Look</span>
              </button>
            </div>
          </ScrollReveal>

          <ScrollReveal y={10} delay={0.04} duration={0.35}>
            <div className="flex items-center overflow-x-auto">
              <SegmentedControl
                value={displayMode}
                onChange={setDisplayMode}
                options={[
                  { value: 0, label: 'Today', count: todayPlans.length },
                  { value: 1, label: 'Upcoming', count: futurePlans.length },
                  { value: 2, label: 'Archive', count: pastPlans.length },
                ]}
              />
            </div>
          </ScrollReveal>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <Spinner size="lg" label="Loading schedule..." />
            </div>
          ) : displayPlans.length > 0 ? (
            <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {displayPlans.map((dp, index) => {
                const isEditing = editingPlanId === dp.outfit_category_planner_id;
                const staggerDelay = Math.min((index % 3) * 0.04, 0.14);

                return (
                  <ScrollReveal
                    key={dp.outfit_category_planner_id}
                    y={12}
                    delay={staggerDelay}
                    amount={0.08}
                    duration={0.35}
                    className="h-full"
                  >
                    <div className="h-full rounded-3xl border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.15] dark:hover:border-white/[0.16] bg-white dark:bg-[#161618] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 flex flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-[#F5F5F7] dark:bg-[#232326] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-center text-[#1D1D1F] dark:text-[#F5F5F7] shrink-0">
                            <CalendarCheck2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                          </div>
                          <h2 className="font-semibold text-base tracking-tight truncate" title={dp.notes}>
                            {dp.notes || 'Scheduled Event'}
                          </h2>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={isEditing ? 'Cancel edit' : 'Change date'}
                            onClick={() => {
                              if (isEditing) {
                                setEditingPlanId(null);
                                setNewPlanDate('');
                              } else {
                                setEditingPlanId(dp.outfit_category_planner_id);
                              }
                            }}
                            className="p-1.5 rounded-full text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#A1A1A6] dark:hover:text-[#F5F5F7] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                          >
                            {isEditing ? (
                              <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                            ) : (
                              <Pencil className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            aria-label="Delete event"
                            onClick={() => setConfirmDeleteId(dp.outfit_category_planner_id)}
                            className="p-1.5 rounded-full text-[#6E6E73] hover:text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div>
                        {isEditing ? (
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="date"
                              aria-label="New event date"
                              disabled={isUpdatingDate}
                              onChange={(e) => setNewPlanDate(e.target.value)}
                              className="flex-1 rounded-xl bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.08] px-3 py-1.5 text-xs outline-none focus:border-[#0071E3] cursor-pointer"
                            />
                            <button
                              type="button"
                              aria-label="Save date"
                              disabled={!newPlanDate || isUpdatingDate}
                              onClick={() => handleUpdateDate(dp.outfit_category_planner_id)}
                              className="p-2 rounded-full bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F] disabled:opacity-40 cursor-pointer"
                            >
                              {isUpdatingDate ? (
                                <Spinner size="xs" color="currentColor" />
                              ) : (
                                <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6]">
                            {dp.plan_date
                              ? new Date(dp.plan_date).toLocaleDateString(undefined, {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })
                              : 'Date not set'}
                          </p>
                        )}
                      </div>

                      {dp.outfit_category_id && (
                        <button
                          type="button"
                          onClick={() => navigate(`/dresses/${dp.outfit_category_id}`)}
                          className="w-full inline-flex items-center justify-between px-4 py-2 rounded-full text-xs font-medium bg-[#F5F5F7] hover:bg-zinc-200/80 dark:bg-[#232326] dark:hover:bg-[#2C2C2E] transition-colors cursor-pointer"
                        >
                          <span>View Collection</span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No scheduled looks"
              description={emptyPlansMsg}
              actionLabel="Browse Collections"
              onAction={() => navigate('/dresses')}
            />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedFuturePlans = Auth_Guard(Future_Plans);
export default ProtectedFuturePlans;
