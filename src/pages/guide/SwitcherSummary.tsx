import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { InitialsAvatar } from '../../components/InitialsAvatar';
import { PlannedVsActualChart } from '../../components/PlannedVsActualChart';
import {
  getStatusMeta,
  resolveMilestoneStatus,
  resolveGoalStatus,
} from '../../components/ItemDetailModal';
import { formatMoveLine } from '../../lib/matching';
import {
  ArrowLeft,
  CheckCircle,
  Circle,
  Video,
  MapPin,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Flag,
  Sparkles,
  Check,
  Edit3,
  MessageSquarePlus,
  ShieldCheck,
  Clock,
} from 'lucide-react';

export const SwitcherSummary: React.FC = () => {
  const {
    currentUser,
    currentMoveProfile,
    goals,
    suggestedGoals,
    sessions,
    currentRhythm,
    sprintPlan,
    addMilestone,
    updateMilestone,
    setMilestoneStatus,
    removeMilestone,
    reorderMilestone,
    finaliseSprintPlan,
    suggestWeeklyGoal,
    updateGoalStatus,
    nextCallAgendaItems,
  } = useApp();

  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneWeek, setNewMilestoneWeek] = useState(4);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingWeek, setEditingWeek] = useState(2);

  const [suggestedGoalText, setSuggestedGoalText] = useState('');
  const [goalSuggestedToast, setGoalSuggestedToast] = useState(false);

  const moveLine = formatMoveLine(
    currentMoveProfile?.from_role || 'Operations & Strategy Lead',
    currentMoveProfile?.to_role || 'Product Manager',
    false,
    currentMoveProfile?.industry || 'Operations'
  );

  const sortedMilestones = sprintPlan
    ? [...sprintPlan.milestones]
        .slice(0, 6)
        .sort(
          (a, b) =>
            Math.min(4, a.week ?? 1) -
            Math.min(4, b.week ?? 1)
        )
    : [];

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    addMilestone(newMilestoneTitle.trim(), newMilestoneWeek);
    setNewMilestoneTitle('');
  };

  const handleSuggestGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestedGoalText.trim()) return;
    suggestWeeklyGoal(suggestedGoalText.trim());
    setSuggestedGoalText('');
    setGoalSuggestedToast(true);
    setTimeout(() => setGoalSuggestedToast(false), 2000);
  };

  const currentWeek = Math.min(4, Math.max(1, currentRhythm?.week || 2));
  const changerDisplayName =
    currentUser?.role === 'switcher' ? currentUser.full_name : 'Bharat K.';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <Link
          to="/guide-home"
          className="text-sm text-muted hover:text-ink flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Career Guide Space</span>
        </Link>
        <span className="text-sm font-medium text-muted">
          Career Changer Plan &amp; Pre-call Summary
        </span>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <InitialsAvatar
              firstName={currentUser?.role === 'switcher' ? currentUser.first_name : 'Bharat'}
              lastInitial={currentUser?.role === 'switcher' ? currentUser.last_initial : 'K.'}
              size="lg"
            />
            <div>
              <h1 className="text-[20px] font-semibold text-ink">
                {changerDisplayName}
              </h1>
              <p className="text-sm text-muted flex items-center gap-1 mt-0.5">
                <MapPin className="w-4 h-4" />
                <span>{currentMoveProfile?.city || 'Bengaluru'}</span>
              </p>
            </div>
          </div>

          <span className="text-sm px-3 py-1 rounded-full bg-primary-soft text-primary font-medium">
            Week {currentWeek} of 4
          </span>
        </div>

        <div className="p-4 rounded-xl bg-bg border border-border space-y-1">
          <span className="text-sm font-medium text-muted block">Transition</span>
          <p className="text-base font-semibold text-ink">{moveLine}</p>
        </div>

        {/* Career Guide sees the same Planned vs Actual chart (Section 3) */}
        {sprintPlan && (
          <PlannedVsActualChart
            sprintPlan={sprintPlan}
            currentWeek={currentWeek}
            subjectLabel={changerDisplayName}
          />
        )}

        {nextCallAgendaItems.length > 0 && (
          <div className="p-4 rounded-xl bg-bg border border-border space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
              <MessageSquarePlus className="w-4 h-4" />
              <span>Career Changer&apos;s Next Call Agenda Questions</span>
            </div>
            <ul className="space-y-1 text-sm text-ink">
              {nextCallAgendaItems.map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-bg border border-border">
            <span className="text-muted block">Experience</span>
            <span className="font-medium text-ink">
              {currentMoveProfile?.years_experience || 5} years
            </span>
          </div>
          <div className="p-3 rounded-xl bg-bg border border-border">
            <span className="text-muted block">Priority</span>
            <span className="font-medium text-ink">
              {currentMoveProfile?.priority || 'Speed to role'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-bg border border-border">
            <span className="text-muted block">Dependants</span>
            <span className="font-medium text-ink">
              {currentMoveProfile?.dependants || 'None'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-bg border border-border">
            <span className="text-muted block">When free</span>
            <span className="font-medium text-ink">
              {(currentMoveProfile?.availability || ['Weekday evenings'])[0]}
            </span>
          </div>
        </div>

        <div
          data-testid="guide-plan-editor"
          className="space-y-4 pt-4 border-t border-border"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-primary" />
                <span>
                  4-Week Milestones ({sprintPlan?.status === 'finalised' ? 'Finalised' : 'Draft'})
                </span>
              </h2>
              <p className="text-sm text-muted mt-0.5">
                Editing a finalised plan preserves the original baseline and marks &ldquo;Plan updated in week {currentWeek}&rdquo;.
              </p>
            </div>

            {sprintPlan?.status !== 'finalised' ? (
              <button
                type="button"
                onClick={finaliseSprintPlan}
                className="px-4 py-2 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Finalise Plan Baseline</span>
              </button>
            ) : (
              <span className="px-3 py-1 rounded-full bg-bg border border-border text-success text-sm font-medium flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                <span>
                  Baseline Finalised
                  {sprintPlan?.baseline?.updated_in_week
                    ? ` · Updated in week ${sprintPlan.baseline.updated_in_week}`
                    : ''}
                </span>
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {sortedMilestones.map((m, idx) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-bg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {editingMilestoneId === m.id ? (
                  <div className="flex-1 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl border border-border bg-surface text-sm text-ink"
                    />
                    <select
                      value={editingWeek}
                      onChange={(e) => setEditingWeek(parseInt(e.target.value) || 1)}
                      className="px-2.5 py-1.5 rounded-xl border border-border bg-surface text-sm text-ink"
                    >
                      {[1, 2, 3, 4].map((w) => (
                        <option key={w} value={w}>
                          Week {w}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        updateMilestone(m.id, { title: editingTitle, week: editingWeek });
                        setEditingMilestoneId(null);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-primary">
                          Target: Week {Math.min(4, m.week ?? 1)} of 4
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full border text-sm font-medium ${
                            getStatusMeta(resolveMilestoneStatus(m)).pillClasses
                          }`}
                        >
                          {getStatusMeta(resolveMilestoneStatus(m)).badge}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-ink">{m.title}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                      {resolveMilestoneStatus(m) === 'done' && (
                        <button
                          type="button"
                          onClick={() => setMilestoneStatus(m.id, 'done_reviewed')}
                          className="px-3 py-1 rounded-lg bg-primary-soft border border-primary text-primary text-sm font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Mark Reviewed</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => reorderMilestone(m.id, 'up')}
                        className="p-1.5 rounded-lg border border-border hover:bg-surface disabled:opacity-40 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-4 h-4 text-ink" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sortedMilestones.length - 1}
                        onClick={() => reorderMilestone(m.id, 'down')}
                        className="p-1.5 rounded-lg border border-border hover:bg-surface disabled:opacity-40 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-4 h-4 text-ink" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMilestoneId(m.id);
                          setEditingTitle(m.title);
                          setEditingWeek(Math.min(4, m.week ?? 1));
                        }}
                        className="p-1.5 rounded-lg border border-border hover:bg-surface cursor-pointer"
                        title="Edit milestone"
                      >
                        <Edit3 className="w-4 h-4 text-ink" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeMilestone(m.id)}
                        className="p-1.5 rounded-lg border border-border text-danger hover:bg-surface cursor-pointer"
                        title="Remove milestone"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleAddMilestone} className="flex flex-col sm:flex-row gap-2 pt-1">
            <input
              type="text"
              value={newMilestoneTitle}
              onChange={(e) => setNewMilestoneTitle(e.target.value)}
              placeholder="Add a milestone..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
            />
            <select
              value={newMilestoneWeek}
              onChange={(e) => setNewMilestoneWeek(parseInt(e.target.value) || 4)}
              className="px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
            >
              {[1, 2, 3, 4].map((w) => (
                <option key={w} value={w}>
                  Target: Week {w}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl border border-primary text-primary hover:bg-primary-soft text-sm font-medium flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Milestone</span>
            </button>
          </form>
        </div>

        <div className="space-y-3 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Suggest Weekly Goals</span>
            </h2>
            {goalSuggestedToast && (
              <span className="text-sm text-success font-medium">
                Suggested to career changer
              </span>
            )}
          </div>

          <form onSubmit={handleSuggestGoal} className="flex gap-2">
            <input
              type="text"
              value={suggestedGoalText}
              onChange={(e) => setSuggestedGoalText(e.target.value)}
              placeholder="Suggest a goal for this week..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-ink text-sm font-medium shrink-0 cursor-pointer"
            >
              Suggest Goal
            </button>
          </form>

          {suggestedGoals.length > 0 && (
            <div className="text-sm text-muted space-y-1">
              <span className="font-medium text-ink">Currently suggested:</span>
              <ul className="list-disc pl-5 space-y-0.5">
                {suggestedGoals.map((sg) => (
                  <li key={sg.id}>{sg.text}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-2.5 pt-2 border-t border-border">
          <h2 className="text-base font-semibold text-ink">
            Career Changer&apos;s Active Weekly Goals
          </h2>
          <div className="space-y-2">
            {goals.map((g) => {
              const gStatus = resolveGoalStatus(g);
              const meta = getStatusMeta(gStatus);
              return (
                <div
                  key={g.id}
                  className="p-3.5 rounded-xl bg-bg border border-border flex items-center justify-between gap-3 flex-wrap text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    {gStatus === 'done_reviewed' ? (
                      <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                    ) : gStatus === 'done' ? (
                      <CheckCircle className="w-4 h-4 text-success shrink-0" />
                    ) : gStatus === 'partly' ? (
                      <Clock className="w-4 h-4 text-warning shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted shrink-0" />
                    )}
                    <div>
                      <span className="font-medium text-ink block">{g.text}</span>
                      <span className="text-muted">{meta.shortMeaning}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full border font-medium ${meta.pillClasses}`}>
                      {meta.badge}
                    </span>
                    {gStatus === 'done' && (
                      <button
                        type="button"
                        onClick={() => updateGoalStatus(g.id, 'done_reviewed')}
                        className="px-3 py-1 rounded-lg bg-primary-soft border border-primary text-primary font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Mark Reviewed</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <a
            href={sessions[0]?.video_url || 'https://meet.jit.si/plm-guide-call'}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-2"
          >
            <Video className="w-4 h-4" />
            <span>Join 30-min call</span>
          </a>
        </div>
      </div>
    </div>
  );
};
