import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PlannedVsActualChart } from '../components/PlannedVsActualChart';
import {
  ItemDetailModal,
  Layer3DetailItem,
  getStatusMeta,
  resolveMilestoneStatus,
  resolveGoalStatus,
} from '../components/ItemDetailModal';
import { downloadIcsFile, generateIcsContent } from '../lib/calendar';
import { GoalStatus } from '../types';
import {
  CheckCircle,
  Circle,
  Calendar,
  ArrowLeft,
  X,
  Download,
  ChevronRight,
  Flag,
  CheckSquare,
  ShieldCheck,
  Clock,
  Edit3,
  Check,
} from 'lucide-react';

export const MyPlan: React.FC = () => {
  const {
    currentRhythm,
    sprintPlan,
    setMilestoneStatus,
    goals,
    updateGoalStatus,
    replaceGoal,
    sessions,
    guidesList,
    updateRhythmSchedule,
    askGuideAboutItem,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const currentWeek = Math.min(4, Math.max(1, currentRhythm?.week || 2));
  const paramWeek = Number(searchParams.get('week'));
  const initialWeek = paramWeek >= 1 && paramWeek <= 4 ? paramWeek : currentWeek;

  const [selectedWeek, setSelectedWeek] = useState<number>(initialWeek);
  const [detailItem, setDetailItem] = useState<Layer3DetailItem | null>(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editingGoalText, setEditingGoalText] = useState('');
  const [guideSlot, setGuideSlot] = useState(
    currentRhythm?.guide_slot || 'Wednesdays 6:30 PM'
  );

  useEffect(() => {
    const w = Number(searchParams.get('week'));
    if (w >= 1 && w <= 4) {
      setSelectedWeek(w);
    }
  }, [searchParams]);

  const matchedGuide =
    guidesList.find((g) => g.profile.id === currentRhythm?.guide_id)?.profile ||
    guidesList[0].profile;
  const guideFullName = `${matchedGuide.first_name} ${matchedGuide.last_initial}`;

  const allMilestones = sprintPlan?.milestones || [];
  const baselineTargets =
    sprintPlan?.baseline?.milestone_target_weeks ||
    allMilestones.map((m) => Math.min(4, Math.max(1, m.week || 1)));

  const weekSummaries = [1, 2, 3, 4].map((wk) => {
    const dueMilestones = allMilestones.filter(
      (m) => Math.min(4, Math.max(1, m.week || 1)) === wk
    );
    const weekGoals = goals.filter((g) => (g.week_number || currentWeek) === wk);
    const plannedMilestonesCount =
      baselineTargets.filter((tw) => tw === wk).length || dueMilestones.length;
    const doneMilestonesCount = dueMilestones.filter((m) => m.completed).length;

    const plannedGoalsCount = weekGoals.length;
    const doneGoalsCount = weekGoals.filter(
      (g) => g.status === 'done' || g.status === 'done_reviewed'
    ).length;

    const plannedTotal = plannedMilestonesCount + plannedGoalsCount;
    const doneTotal = doneMilestonesCount + doneGoalsCount;

    const callStatus =
      wk < currentWeek ? 'Attended' : wk === currentWeek ? 'Scheduled this week' : 'Upcoming';

    return {
      week: wk,
      plannedTotal,
      doneTotal,
      dueMilestones,
      weekGoals,
      callStatus,
    };
  });

  const activeWeekData =
    weekSummaries.find((w) => w.week === selectedWeek) || weekSummaries[0];

  const guideSession = sessions.find((s) => s.kind === 'guide') || sessions[0];

  const handleSelectWeek = (wk: number) => {
    setSelectedWeek(wk);
    setSearchParams({ week: String(wk) });
  };

  const handleDownloadIcs = () => {
    if (!guideSession) return;
    const icsText = generateIcsContent({
      title: guideSession.title,
      description: 'Weekly 30-minute Career Guide call on People Like Me',
      startsAt: guideSession.starts_at,
      durationMin: guideSession.duration_min,
      videoUrl: guideSession.video_url,
    });
    downloadIcsFile('people-like-me-guide-call', icsText);
  };

  const handleSaveReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    updateRhythmSchedule(guideSlot, 'Thursdays 7:00 PM', 'Mondays 6:30 PM');
    setShowRescheduleModal(false);
  };

  const renderStatusIcon = (status: GoalStatus) => {
    if (status === 'done_reviewed') {
      return <ShieldCheck className="w-5 h-5 text-primary shrink-0" />;
    }
    if (status === 'done') {
      return <CheckCircle className="w-5 h-5 text-success shrink-0" />;
    }
    if (status === 'partly') {
      return <Clock className="w-5 h-5 text-warning shrink-0" />;
    }
    return <Circle className="w-5 h-5 text-muted shrink-0" />;
  };

  const displayedGoals =
    activeWeekData.weekGoals.length > 0
      ? activeWeekData.weekGoals
      : activeWeekData.week === currentWeek
      ? goals
      : [];

  return (
    <div className="space-y-6" data-testid="my-plan-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-ink mb-1"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-[28px] font-semibold text-ink">My 4-Week Plan</h1>
        </div>

        <Link
          to="/goals"
          className="self-start sm:self-auto px-4 py-2.5 rounded-[12px] bg-primary text-white text-[14px] font-semibold"
        >
          Manage weekly goals
        </Link>
      </div>

      {/* Main Content (Left) + Quiet Reference Sidebar on the Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PRIMARY FOCUS: Planned vs Actual + Weeks 1..4 + Week Details */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* 1. Planned vs Actual Chart right up front */}
          <PlannedVsActualChart
            sprintPlan={sprintPlan}
            currentWeek={currentWeek}
            onSelectWeek={handleSelectWeek}
          />

          {/* 2. Four Weeks List ("Planned X · Done Y") */}
          <section className="space-y-3" data-testid="layer2-weeks-list">
            <h2 className="text-[16px] font-semibold text-ink">
              Weeks 1 to 4
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {weekSummaries.map((ws) => {
                const isSelected = ws.week === selectedWeek;
                return (
                  <button
                    key={ws.week}
                    type="button"
                    data-testid={`layer2-week-row-${ws.week}`}
                    onClick={() => handleSelectWeek(ws.week)}
                    className={`text-left p-4 rounded-[12px] border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-primary-soft border-primary text-ink'
                        : 'bg-bg border-border hover:bg-surface text-ink'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[16px] font-semibold">Week {ws.week}</span>
                      {ws.week === currentWeek && (
                        <span className="text-[14px] font-medium text-primary">Now</span>
                      )}
                    </div>
                    <p className="text-[14px] text-muted mt-1">
                      Planned {ws.plannedTotal} · Done {ws.doneTotal}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Selected Week Breakdown */}
          <section
            data-testid={`layer2-week-detail-${activeWeekData.week}`}
            className="bg-surface border border-border rounded-[12px] p-5 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
              <div>
                <h3 className="text-[20px] font-semibold text-ink">
                  Week {activeWeekData.week} Plan &amp; Status
                </h3>
                <p className="text-[14px] text-muted">
                  Update statuses directly or tap any item for notes and history.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-soft border border-accent/25 text-[14px] text-accent font-medium self-start sm:self-auto">
                <Calendar className="w-4 h-4 text-accent" />
                <span>1:1 Call: {activeWeekData.callStatus}</span>
              </span>
            </div>

            {/* Milestones due */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Flag className="w-4 h-4 text-primary" />
                  <h4 className="text-[16px] font-semibold text-ink">
                    Milestones due in Week {activeWeekData.week}
                  </h4>
                </div>
                <span className="text-[14px] text-muted">
                  Outcome checkpoints with {guideFullName}
                </span>
              </div>

              {activeWeekData.dueMilestones.length === 0 ? (
                <p className="text-[14px] text-muted py-2">No milestone checkpoint due in this week.</p>
              ) : (
                <div className="space-y-2.5">
                  {activeWeekData.dueMilestones.map((ms) => {
                    const msStatus = resolveMilestoneStatus(ms);
                    const meta = getStatusMeta(msStatus);

                    return (
                      <div
                        key={ms.id}
                        className="p-4 rounded-[12px] bg-bg border border-border hover:border-primary/60 transition-colors space-y-3"
                      >
                        <button
                          type="button"
                          data-testid={`layer2-milestone-item-${ms.id}`}
                          onClick={() =>
                            setDetailItem({
                              id: ms.id,
                              kind: 'milestone',
                              title: ms.title,
                              description:
                                ms.description ||
                                'Milestone checkpoint agreed with your Career Guide.',
                              targetWeek: Math.min(4, Math.max(1, ms.week || 1)),
                              status: msStatus,
                              isDone: msStatus === 'done' || msStatus === 'done_reviewed',
                              statusLabel: meta.badge,
                              guideNote: ms.guide_note,
                              statusHistory: ms.status_history || [],
                            })
                          }
                          className="w-full text-left flex items-start justify-between gap-3 cursor-pointer"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="mt-0.5">{renderStatusIcon(msStatus)}</div>
                            <div className="space-y-0.5 min-w-0">
                              <span className="text-[16px] font-medium text-ink block">
                                {ms.title}
                              </span>
                              <span className="text-[14px] text-muted block">
                                {meta.shortMeaning}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`px-2.5 py-0.5 rounded-full border text-[14px] font-medium ${meta.pillClasses}`}
                            >
                              {meta.badge}
                            </span>
                            <ChevronRight className="w-5 h-5 text-muted" />
                          </div>
                        </button>

                        {msStatus !== 'done_reviewed' && (
                          <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-border text-[14px] flex-wrap">
                            <span className="text-muted mr-1">Status:</span>
                            {(
                              [
                                { code: 'not_yet', label: 'Not yet' },
                                { code: 'partly', label: 'Partially done' },
                                { code: 'done', label: 'Done (by you)' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.code}
                                type="button"
                                onClick={() => setMilestoneStatus(ms.id, opt.code)}
                                className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                  msStatus === opt.code
                                    ? 'bg-primary-soft border-primary text-primary font-medium'
                                    : 'bg-surface border-border text-muted hover:text-ink'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Weekly goals */}
            <div className="space-y-3 pt-2 border-t border-border">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-accent" />
                  <h4 className="text-[16px] font-semibold text-ink">
                    Week {activeWeekData.week} Goals
                  </h4>
                </div>
                <span className="text-[14px] text-muted">
                  Editable anytime — refine now or after your 1:1 call
                </span>
              </div>

              {displayedGoals.length === 0 ? (
                <p className="text-[14px] text-muted py-2">
                  No weekly action goals set for Week {activeWeekData.week} yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {displayedGoals.map((goal) => {
                    const gStatus = resolveGoalStatus(goal);
                    const meta = getStatusMeta(gStatus);
                    const isEditingThisGoal = editingGoalId === goal.id;

                    return (
                      <div
                        key={goal.id}
                        className="p-4 rounded-[12px] bg-bg border border-border hover:border-primary/60 transition-colors space-y-3"
                      >
                        {isEditingThisGoal ? (
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <input
                              type="text"
                              value={editingGoalText}
                              onChange={(e) => setEditingGoalText(e.target.value)}
                              data-testid={`inline-edit-goal-input-${goal.id}`}
                              aria-label="Edit goal text"
                              className="flex-1 px-3 py-2 rounded-lg border border-primary bg-surface text-[15px] text-ink focus:outline-none"
                              autoFocus
                            />
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const trimmed = editingGoalText.trim();
                                  if (trimmed) {
                                    replaceGoal(goal.id, trimmed);
                                  }
                                  setEditingGoalId(null);
                                }}
                                data-testid={`inline-save-goal-btn-${goal.id}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-white text-[13px] font-semibold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingGoalId(null)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-muted hover:text-ink text-[13px] font-medium cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            data-testid={`layer2-goal-item-${goal.id}`}
                            onClick={() =>
                              setDetailItem({
                                id: goal.id,
                                kind: 'goal',
                                title: goal.text,
                                description:
                                  goal.description ||
                                  'Weekly action step you set to make progress toward your milestones.',
                                targetWeek: goal.week_number || activeWeekData.week,
                                status: gStatus,
                                isDone: gStatus === 'done' || gStatus === 'done_reviewed',
                                statusLabel: meta.badge,
                                guideNote: goal.guide_note,
                                statusHistory: goal.status_history || [],
                              })
                            }
                            className="w-full text-left flex items-start justify-between gap-3 cursor-pointer"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="mt-0.5">{renderStatusIcon(gStatus)}</div>
                              <div className="space-y-0.5 min-w-0">
                                <span className="text-[16px] font-medium text-ink block">
                                  {goal.text}
                                </span>
                                <span className="text-[14px] text-muted block">
                                  {meta.shortMeaning}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`px-2.5 py-0.5 rounded-full border text-[14px] font-medium ${meta.pillClasses}`}
                              >
                                {meta.badge}
                              </span>
                              <ChevronRight className="w-5 h-5 text-muted" />
                            </div>
                          </button>
                        )}

                        {!isEditingThisGoal && (
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-[14px] flex-wrap">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGoalId(goal.id);
                                setEditingGoalText(goal.text);
                              }}
                              data-testid={`inline-edit-goal-btn-${goal.id}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface text-ink hover:border-accent hover:text-accent text-[13px] font-medium transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit goal</span>
                            </button>

                            {gStatus !== 'done_reviewed' && (
                              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                <span className="text-muted mr-1">Status:</span>
                                {(
                                  [
                                    { code: 'not_yet', label: 'Not yet' },
                                    { code: 'partly', label: 'Partially done' },
                                    { code: 'done', label: 'Done (by you)' },
                                  ] as const
                                ).map((opt) => (
                                  <button
                                    key={opt.code}
                                    type="button"
                                    onClick={() => updateGoalStatus(goal.id, opt.code)}
                                    className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                      gStatus === opt.code
                                        ? 'bg-primary-soft border-primary text-primary font-medium'
                                        : 'bg-surface border-border text-muted hover:text-ink'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Weekly Call Guiding Note & Calendar Controls */}
            <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px]">
              <div>
                <p className="font-medium text-ink">
                  Weekly 1:1 Career Guide call ({guideSlot})
                </p>
                <p className="text-muted">
                  30 minutes with {guideFullName} · {activeWeekData.callStatus}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="px-3.5 py-2 rounded-[12px] border border-border bg-bg hover:bg-surface text-ink font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Calendar (.ics)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRescheduleModal(true)}
                  className="px-3.5 py-2 rounded-[12px] border border-border bg-bg hover:bg-surface text-ink font-medium cursor-pointer"
                >
                  Reschedule
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* QUIET SIDEBAR (Right): Compact Gist of Milestones vs Goals & Statuses */}
        <aside
          data-testid="milestones-vs-goals-guide"
          aria-label="Plan and status guide"
          className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 bg-surface border border-border rounded-[12px] p-4 space-y-4 text-[14px]"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-soft text-accent text-[12px] font-semibold">
            Quick guide
          </span>

          <div className="space-y-2.5">
            <div className="flex items-start gap-2">
              <Flag className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="text-muted leading-snug">
                <strong className="text-ink font-medium">Milestones:</strong> Big 4-week checkpoints set with {matchedGuide.first_name}.
              </p>
            </div>
            <div className="flex items-start gap-2">
              <CheckSquare className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="text-muted leading-snug">
                <strong className="text-ink font-medium">Weekly goals:</strong> Small action steps you take each week.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-border space-y-2">
            <span className="font-medium text-muted block">Statuses</span>
            <div className="flex items-start gap-2">
              <Circle className="w-4 h-4 text-muted shrink-0 mt-0.5" />
              <p className="text-muted leading-snug">
                <strong className="text-ink font-medium">Not yet:</strong> Yet to start
              </p>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-warning shrink-0 mt-0.5" />
              <p className="text-muted leading-snug">
                <strong className="text-ink font-medium">Partially done:</strong> Started, in progress
              </p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <p className="text-muted leading-snug">
                <strong className="text-ink font-medium">Done (by you):</strong> Done, awaiting guide review
              </p>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="text-muted leading-snug">
                <strong className="text-ink font-medium">Done &amp; reviewed:</strong> Reviewed by Career Guide
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* LAYER 3: Goal / Milestone Detail Modal */}
      <ItemDetailModal
        item={detailItem}
        guideName={guideFullName}
        onClose={() => setDetailItem(null)}
        onChangeStatus={(it, nextStatus) => {
          if (it.kind === 'milestone') {
            setMilestoneStatus(it.id, nextStatus);
          } else {
            updateGoalStatus(it.id, nextStatus);
          }
          const nextMeta = getStatusMeta(nextStatus);
          setDetailItem({
            ...it,
            status: nextStatus,
            isDone: nextStatus === 'done' || nextStatus === 'done_reviewed',
            statusLabel: nextMeta.badge,
          });
        }}
        onMarkDone={(it) => {
          const next: GoalStatus = it.isDone ? 'not_yet' : 'done';
          if (it.kind === 'milestone') {
            setMilestoneStatus(it.id, next);
          } else {
            updateGoalStatus(it.id, next);
          }
        }}
        onAskGuide={(title) => askGuideAboutItem(title)}
      />

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
          <div className="w-full max-w-md bg-bg border border-border rounded-[12px] p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="text-[20px] font-semibold text-ink">Reschedule weekly call</h3>
              <button
                type="button"
                onClick={() => setShowRescheduleModal(false)}
                className="p-1 text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveReschedule} className="space-y-3 text-[14px]">
              <div className="space-y-1">
                <label className="font-medium text-ink block">Career Guide call (30 min)</label>
                <input
                  type="text"
                  value={guideSlot}
                  onChange={(e) => setGuideSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-border bg-surface text-ink text-[16px]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRescheduleModal(false)}
                  className="px-4 py-2 rounded-[12px] border border-border text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-[12px] bg-primary text-white font-semibold cursor-pointer"
                >
                  Save schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
