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
} from 'lucide-react';

export const MyPlan: React.FC = () => {
  const {
    currentRhythm,
    sprintPlan,
    setMilestoneStatus,
    goals,
    updateGoalStatus,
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
    <div className="space-y-6 max-w-3xl mx-auto" data-testid="my-plan-screen">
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

      {/* UPFRONT CLARITY CARD: Milestones vs. Weekly Goals + 4 Status Definitions */}
      <section
        data-testid="milestones-vs-goals-guide"
        className="bg-surface border border-border rounded-[12px] p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-[12px] bg-bg border border-border space-y-1">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-ink">
              <Flag className="w-4 h-4 text-primary shrink-0" />
              <span>Milestones — Big Checkpoints</span>
            </div>
            <p className="text-[14px] text-muted leading-snug">
              3–5 outcome checkpoints across the 4 weeks, <strong className="text-ink font-medium">set with your Career Guide</strong> (e.g., CV narrative ready, case study complete).
            </p>
          </div>

          <div className="p-3.5 rounded-[12px] bg-bg border border-border space-y-1">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-ink">
              <CheckSquare className="w-4 h-4 text-primary shrink-0" />
              <span>Weekly Goals — Your Action Steps</span>
            </div>
            <p className="text-[14px] text-muted leading-snug">
              2–3 concrete tasks <strong className="text-ink font-medium">you commit to each week</strong> to reach those milestones (e.g., rewrite 4 bullets, send 5 outreach notes).
            </p>
          </div>
        </div>

        {/* Upfront Status Key */}
        <div className="pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[14px]">
          <div className="flex items-start gap-2">
            <Circle className="w-4 h-4 text-muted shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-ink block">Not yet</span>
              <span className="text-muted">Yet to start</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-warning shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-ink block">Partially done</span>
              <span className="text-muted">Started · In progress</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-ink block">Done (by you)</span>
              <span className="text-muted">Done · Awaiting guide review</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-ink block">Done &amp; reviewed</span>
              <span className="text-muted">Reviewed by Career Guide</span>
            </div>
          </div>
        </div>
      </section>

      {/* Planned vs Actual Chart */}
      <PlannedVsActualChart
        sprintPlan={sprintPlan}
        currentWeek={currentWeek}
        onSelectWeek={handleSelectWeek}
      />

      {/* LAYER 2: Four Weeks List ("Planned X · Done Y") */}
      <section className="space-y-3" data-testid="layer2-weeks-list">
        <h2 className="text-[16px] font-semibold text-ink">
          Select a week (Weeks 1 to 4)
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

      {/* Selected Week Breakdown: Clearly Separated Milestones vs Weekly Goals */}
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
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bg border border-border text-[14px] text-ink self-start sm:self-auto">
            <Calendar className="w-4 h-4 text-primary" />
            <span>1:1 Call: {activeWeekData.callStatus}</span>
          </span>
        </div>

        {/* 1. MILESTONES DUE */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-primary" />
              <h4 className="text-[16px] font-semibold text-ink">
                Milestones due in Week {activeWeekData.week}
              </h4>
            </div>
            <span className="text-[14px] text-muted">
              Outcome checkpoints agreed with {guideFullName}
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

                    {/* Direct 1-tap progress buttons on each milestone */}
                    {msStatus !== 'done_reviewed' && (
                      <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-border text-[14px]">
                        <span className="text-muted mr-1">Set status:</span>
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

        {/* 2. WEEKLY GOALS */}
        <div className="space-y-3 pt-2 border-t border-border">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-primary" />
              <h4 className="text-[16px] font-semibold text-ink">
                Week {activeWeekData.week} Goals (Your Weekly Actions)
              </h4>
            </div>
            <span className="text-[14px] text-muted">
              Action steps you execute this week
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

                return (
                  <div
                    key={goal.id}
                    className="p-4 rounded-[12px] bg-bg border border-border hover:border-primary/60 transition-colors space-y-3"
                  >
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

                    {gStatus !== 'done_reviewed' && (
                      <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-border text-[14px]">
                        <span className="text-muted mr-1">Set status:</span>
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
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Weekly Call Guiding Note & Calendar Controls */}
        <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px]">
          <div>
            <p className="font-medium text-ink">
              Weekly 1:1 Career Guide review call ({guideSlot})
            </p>
            <p className="text-muted">
              Items marked &ldquo;Done (by you)&rdquo; become &ldquo;Done &amp; reviewed&rdquo; once {guideFullName} reviews them with you.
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
