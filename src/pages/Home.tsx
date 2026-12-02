import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  PlannedVsActualChart,
  computePlanProgress,
} from '../components/PlannedVsActualChart';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { Month2OfferCard } from '../components/Month2OfferCard';
import { Video, ArrowRight, Clock, X, Compass } from 'lucide-react';

export const Home: React.FC = () => {
  const {
    currentUser,
    currentRhythm,
    activeRequest,
    guidesList,
    sprintPlan,
    sessions,
    updateRhythmSchedule,
  } = useApp();

  const navigate = useNavigate();
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleSlot, setRescheduleSlot] = useState(
    currentRhythm?.guide_slot || 'Wednesdays 6:30 PM'
  );

  // Before matching: clean illustrated "Choose your Career Guide" card
  if (!currentRhythm && (!activeRequest || activeRequest.status !== 'pending')) {
    return (
      <div className="max-w-xl mx-auto py-8 space-y-6">
        <div className="pb-4 border-b border-border">
          <h1 className="text-[28px] font-semibold text-ink">Home</h1>
          <p className="text-[16px] text-muted mt-1">Your move profile is ready.</p>
        </div>

        <div
          data-testid="next-step-choose-guide-card"
          className="bg-surface border border-border rounded-[12px] p-6 space-y-5"
        >
          <div className="w-12 h-12 rounded-[12px] bg-primary-soft text-primary flex items-center justify-center">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-[20px] font-semibold text-ink">
              Choose your Career Guide
            </h2>
            <p className="text-[16px] text-muted">
              Meet approved Career Guides who already made the move you are working toward.
            </p>
          </div>

          <Link
            to="/guides"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[12px] bg-primary text-white text-[16px] font-semibold"
          >
            <span>Choose your Career Guide</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  // Waiting on Career Guide reply state
  if (!currentRhythm && activeRequest?.status === 'pending') {
    const requestedGuide =
      guidesList.find((g) => g.profile.id === activeRequest.guide_id) || guidesList[0];
    return (
      <div className="max-w-xl mx-auto py-8 space-y-6">
        <div className="bg-surface border border-border rounded-[12px] p-6 space-y-4">
          <div className="inline-flex items-center gap-2 text-[14px] font-medium text-warning">
            <Clock className="w-5 h-5" />
            <span>Awaiting Career Guide reply</span>
          </div>
          <h1 className="text-[20px] font-semibold text-ink">
            Request sent. {requestedGuide.profile.first_name} will reply within 48 hours.
          </h1>
          <p className="text-[16px] text-muted">
            If they cannot take this on, we will offer your next best match automatically.
          </p>
          <Link
            to="/request-sent"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[12px] bg-primary text-white text-[14px] font-semibold"
          >
            <span>View request status</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // Layer 1: Home (Fits on one phone screen — strictly 4 blocks + 2 quiet links)
  // ==========================================================================
  const currentWeek = Math.min(4, Math.max(1, currentRhythm?.week || 2));
  const matchedGuideEntry =
    guidesList.find((g) => g.profile.id === currentRhythm?.guide_id) || guidesList[0];
  const matchedGuide = matchedGuideEntry.profile;

  const hasFinalisedPlan =
    sprintPlan?.status === 'finalised' || Boolean(sprintPlan?.baseline);
  const { status: paceStatus } = computePlanProgress(sprintPlan, currentWeek);

  const statusBadgeClasses =
    paceStatus === 'On track' || paceStatus === 'Ahead'
      ? 'text-success border-border bg-surface'
      : paceStatus === '1 behind'
      ? 'text-warning border-border bg-surface'
      : 'text-danger border-border bg-surface';

  const statusDotColor =
    paceStatus === 'On track' || paceStatus === 'Ahead'
      ? 'bg-success'
      : paceStatus === '1 behind'
      ? 'bg-warning'
      : 'bg-danger';

  const guideSessions = sessions.filter((s) => s.kind === 'guide');
  const nextSession = guideSessions[0] || sessions[0];
  const startsAtMs = nextSession ? new Date(nextSession.starts_at).getTime() : Date.now();
  const isJoinActive = startsAtMs - Date.now() <= 10 * 60 * 1000;

  const handleSaveReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    updateRhythmSchedule(rescheduleSlot, 'Thursdays 7:00 PM', 'Mondays 6:30 PM');
    setShowRescheduleModal(false);
  };

  return (
    <div
      className="max-w-xl mx-auto space-y-6"
      data-testid="layer1-home-dashboard"
    >
      {/* BLOCK 1: Header ("Week N of 4" + Status Badge) */}
      <header
        data-testid="home-block-header"
        className="flex items-center justify-between gap-4 pb-4 border-b border-border"
      >
        <div className="flex items-center gap-3">
          {/* Minimal 4-segment circular progress ring */}
          <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0 -rotate-90" aria-hidden="true">
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="3.5"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={`${(currentWeek / 4) * 88} 88`}
            />
          </svg>
          <h1 className="text-[28px] font-semibold text-ink">
            Week {currentWeek} of 4
          </h1>
        </div>

        {hasFinalisedPlan && (
          <span
            data-testid="home-pace-status-badge"
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[14px] font-medium ${statusBadgeClasses}`}
          >
            <span className={`w-2 h-2 rounded-full ${statusDotColor}`} />
            <span>{paceStatus}</span>
          </span>
        )}
      </header>

      {/* BLOCK 2: Planned vs Actual Chart (or Day-1 Empty State before first call) */}
      <section data-testid="home-block-chart">
        {hasFinalisedPlan ? (
          <PlannedVsActualChart
            sprintPlan={sprintPlan}
            currentWeek={currentWeek}
            onSelectWeek={(wk) => navigate(`/plan?week=${wk}`)}
          />
        ) : (
          <div
            data-testid="day-one-plan-empty-state"
            className="bg-surface border border-border rounded-[12px] p-6 flex items-center gap-4"
          >
            <div className="w-11 h-11 rounded-[12px] bg-accent-soft text-accent flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <p className="text-[16px] text-muted">
              Your plan appears after your first call with your Career Guide.
            </p>
          </div>
        )}
      </section>

      {/* BLOCK 3: Next Call Card with Guide Portrait */}
      {nextSession && (
        <section
          data-testid="home-block-next-call"
          className="bg-surface border border-border rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <InitialsAvatar
              firstName={matchedGuide.first_name}
              lastInitial={matchedGuide.last_initial}
              size="lg"
            />
            <div className="space-y-0.5 min-w-0">
              <p className="text-[16px] font-semibold text-ink truncate">
                Next call with {matchedGuide.first_name} {matchedGuide.last_initial}
              </p>
              <p className="text-[14px] text-muted flex items-center gap-2 flex-wrap">
                <span>
                  {currentRhythm?.guide_slot ||
                    new Date(nextSession.starts_at).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-accent-soft text-accent text-[12px] font-medium">
                  30 min
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowRescheduleModal(true)}
              className="px-3.5 py-2 rounded-[12px] border border-border bg-bg hover:bg-surface text-[14px] font-medium text-ink cursor-pointer"
            >
              Reschedule
            </button>
            {isJoinActive ? (
              <a
                href={nextSession.video_url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="next-call-join-btn"
                className="px-4 py-2 rounded-[12px] border border-primary text-primary hover:bg-primary-soft text-[14px] font-semibold inline-flex items-center gap-2"
              >
                <Video className="w-5 h-5" />
                <span>Join</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                data-testid="next-call-join-btn"
                title="Join opens 10 minutes before the call"
                className="px-4 py-2 rounded-[12px] border border-border text-muted text-[14px] font-medium inline-flex items-center gap-2 opacity-60"
              >
                <Video className="w-5 h-5" />
                <span>Join (10m prior)</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* BLOCK 4: Single Primary Action ("Update this week's goals") */}
      <section data-testid="home-block-primary-action">
        <Link
          to={`/plan?week=${currentWeek}`}
          data-testid="home-update-goals-btn"
          className="w-full py-3.5 px-6 rounded-[12px] bg-primary text-white text-[16px] font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-95"
        >
          <span>Update this week&apos;s goals</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Week 4 Month 2 Continuation Offer (only when in Week 4) */}
      {currentWeek === 4 && (
        <Month2OfferCard
          userId={currentUser?.id || 'user-bharat-k'}
          userName={
            currentUser?.full_name ||
            `${currentUser?.first_name || 'Bharat'} ${currentUser?.last_initial || 'K.'}`
          }
          userEmail={currentUser?.email || 'bharatk6325@gmail.com'}
          guideName={`${matchedGuide.first_name} ${matchedGuide.last_initial}`}
        />
      )}

      {/* Two Quiet Links Below: My plan and My Career Guide */}
      <nav
        aria-label="Secondary shortcuts"
        data-testid="home-quiet-links"
        className="pt-2 flex items-center justify-center gap-8 text-[14px]"
      >
        <Link
          to="/plan"
          data-testid="entry-my-plan"
          className="text-muted hover:text-primary font-medium transition-colors"
        >
          My plan
        </Link>
        <Link
          to="/guide"
          data-testid="entry-my-career-guide"
          className="text-muted hover:text-primary font-medium transition-colors"
        >
          My Career Guide
        </Link>
      </nav>

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
          <div className="w-full max-w-md bg-bg border border-border rounded-[12px] p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-[20px] font-semibold text-ink">Reschedule weekly call</h3>
              <button
                type="button"
                onClick={() => setShowRescheduleModal(false)}
                className="p-1 text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14px] text-muted">
              Reschedule up to 2 hours before your scheduled 30-minute call.
            </p>
            <form onSubmit={handleSaveReschedule} className="space-y-4 text-[14px]">
              <div className="space-y-1.5">
                <label className="font-medium text-ink block">Preferred weekly slot</label>
                <input
                  type="text"
                  value={rescheduleSlot}
                  onChange={(e) => setRescheduleSlot(e.target.value)}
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
                  Save new time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
