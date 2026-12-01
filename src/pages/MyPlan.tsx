import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PlannedVsActualChart } from '../components/PlannedVsActualChart';
import { ItemDetailModal, Layer3DetailItem } from '../components/ItemDetailModal';
import { downloadIcsFile, generateIcsContent } from '../lib/calendar';
import {
  CheckCircle,
  Circle,
  Calendar,
  Info,
  ArrowLeft,
  X,
  Download,
  ChevronRight,
} from 'lucide-react';

export const MyPlan: React.FC = () => {
  const {
    currentRhythm,
    sprintPlan,
    toggleMilestoneComplete,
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
  const [showHowWeekWorks, setShowHowWeekWorks] = useState<boolean>(() => {
    return localStorage.getItem('plm_seen_how_4_weeks_work') !== 'true';
  });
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

  const dismissExplainer = () => {
    setShowHowWeekWorks(false);
    localStorage.setItem('plm_seen_how_4_weeks_work', 'true');
  };

  const allMilestones = sprintPlan?.milestones || [];
  const baselineTargets =
    sprintPlan?.baseline?.milestone_target_weeks ||
    allMilestones.map((m) => Math.min(4, Math.max(1, m.week || 1)));

  // Build Layer 2 summary for each of the 4 weeks ("Planned X · Done Y")
  const weekSummaries = [1, 2, 3, 4].map((wk) => {
    const dueMilestones = allMilestones.filter(
      (m) => Math.min(4, Math.max(1, m.week || 1)) === wk
    );
    const weekGoals = goals.filter((g) => (g.week_number || currentWeek) === wk);
    const plannedMilestonesCount =
      baselineTargets.filter((tw) => tw === wk).length || dueMilestones.length;
    const doneMilestonesCount = dueMilestones.filter((m) => m.completed).length;

    const plannedGoalsCount = weekGoals.length;
    const doneGoalsCount = weekGoals.filter((g) => g.status === 'done').length;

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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHowWeekWorks(true)}
            data-testid="how-your-week-works-trigger"
            className="px-3.5 py-2 rounded-[12px] border border-border bg-bg hover:bg-surface text-[14px] font-medium text-ink flex items-center gap-2"
          >
            <Info className="w-5 h-5 text-primary" />
            <span>How your 4 weeks work</span>
          </button>
          <Link
            to="/goals"
            className="px-4 py-2 rounded-[12px] bg-primary text-white dark:text-[#0F0E14] text-[14px] font-semibold"
          >
            Edit goals
          </Link>
        </div>
      </div>

      {/* One-time "How your 4 weeks work" Explainer */}
      {showHowWeekWorks && (
        <div
          data-testid="how-your-week-works-explainer"
          className="bg-surface border border-border rounded-[12px] p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-semibold text-ink">How your 4 weeks work</span>
            <button
              type="button"
              onClick={dismissExplainer}
              aria-label="Close explainer"
              className="p-1 text-muted hover:text-ink"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[14px]">
            <div className="p-3.5 rounded-[12px] bg-bg border border-border">
              <p className="font-semibold text-ink">1. Weekly 30-min call</p>
              <p className="text-muted mt-1">
                Meet {matchedGuide.first_name} once a week to review your plan and unblock next steps.
              </p>
            </div>
            <div className="p-3.5 rounded-[12px] bg-bg border border-border">
              <p className="font-semibold text-ink">2. Baseline milestones</p>
              <p className="text-muted mt-1">
                3 to 5 target milestones across Weeks 1–4 tracked on your Planned vs Actual chart.
              </p>
            </div>
            <div className="p-3.5 rounded-[12px] bg-bg border border-border">
              <p className="font-semibold text-ink">3. Weekly goals</p>
              <p className="text-muted mt-1">
                2–3 concrete weekly actions marked Done, Partly, or Not yet.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Planned vs Actual Chart */}
      <PlannedVsActualChart
        sprintPlan={sprintPlan}
        currentWeek={currentWeek}
        onSelectWeek={handleSelectWeek}
      />

      {/* LAYER 2: Four Weeks List ("Planned X · Done Y") */}
      <section className="space-y-3" data-testid="layer2-weeks-list">
        <h2 className="text-[16px] font-semibold text-ink">
          Weeks 1 to 4 — Tap a week to inspect goals, milestones, and call
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {weekSummaries.map((ws) => {
            const isSelected = ws.week === selectedWeek;
            return (
              <button
                key={ws.week}
                type="button"
                data-testid={`layer2-week-row-${ws.week}`}
                onClick={() => handleSelectWeek(ws.week)}
                className={`text-left p-4 rounded-[12px] border transition-colors ${
                  isSelected
                    ? 'bg-primary-soft border-primary text-ink'
                    : 'bg-bg border-border hover:bg-surface text-ink'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-semibold">Week {ws.week}</span>
                  {ws.week === currentWeek && (
                    <span className="text-[14px] font-medium text-primary">Current</span>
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

      {/* Selected Week Breakdown: Milestones Due, Weekly Goals, and Call Status (Tap any item -> Layer 3) */}
      <section
        data-testid={`layer2-week-detail-${activeWeekData.week}`}
        className="bg-surface border border-border rounded-[12px] p-5 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h3 className="text-[20px] font-semibold text-ink">
              Week {activeWeekData.week} details
            </h3>
            <p className="text-[14px] text-muted">
              Tap any milestone or goal below to view notes, history, mark done, or add to call agenda.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bg border border-border text-[14px] text-ink">
            <Calendar className="w-4 h-4 text-primary" />
            <span>Call: {activeWeekData.callStatus}</span>
          </span>
        </div>

        {/* 1. Milestones due in selected week */}
        <div className="space-y-2.5">
          <h4 className="text-[14px] font-semibold text-muted">
            Milestones due in Week {activeWeekData.week}
          </h4>
          {activeWeekData.dueMilestones.length === 0 ? (
            <p className="text-[14px] text-muted py-2">No milestone due in this week.</p>
          ) : (
            <div className="space-y-2">
              {activeWeekData.dueMilestones.map((ms) => (
                <button
                  key={ms.id}
                  type="button"
                  data-testid={`layer2-milestone-item-${ms.id}`}
                  onClick={() =>
                    setDetailItem({
                      id: ms.id,
                      kind: 'milestone',
                      title: ms.title,
                      description:
                        ms.description ||
                        'Milestone drafted and agreed with your Career Guide.',
                      targetWeek: Math.min(4, Math.max(1, ms.week || 1)),
                      isDone: Boolean(ms.completed),
                      statusLabel: ms.completed ? 'Done' : 'Not yet',
                      guideNote: ms.guide_note,
                      statusHistory: ms.status_history || [],
                    })
                  }
                  className="w-full text-left p-4 rounded-[12px] bg-bg border border-border hover:border-primary flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {ms.completed ? (
                      <CheckCircle className="w-5 h-5 text-success shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted shrink-0" />
                    )}
                    <span className="text-[16px] font-medium text-ink">{ms.title}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[14px] text-muted">
                    <span>{ms.completed ? 'Done' : 'Not yet'}</span>
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Weekly goals for selected week */}
        <div className="space-y-2.5">
          <h4 className="text-[14px] font-semibold text-muted">
            Week {activeWeekData.week} goals
          </h4>
          {(activeWeekData.week === currentWeek ? goals : activeWeekData.weekGoals).length === 0 ? (
            <p className="text-[14px] text-muted py-2">
              No weekly goals recorded for Week {activeWeekData.week} yet.
            </p>
          ) : (
            <div className="space-y-2">
              {(activeWeekData.week === currentWeek ? goals : activeWeekData.weekGoals).map(
                (goal) => {
                  const isDone = goal.status === 'done';
                  const isPartly = goal.status === 'partly';
                  const statusLabel = isDone ? 'Done' : isPartly ? 'Partly done' : 'Not yet';

                  return (
                    <button
                      key={goal.id}
                      type="button"
                      data-testid={`layer2-goal-item-${goal.id}`}
                      onClick={() =>
                        setDetailItem({
                          id: goal.id,
                          kind: 'goal',
                          title: goal.text,
                          description:
                            goal.description ||
                            'Weekly focus item shared with your Career Guide.',
                          targetWeek: goal.week_number || activeWeekData.week,
                          isDone,
                          statusLabel,
                          guideNote: goal.guide_note,
                          statusHistory: goal.status_history || [],
                        })
                      }
                      className="w-full text-left p-4 rounded-[12px] bg-bg border border-border hover:border-primary flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {isDone ? (
                          <CheckCircle className="w-5 h-5 text-success shrink-0" />
                        ) : (
                          <Circle
                            className={`w-5 h-5 shrink-0 ${
                              isPartly ? 'text-warning' : 'text-muted'
                            }`}
                          />
                        )}
                        <span className="text-[16px] font-medium text-ink">{goal.text}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[14px] text-muted">
                        <span>{statusLabel}</span>
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </div>

        {/* 3. Weekly Call Guiding Note & Calendar Controls */}
        <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[14px]">
          <div>
            <p className="font-medium text-ink">
              Career Guide conversation: review your plan and next steps
            </p>
            <p className="text-muted">
              30-minute call with {guideFullName} ({guideSlot}) · {activeWeekData.callStatus}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="px-3.5 py-2 rounded-[12px] border border-border bg-bg hover:bg-surface text-ink font-medium inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Calendar (.ics)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRescheduleModal(true)}
              className="px-3.5 py-2 rounded-[12px] border border-border bg-bg hover:bg-surface text-ink font-medium"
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
        onMarkDone={(it) => {
          if (it.kind === 'milestone') {
            toggleMilestoneComplete(it.id);
          } else {
            updateGoalStatus(it.id, it.isDone ? 'not_yet' : 'done');
          }
        }}
        onAskGuide={(title) => askGuideAboutItem(title)}
      />

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-bg border border-border rounded-[12px] p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="text-[20px] font-semibold text-ink">Reschedule weekly call</h3>
              <button
                type="button"
                onClick={() => setShowRescheduleModal(false)}
                className="p-1 text-muted hover:text-ink"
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
                  className="px-4 py-2 rounded-[12px] border border-border text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-[12px] bg-primary text-white dark:text-[#0F0E14] font-semibold"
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
