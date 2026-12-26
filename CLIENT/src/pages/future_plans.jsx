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
import SkeletonGrid from '../components/SkeletonGrid.jsx';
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

  const parseLocalDate = (value) => {
    if (!value) return null;
    const str = String(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [y, m, d] = str.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    const parsed = new Date(str);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const toDateInputValue = (value) => {
    const dt = parseLocalDate(value);
    if (!dt) return '';
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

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
    <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#161513] text-[#1f1b16] dark:text-[#efe9de] font-sans flex flex-col justify-between transition-colors duration-150">
      <Snackbar
        show={snackbar.show}
        type={snackbar.type}
        message={snackbar.message}
        onClose={closeSnackbar}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Remove scheduled event"
        description="This will remove the event from your look calendar."
        confirmLabel="Remove"
        loading={Boolean(deletingId)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <div>
        <Navbar />

        <main id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 outline-none">
          <ScrollReveal y={8} duration={0.32} className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-medium">Schedule</h1>
                <p className="text-sm text-[#5e554a] dark:text-[#b3aca0] mt-1">
                  Assigned collections and dates for upcoming occasions
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/dresses')}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] dark:bg-[#efe9de] dark:text-[#161513] dark:hover:bg-white transition-colors duration-150 cursor-pointer w-fit"
              >
                <CalendarPlus className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                <span>Pick a collection</span>
              </button>
            </div>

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

            {loading ? (
              <SkeletonGrid variant="schedule" count={6} />
            ) : displayPlans.length > 0 ? (
              <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {displayPlans.map((dp) => {
                  const isEditing = editingPlanId === dp.outfit_category_planner_id;
                  const parsedDate = parseLocalDate(dp.plan_date);

                  return (
                    <div
                      key={dp.outfit_category_planner_id}
                      className="h-full rounded-2xl atelier-card hover:!border-[#1f1b16]/[0.18] dark:hover:!border-[#efe9de]/[0.2] hover:-translate-y-0.5 p-5 transition-[transform,border-color] duration-200 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {parsedDate ? (
                            <div
                              aria-hidden="true"
                              className="w-10 h-10 rounded-lg bg-[#efe9df] dark:bg-[#262421] border border-[#1f1b16]/[0.08] dark:border-[#efe9de]/[0.08] flex flex-col items-center justify-center shrink-0 leading-none"
                            >
                              <span className="font-mono-tabular text-[10px] font-medium text-[#b54720] dark:text-[#d97745] uppercase">
                                {parsedDate.toLocaleDateString('en-US', { month: 'short' })}
                              </span>
                              <span className="font-mono-tabular text-sm font-medium text-[#1f1b16] dark:text-[#efe9de] mt-0.5">
                                {parsedDate.getDate()}
                              </span>
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-[#efe9df] dark:bg-[#262421] border border-[#1f1b16]/[0.06] dark:border-[#efe9de]/[0.06] flex items-center justify-center text-[#686056] dark:text-[#9d968b] shrink-0">
                              <CalendarCheck2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            </div>
                          )}
                          <h2 className="font-medium text-base truncate" title={dp.notes}>
                            {dp.notes || 'Scheduled event'}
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
                                setNewPlanDate(toDateInputValue(dp.plan_date));
                              }
                            }}
                            className="p-1.5 rounded-lg text-[#686056] hover:text-[#1f1b16] dark:text-[#9d968b] dark:hover:text-[#efe9de] hover:bg-[#efe9df] dark:hover:bg-[#262421] transition-colors duration-150 cursor-pointer"
                          >
                            {isEditing ? (
                              <X className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            ) : (
                              <Pencil className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            aria-label="Delete event"
                            onClick={() => setConfirmDeleteId(dp.outfit_category_planner_id)}
                            className="p-1.5 rounded-lg text-[#686056] hover:text-[#dc2626] dark:text-[#9d968b] dark:hover:text-[#e5484d] hover:bg-[#dc2626]/10 transition-colors duration-150 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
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
                              value={newPlanDate}
                              onChange={(e) => setNewPlanDate(e.target.value)}
                              className="flex-1 h-9 rounded-lg bg-[#f7f4ee] dark:bg-[#262421] border border-[#1f1b16]/[0.1] dark:border-[#efe9de]/[0.1] px-3 text-xs outline-none focus:border-[#b54720] dark:focus:border-[#d97745] cursor-pointer"
                            />
                            <button
                              type="button"
                              aria-label="Save date"
                              disabled={!newPlanDate || isUpdatingDate}
                              onClick={() => handleUpdateDate(dp.outfit_category_planner_id)}
                              className="h-9 px-3 rounded-lg bg-[#1f1b16] text-[#fdfbf7] dark:bg-[#efe9de] dark:text-[#161513] disabled:opacity-40 cursor-pointer"
                            >
                              {isUpdatingDate ? (
                                <Spinner size="xs" color="currentColor" />
                              ) : (
                                <Check className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <p className="font-mono-tabular text-xs text-[#5e554a] dark:text-[#b3aca0]">
                            {parsedDate
                              ? parsedDate.toLocaleDateString(undefined, {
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
                          className="w-full inline-flex items-center justify-between h-9 px-3.5 rounded-lg text-sm font-medium bg-[#efe9df] hover:bg-[#e5ddd0] dark:bg-[#262421] dark:hover:bg-[#302d29] transition-colors duration-150 cursor-pointer"
                        >
                          <span>View collection</span>
                          <ArrowRight className="w-4 h-4 stroke-[1.5] text-[#686056] dark:text-[#9d968b]" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Calendar}
                title="No scheduled looks"
                description={emptyPlansMsg}
                actionLabel="Browse collections"
                onAction={() => navigate('/dresses')}
              />
            )}
          </ScrollReveal>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const ProtectedFuturePlans = Auth_Guard(Future_Plans);
export default ProtectedFuturePlans;
