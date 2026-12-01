import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { WhyThisMatchModal } from '../components/WhyThisMatchModal';
import { formatMoveLine } from '../lib/matching';
import { loadPilotCohort, savePilotCohort } from '../lib/pilotConfig';
import {
  Video,
  CheckCircle,
  FileEdit,
  Save,
  ShieldCheck,
  MapPin,
  Check,
  Info,
  Star,
  MessageSquarePlus,
} from 'lucide-react';

export const GuideSpace: React.FC = () => {
  const {
    currentUser,
    currentMoveProfile,
    currentRhythm,
    sessions,
    guidesList,
    rateConversation,
    nextCallAgendaItems,
  } = useApp();

  const currentWeek = Math.min(4, Math.max(1, currentRhythm?.week || 1));
  const guideItem =
    guidesList.find((g) => g.profile.id === currentRhythm?.guide_id) || guidesList[0];
  const { profile: guide, move_profile: moveProf } = guideItem;

  const [agendaNote, setAgendaNote] = useState(
    'Review my progress on this week’s milestones and work through interview preparation.'
  );
  const [savedToast, setSavedToast] = useState(false);
  const [showWhyMatch, setShowWhyMatch] = useState(false);

  const [weeklyScore, setWeeklyScore] = useState<number>(5);
  const [weeklyComment, setWeeklyComment] = useState('');
  const [weeklyRated, setWeeklyRated] = useState(false);

  const guideSession = sessions.find((s) => s.kind === 'guide') || sessions[0];

  const handleSaveAgenda = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleSubmitWeeklyRating = (e: React.FormEvent) => {
    e.preventDefault();
    rateConversation(guideSession?.id || guide.id, weeklyScore, weeklyScore);
    try {
      const cohort = loadPilotCohort();
      const idx = cohort.changers.findIndex((c) => c.id === currentUser?.id);
      if (idx >= 0) {
        cohort.changers[idx].weeklyRatings.push({
          week: currentWeek,
          score: weeklyScore,
          comment: weeklyComment.trim() || undefined,
        });
        savePilotCohort(cohort);
      }
    } catch {
      // ignore
    }
    setWeeklyRated(true);
  };

  const moveLine = formatMoveLine(moveProf.from_role, moveProf.to_role, moveProf.went_back);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            My Career Guide
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Weekly 30-minute 1:1 mentorship across your 4-week pilot (Week {currentWeek} of 4)
          </p>
        </div>

        <button
          type="button"
          data-testid="guide-why-this-match-btn"
          onClick={() => setShowWhyMatch(true)}
          className="self-start sm:self-auto px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
        >
          <Info className="w-4 h-4 text-primary" />
          <span>Why this match</span>
        </button>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3.5">
            <InitialsAvatar firstName={guide.first_name} lastInitial={guide.last_initial} size="xl" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[20px] font-semibold text-ink">
                  {guide.first_name} {guide.last_initial}
                </h2>
                {guide.is_sample && (
                  <span className="text-sm px-2.5 py-0.5 rounded-full bg-primary-soft text-primary font-medium">
                    Demo profile
                  </span>
                )}
                <span className="text-sm px-2.5 py-0.5 rounded-full bg-bg border border-border text-success font-medium flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Approved Career Guide</span>
                </span>
              </div>
              <p className="text-sm text-muted flex items-center gap-1 mt-0.5">
                <MapPin className="w-4 h-4" />
                <span>{guide.city}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowWhyMatch(true)}
            className="text-sm text-primary hover:underline font-medium flex items-center gap-1 cursor-pointer"
          >
            <Info className="w-4 h-4" />
            <span>Why we matched you</span>
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-bg border border-border text-sm space-y-1">
          <span className="text-muted font-medium block">Career move</span>
          <p className="font-semibold text-ink">{moveLine}</p>
        </div>

        <p className="text-sm text-muted leading-relaxed">
          {moveProf.story}
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Next 30-minute weekly call
        </h2>

        <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-sm text-muted">
                {currentRhythm?.guide_slot || 'Wednesdays 6:30 PM'} · Reschedule up to 2 hours before
              </span>
              <h3 className="text-base font-semibold text-ink">
                1:1 call with {guide.first_name} {guide.last_initial}
              </h3>
            </div>

            <a
              href={guideSession?.video_url || 'https://meet.jit.si/plm-guide-call'}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-2 transition-opacity"
            >
              <Video className="w-4 h-4" />
              <span>Join video call</span>
            </a>
          </div>

          {nextCallAgendaItems.length > 0 && (
            <div
              data-testid="next-call-agenda-items"
              className="p-4 rounded-xl bg-bg border border-border space-y-2"
            >
              <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                <MessageSquarePlus className="w-4 h-4" />
                <span>Added to next call&apos;s agenda</span>
              </div>
              <ul className="space-y-1.5 text-sm text-ink">
                {nextCallAgendaItems.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSaveAgenda} className="pt-4 border-t border-border space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-ink flex items-center gap-1.5">
                <FileEdit className="w-4 h-4 text-primary" />
                <span>Your agenda notes for {guide.first_name}</span>
              </label>
              {savedToast && (
                <span className="text-sm text-success flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  Saved
                </span>
              )}
            </div>

            <textarea
              rows={3}
              value={agendaNote}
              onChange={(e) => setAgendaNote(e.target.value)}
              placeholder="What questions or blockers do you want to work through this week?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink text-sm resize-none"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save notes</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="space-y-3" data-testid="weekly-call-rating-section">
        <h2 className="text-base font-semibold text-ink">
          After this week&apos;s call
        </h2>

        <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base font-semibold text-ink">
                How helpful was your Career Guide this week?
              </h3>
              <p className="text-sm text-muted mt-0.5">
                Rate from 1 to 5 after your 30-minute call with {guide.first_name}.
              </p>
            </div>
            {weeklyRated && (
              <span className="px-3 py-1 rounded-full bg-bg border border-border text-success text-sm font-medium flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                <span>Feedback saved ({weeklyScore}/5)</span>
              </span>
            )}
          </div>

          <form onSubmit={handleSubmitWeeklyRating} className="space-y-3 text-sm">
            <div className="flex items-center gap-2 flex-wrap">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  data-testid={`weekly-helpful-score-${num}`}
                  onClick={() => {
                    setWeeklyScore(num);
                    setWeeklyRated(false);
                  }}
                  className={`px-4 py-2 rounded-xl border font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                    weeklyScore === num
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'border-border bg-bg text-ink'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      num <= weeklyScore ? 'fill-primary text-primary' : 'text-muted'
                    }`}
                  />
                  <span>{num}</span>
                </button>
              ))}
            </div>

            <div>
              <label className="font-medium text-muted block mb-1">
                Optional comment
              </label>
              <input
                type="text"
                value={weeklyComment}
                onChange={(e) => setWeeklyComment(e.target.value)}
                placeholder="What was most useful in this week’s call?"
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-ink text-sm font-medium cursor-pointer"
              >
                {weeklyRated ? 'Update rating' : 'Submit weekly rating'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">
          Call attendance history
        </h2>

        <div className="bg-surface border border-border rounded-xl divide-y divide-border">
          <div className="p-4 flex items-center justify-between text-sm">
            <div className="space-y-0.5">
              <p className="font-medium text-ink">
                Week 1: Move discovery &amp; 4-week plan baseline finalised
              </p>
              <p className="text-sm text-muted">
                30 minutes · Confirmed attended by Career Guide
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-bg border border-border text-success font-medium text-sm flex items-center gap-1">
              <CheckCircle className="w-4 h-4" />
              <span>Attended</span>
            </span>
          </div>
        </div>
      </section>

      <WhyThisMatchModal
        isOpen={showWhyMatch}
        onClose={() => setShowWhyMatch(false)}
        mode="guide"
        userProfile={currentUser}
        userMove={currentMoveProfile}
        guideProfile={guide}
        guideMove={moveProf}
      />
    </div>
  );
};
