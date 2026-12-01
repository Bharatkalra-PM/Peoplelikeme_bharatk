import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isPodsEnabled } from '../lib/pilotConfig';
import { ItemDetailModal, Layer3DetailItem } from '../components/ItemDetailModal';
import { Goal } from '../types';
import {
  CheckCircle,
  Circle,
  Share2,
  Sparkles,
  Check,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

export const Goals: React.FC = () => {
  const {
    goals,
    suggestedGoals,
    acceptSuggestedGoal,
    dismissSuggestedGoal,
    updateGoalStatus,
    saveWeeklyGoals,
    addPodPost,
    currentRhythm,
    guidesList,
    askGuideAboutItem,
  } = useApp();

  const matchedGuide =
    guidesList.find((g) => g.profile.id === currentRhythm?.guide_id)?.profile ||
    guidesList[0].profile;
  const guideFullName = `${matchedGuide.first_name} ${matchedGuide.last_initial}`;

  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();
  const currentWeek = Math.min(4, Math.max(1, currentRhythm?.week || 1));

  const [isEditing, setIsEditing] = useState(goals.length === 0);
  const [goalTexts, setGoalTexts] = useState<string[]>(() => {
    if (goals.length > 0) return goals.map((g) => g.text);
    return [
      'Confirm the first Career Guide conversation',
      'Set this week’s goals',
      'Draft 3 transferable impact stories from current role',
    ];
  });
  const [sharedWinId, setSharedWinId] = useState<string | null>(null);
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);
  const [editingSuggestionText, setEditingSuggestionText] = useState('');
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

  const detailItem: Layer3DetailItem | null = selectedGoal
    ? {
        id: selectedGoal.id,
        kind: 'goal',
        title: selectedGoal.text,
        description: selectedGoal.description || 'Weekly focus goal agreed for your 4-week pilot.',
        targetWeek: selectedGoal.week_number || currentWeek,
        isDone: selectedGoal.status === 'done',
        statusLabel:
          selectedGoal.status === 'done'
            ? 'Done'
            : selectedGoal.status === 'partly'
            ? 'Partly done'
            : 'Not yet',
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
          <p className="text-sm text-muted mt-0.5">
            Tap a goal for notes and history, or update its status below.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isEditing && goals.length > 0) {
              setGoalTexts(goals.map((g) => g.text));
            }
            setIsEditing(!isEditing);
          }}
          className="self-start sm:self-auto px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
        >
          {isEditing ? 'Cancel edit' : 'Edit goal text'}
        </button>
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

      {suggestedGoals.length > 0 && (
        <div
          data-testid="goals-page-suggestions"
          className="bg-surface border border-border rounded-xl p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="w-4 h-4" />
            <span>Suggested by your Career Guide</span>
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
            Set your 2 to 3 goals for this week
          </h2>
          <p className="text-sm text-muted">
            Visible to your Career Guide for weekly accountability.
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
                  placeholder={
                    idx === 0
                      ? 'e.g. Confirm the first Career Guide conversation'
                      : idx === 1
                      ? 'e.g. Set this week’s goals'
                      : 'e.g. Draft 3 transferable impact stories'
                  }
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
            {goals.map((goal) => {
              const isDone = goal.status === 'done';
              const isPartly = goal.status === 'partly';

              return (
                <div
                  key={goal.id}
                  className="p-4 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-bg"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedGoal(goal)}
                    className="flex items-center gap-3 text-left flex-1 cursor-pointer group"
                  >
                    {isDone ? (
                      <CheckCircle className="w-5 h-5 text-success shrink-0" />
                    ) : isPartly ? (
                      <span className="w-5 h-5 rounded-full border-2 border-warning flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-warning" />
                      </span>
                    ) : (
                      <Circle className="w-5 h-5 text-muted shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="text-base font-medium text-ink group-hover:text-primary transition-colors block">
                        {goal.text}
                      </span>
                      {goal.guide_note && (
                        <span className="text-sm text-muted truncate block">
                          Guide note: {goal.guide_note}
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted shrink-0" />
                  </button>

                  <div className="flex items-center flex-wrap gap-2">
                    {podsEnabled && isDone && (
                      <button
                        type="button"
                        onClick={() => handleShareWin(goal.text, goal.id)}
                        className="px-3 py-1 rounded-xl border border-border text-sm font-medium text-primary hover:bg-surface flex items-center gap-1 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{sharedWinId === goal.id ? 'Shared' : 'Share win'}</span>
                      </button>
                    )}

                    <div className="inline-flex items-center rounded-xl p-0.5 bg-surface border border-border">
                      <button
                        type="button"
                        onClick={() => updateGoalStatus(goal.id, 'not_yet')}
                        className={`px-2.5 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          goal.status === 'not_yet'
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
                        Partly
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGoalStatus(goal.id, 'done')}
                        className={`px-2.5 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          isDone
                            ? 'bg-primary-soft text-success'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Ready to save your updates? Return to your Planned vs Actual home screen.
            </p>
            <button
              type="button"
              onClick={handleConfirmAndReturn}
              data-testid="confirm-goals-back-to-dashboard"
              className="px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center justify-center gap-2 transition-opacity cursor-pointer shrink-0"
            >
              <Check className="w-4 h-4" />
              <span>Confirm &amp; Back to Home</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <ItemDetailModal
        item={detailItem}
        guideName={guideFullName}
        onClose={() => setSelectedGoal(null)}
        onMarkDone={(it) => {
          updateGoalStatus(it.id, 'done');
          setSelectedGoal((prev) => (prev ? { ...prev, status: 'done' } : null));
        }}
        onAskGuide={(title) => askGuideAboutItem(title)}
      />
    </div>
  );
};
