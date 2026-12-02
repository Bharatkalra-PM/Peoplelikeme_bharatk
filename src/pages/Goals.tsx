import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isPodsEnabled } from '../lib/pilotConfig';
import {
  ItemDetailModal,
  Layer3DetailItem,
  getStatusMeta,
  resolveGoalStatus,
} from '../components/ItemDetailModal';
import { Goal, GoalStatus } from '../types';
import {
  CheckCircle,
  Circle,
  Share2,
  Sparkles,
  Check,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Clock,
  Flag,
  CheckSquare,
  Edit3,
  X,
} from 'lucide-react';

export const Goals: React.FC = () => {
  const {
    goals,
    suggestedGoals,
    acceptSuggestedGoal,
    dismissSuggestedGoal,
    updateGoalStatus,
    replaceGoal,
    saveWeeklyGoals,
    addPodPost,
    currentRhythm,
    guidesList,
    askGuideAboutItem,
  } = useApp();

  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();
  const currentWeek = Math.min(4, Math.max(1, currentRhythm?.week || 1));

  const matchedGuide =
    guidesList.find((g) => g.profile.id === currentRhythm?.guide_id)?.profile ||
    guidesList[0].profile;
  const guideFullName = `${matchedGuide.first_name} ${matchedGuide.last_initial}`;

  const [isEditing, setIsEditing] = useState(goals.length === 0);
  const [goalTexts, setGoalTexts] = useState<string[]>(() => {
    if (goals.length > 0) return goals.slice(0, 3).map((g) => g.text);
    return [
      'Confirm the first Career Guide conversation',
      'Rewrite top 4 CV bullets into target role format',
      'Send 5 warm outreach notes',
    ];
  });
  const [sharedWinId, setSharedWinId] = useState<string | null>(null);
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);
  const [editingSuggestionText, setEditingSuggestionText] = useState('');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editingGoalText, setEditingGoalText] = useState('');
  const [confirmedBanner, setConfirmedBanner] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveWeeklyGoals(goalTexts);
    setIsEditing(false);
    setConfirmedBanner(true);
  };

  const handleConfirmAndReturn = () => {
    if (isEditing) {
      saveWeeklyGoals(goalTexts);
      setIsEditing(false);
    }
    setConfirmedBanner(true);
    setTimeout(() => {
      navigate('/home');
    }, 300);
  };

  const handleShareWin = (goalText: string, goalId: string) => {
    addPodPost(`Goal done: ${goalText}`, true);
    setSharedWinId(goalId);
    setTimeout(() => setSharedWinId(null), 2000);
  };

  const selectedGoalStatus: GoalStatus = selectedGoal
    ? resolveGoalStatus(selectedGoal)
    : 'not_yet';
  const selectedGoalMeta = getStatusMeta(selectedGoalStatus);

  const detailItem: Layer3DetailItem | null = selectedGoal
    ? {
        id: selectedGoal.id,
        kind: 'goal',
        title: selectedGoal.text,
        description:
          selectedGoal.description ||
          'Weekly action step you commit to this week to reach your 4-week milestones.',
        targetWeek: selectedGoal.week_number || currentWeek,
        status: selectedGoalStatus,
        isDone: selectedGoalStatus === 'done' || selectedGoalStatus === 'done_reviewed',
        statusLabel: selectedGoalMeta.badge,
        guideNote: selectedGoal.guide_note,
        statusHistory: selectedGoal.status_history || [],
      }
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
        <div>
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink mb-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Week {currentWeek} of 4 Goals
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            to="/plan"
            className="px-3.5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5"
          >
            <Flag className="w-4 h-4 text-primary" />
            <span>My 4-Week Plan</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              if (!isEditing && goals.length > 0) {
                setGoalTexts(goals.slice(0, 3).map((g) => g.text));
              }
              setIsEditing(!isEditing);
            }}
            className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
          >
            {isEditing ? 'Cancel edit' : 'Edit goal text'}
          </button>
        </div>
      </div>

      {confirmedBanner && (
        <div
          role="status"
          className="p-4 rounded-xl bg-surface border border-border text-sm font-medium text-success flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Weekly goals saved.</span>
          </div>
          <Link to="/home" className="text-primary hover:underline font-medium">
            Return to Home
          </Link>
        </div>
      )}

      {/* Main Goals List (Left) + Quiet Quick Guide Sidebar (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          {suggestedGoals.length > 0 && (
            <div
              data-testid="goals-page-suggestions"
              className="bg-surface border border-border rounded-xl p-5 space-y-3"
            >
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-soft text-accent text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Suggested by {guideFullName}</span>
              </div>

              <div className="space-y-2.5">
                {suggestedGoals.map((sg) => (
                  <div
                    key={sg.id}
                    className="p-3.5 rounded-xl bg-bg border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    {editingSuggestionId === sg.id ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={editingSuggestionText}
                          onChange={(e) => setEditingSuggestionText(e.target.value)}
                          className="flex-1 px-3 py-1.5 rounded-xl border border-border bg-bg text-sm text-ink"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            acceptSuggestedGoal(sg.id, editingSuggestionText);
                            setEditingSuggestionId(null);
                          }}
                          className="px-3 py-1.5 rounded-xl border border-primary text-primary text-sm font-medium cursor-pointer"
                        >
                          Save &amp; Accept
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm font-medium text-ink">{sg.text}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => acceptSuggestedGoal(sg.id)}
                            className="px-3 py-1.5 rounded-xl border border-primary bg-primary-soft text-primary text-sm font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>Accept</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSuggestionId(sg.id);
                              setEditingSuggestionText(sg.text);
                            }}
                            className="px-3 py-1.5 rounded-xl border border-border text-sm font-medium text-ink cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => dismissSuggestedGoal(sg.id)}
                            className="px-3 py-1.5 rounded-xl border border-border text-sm text-muted hover:text-danger cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {isEditing ? (
            <form
              onSubmit={handleSave}
              className="bg-surface border border-border rounded-xl p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-ink">
                Set your 2 to 3 action goals for Week {currentWeek}
              </h2>
              <p className="text-sm text-muted">
                Visible to {guideFullName} for weekly review.
              </p>

              <div className="space-y-3 pt-2">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="space-y-1">
                    <label className="text-sm font-medium text-muted">
                      Goal {idx + 1} {idx === 2 ? '(Optional)' : ''}
                    </label>
                    <input
                      type="text"
                      value={goalTexts[idx] || ''}
                      onChange={(e) => {
                        const next = [...goalTexts];
                        next[idx] = e.target.value;
                        setGoalTexts(next);
                      }}
                      placeholder="e.g. Rewrite top 4 CV bullets into product outcome format"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 pt-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
                >
                  Save goals
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAndReturn}
                  data-testid="confirm-goals-back-to-dashboard"
                  className="px-6 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirm &amp; Return to Home</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
              <div className="space-y-3">
                <p className="text-xs text-muted">
                  Starter and weekly goals can be edited anytime now and updated after your 1:1 call with {guideFullName}.
                </p>
                {goals.map((goal) => {
                  const gStatus = resolveGoalStatus(goal);
                  const meta = getStatusMeta(gStatus);
                  const isReviewed = gStatus === 'done_reviewed';
                  const isDoneByUser = gStatus === 'done';
                  const isPartly = gStatus === 'partly';
                  const isEditingThisGoal = editingGoalId === goal.id;

                  return (
                    <div
                      key={goal.id}
                      className="p-4 rounded-xl border border-border flex flex-col gap-3 bg-bg"
                    >
                      {isEditingThisGoal ? (
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                          <input
                            type="text"
                            value={editingGoalText}
                            onChange={(e) => setEditingGoalText(e.target.value)}
                            data-testid={`goals-inline-edit-input-${goal.id}`}
                            aria-label="Edit goal text"
                            className="flex-1 px-3 py-2 rounded-lg border border-primary bg-surface text-sm text-ink focus:outline-none"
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
                              data-testid={`goals-inline-save-btn-${goal.id}`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingGoalId(null)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-muted hover:text-ink text-xs font-medium cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedGoal(goal)}
                          className="flex items-start justify-between gap-3 text-left w-full cursor-pointer group"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="mt-0.5">
                              {isReviewed ? (
                                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                              ) : isDoneByUser ? (
                                <CheckCircle className="w-5 h-5 text-success shrink-0" />
                              ) : isPartly ? (
                                <Clock className="w-5 h-5 text-warning shrink-0" />
                              ) : (
                                <Circle className="w-5 h-5 text-muted shrink-0" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-base font-medium text-ink group-hover:text-primary transition-colors">
                                  {goal.text}
                                </span>
                                {goal.week_number && (
                                  <span className="text-sm text-muted">· Week {goal.week_number}</span>
                                )}
                              </div>
                              <span className="text-sm text-muted block">
                                {meta.shortMeaning}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`px-2.5 py-0.5 rounded-full border text-sm font-medium ${meta.pillClasses}`}>
                              {meta.badge}
                            </span>
                            <ChevronRight className="w-4 h-4 text-muted shrink-0" />
                          </div>
                        </button>
                      )}

                      {!isEditingThisGoal && (
                        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-border">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGoalId(goal.id);
                                setEditingGoalText(goal.text);
                              }}
                              data-testid={`goals-inline-edit-btn-${goal.id}`}
                              className="px-2.5 py-1 rounded-lg border border-border bg-surface text-xs font-medium text-ink hover:border-accent hover:text-accent flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            {podsEnabled && (isDoneByUser || isReviewed) && (
                              <button
                                type="button"
                                onClick={() => handleShareWin(goal.text, goal.id)}
                                className="px-3 py-1 rounded-xl border border-border text-sm font-medium text-primary hover:bg-surface flex items-center gap-1 cursor-pointer"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                <span>{sharedWinId === goal.id ? 'Shared' : 'Share win'}</span>
                              </button>
                            )}
                          </div>

                          {isReviewed ? (
                            <span className="text-sm text-primary font-medium flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4" />
                              <span>Reviewed by {guideFullName}</span>
                            </span>
                          ) : (
                            <div className="inline-flex items-center rounded-xl p-0.5 bg-surface border border-border">
                              <button
                                type="button"
                                onClick={() => updateGoalStatus(goal.id, 'not_yet')}
                                className={`px-2.5 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                  gStatus === 'not_yet'
                                    ? 'bg-bg text-ink border border-border'
                                    : 'text-muted hover:text-ink'
                                }`}
                              >
                                Not yet
                              </button>
                              <button
                                type="button"
                                onClick={() => updateGoalStatus(goal.id, 'partly')}
                                className={`px-2.5 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                  isPartly
                                    ? 'bg-primary-soft text-primary'
                                    : 'text-muted hover:text-ink'
                                }`}
                              >
                                Partially done
                              </button>
                              <button
                                type="button"
                                onClick={() => updateGoalStatus(goal.id, 'done')}
                                className={`px-2.5 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                  isDoneByUser
                                    ? 'bg-primary-soft text-success'
                                    : 'text-muted hover:text-ink'
                                }`}
                              >
                                Done (by you)
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <button
                  type="button"
                  onClick={handleConfirmAndReturn}
                  data-testid="confirm-goals-back-to-dashboard"
                  className="px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center justify-center gap-2 transition-opacity cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirm &amp; Back to Home</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* QUIET SIDEBAR (Right): Compact Gist */}
        <aside
          aria-label="Goals and status guide"
          className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 bg-surface border border-border rounded-xl p-4 space-y-4 text-sm"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-soft text-accent text-xs font-semibold">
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

      <ItemDetailModal
        item={detailItem}
        guideName={guideFullName}
        onClose={() => setSelectedGoal(null)}
        onChangeStatus={(it, nextStatus) => {
          updateGoalStatus(it.id, nextStatus);
          setSelectedGoal((prev) => (prev ? { ...prev, status: nextStatus } : null));
        }}
        onMarkDone={(it) => {
          updateGoalStatus(it.id, 'done');
          setSelectedGoal((prev) => (prev ? { ...prev, status: 'done' } : null));
        }}
        onAskGuide={(title) => askGuideAboutItem(title)}
      />
    </div>
  );
};
