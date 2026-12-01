import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { InitialsAvatar } from '../../components/InitialsAvatar';
import { PlannedVsActualChart } from '../../components/PlannedVsActualChart';
import { loadPilotCohort, savePilotCohort } from '../../lib/pilotConfig';
import {
  Inbox,
  Users,
  Clock,
  Check,
  X,
  Video,
  HeartHandshake,
  Flag,
  CheckCircle2,
} from 'lucide-react';

export const GuideHome: React.FC = () => {
  const {
    currentUser,
    activeRequest,
    acceptGuideRequest,
    declineGuideRequest,
    currentMoveProfile,
    goals,
    sessions,
    reachOutPrompts,
    guideApplications,
    sprintPlan,
    currentRhythm,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'requests' | 'changers'>('changers');
  const [callAttendanceStatus, setCallAttendanceStatus] = useState<'attended' | 'missed' | null>('attended');
  const [finishedFourWeeks, setFinishedFourWeeks] = useState<'yes' | 'no' | null>('yes');
  const [wouldGuideAgain, setWouldGuideAgain] = useState<'yes' | 'no' | null>('yes');
  const [guideSurveySaved, setGuideSurveySaved] = useState(false);

  const myApp = guideApplications.find(
    (a) =>
      currentUser &&
      (a.user_id === currentUser.id || a.email.toLowerCase() === currentUser.email.toLowerCase())
  );

  const isPendingRequest =
    activeRequest &&
    activeRequest.status === 'pending' &&
    activeRequest.guide_id === currentUser?.id;

  const guidePrompts = reachOutPrompts.filter(
    (p) => p.audience === 'guide' && !p.resolved_at
  );

  const getApplicantStatusLabel = (status: string) => {
    if (status === 'approved') return 'Approved';
    if (status === 'needs_more_info') return 'We need a little more';
    return 'Under review';
  };

  const handleConfirmAttendance = (status: 'attended' | 'missed') => {
    setCallAttendanceStatus(status);
    try {
      const cohort = loadPilotCohort();
      if (cohort.changers.length > 0) {
        cohort.changers[0].callsAttendedOf4 =
          status === 'attended'
            ? Math.min(4, Math.max(1, cohort.changers[0].callsAttendedOf4))
            : Math.max(0, cohort.changers[0].callsAttendedOf4 - 1);
        savePilotCohort(cohort);
      }
    } catch {
      // ignore
    }
  };

  const handleSaveEndSurvey = (finished: 'yes' | 'no', again: 'yes' | 'no') => {
    setFinishedFourWeeks(finished);
    setWouldGuideAgain(again);
    setGuideSurveySaved(true);
    try {
      const cohort = loadPilotCohort();
      const gIdx = cohort.guides.findIndex((g) => g.id === (currentUser?.id || 'guide-arjun-k'));
      if (gIdx >= 0) {
        cohort.guides[gIdx].finishedAllFourWeeks = finished === 'yes';
        cohort.guides[gIdx].wouldGuideAgain = again === 'yes';
        savePilotCohort(cohort);
      }
    } catch {
      // ignore
    }
  };

  const currentWeek = Math.min(4, Math.max(1, currentRhythm?.week || 2));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Career Guide Space
          </h1>
          <p className="text-sm text-muted mt-0.5">
            30 minutes a week for four weeks · At most two career changers at a time (1 of 2 active)
          </p>
        </div>

        <div className="flex p-1 bg-surface border border-border rounded-xl text-sm font-medium self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'requests'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Requests {isPendingRequest ? '(1)' : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('changers')}
            className={`px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'changers'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Active Career Changers (1/2)</span>
          </button>
        </div>
      </div>

      {myApp && (
        <div
          data-testid="guide-home-application-status"
          className="p-4 rounded-xl bg-surface border border-border flex items-center justify-between gap-4 text-sm"
        >
          <div>
            <span className="text-sm font-medium text-muted">
              Your Career Guide Application Status
            </span>
            <p className="text-base font-semibold text-ink mt-0.5">
              {getApplicantStatusLabel(myApp.status)}
            </p>
            {myApp.admin_note && (
              <p className="text-sm text-warning mt-1">
                Note: {myApp.admin_note}
              </p>
            )}
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium border border-border bg-bg ${
              myApp.status === 'approved' ? 'text-success' : 'text-warning'
            }`}
          >
            {getApplicantStatusLabel(myApp.status)}
          </span>
        </div>
      )}

      {guidePrompts.map((prompt) => (
        <div
          key={prompt.id}
          className="p-4 rounded-xl bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
        >
          <div className="flex items-start gap-2.5">
            <HeartHandshake className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-ink">
                Reach out to {prompt.subject_name} {prompt.subject_initial}
              </p>
              <p className="text-muted mt-0.5">
                {prompt.reason === 'few_goals_two_weeks'
                  ? 'Missed most weekly goals over the last two weeks.'
                  : 'No goal update in 7 days.'}
              </p>
            </div>
          </div>

          <Link
            to={`/guide-home/reach-out/${prompt.id}`}
            className="px-4 py-2 rounded-xl border border-primary text-primary font-medium text-center self-start sm:self-auto shrink-0"
          >
            Open reach out note
          </Link>
        </div>
      ))}

      {activeTab === 'requests' ? (
        <div className="space-y-4">
          {!isPendingRequest ? (
            <div className="bg-surface border border-border rounded-xl p-10 text-center space-y-2">
              <Inbox className="w-8 h-8 text-muted mx-auto" />
              <h2 className="text-base font-semibold text-ink">
                No pending requests right now
              </h2>
              <p className="text-sm text-muted max-w-sm mx-auto">
                We&apos;ll notify you when a career changer making your move asks you to be their Career Guide. You can guide at most two people at a time.
              </p>
            </div>
          ) : (
            <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <InitialsAvatar firstName="Varun" lastInitial="K." size="md" />
                  <div>
                    <h2 className="text-base font-semibold text-ink">Varun K.</h2>
                    <p className="text-sm text-muted">
                      {currentMoveProfile?.city || 'Bengaluru'} · {currentMoveProfile?.years_experience || 5}y prior experience
                    </p>
                  </div>
                </div>

                <span className="text-sm text-warning font-medium flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>48 hours to respond</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-bg border border-border space-y-1 text-sm">
                <span className="text-muted font-medium block">Career move</span>
                <p className="font-semibold text-ink">
                  {currentMoveProfile?.from_role || 'Sales Lead'} → {currentMoveProfile?.to_role || 'Product Manager'}
                </p>
              </div>

              <div className="space-y-1 text-sm">
                <span className="font-medium text-muted">Note from career changer:</span>
                <p className="text-ink italic bg-bg p-3.5 rounded-xl border border-border">
                  &ldquo;{activeRequest.note}&rdquo;
                </p>
              </div>

              <div className="pt-2 flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => acceptGuideRequest(activeRequest.id)}
                  className="flex-1 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center justify-center gap-1.5 transition-opacity cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Accept career changer</span>
                </button>

                <button
                  type="button"
                  onClick={() => declineGuideRequest(activeRequest.id)}
                  className="px-5 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-muted hover:text-ink flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Decline (No reason needed)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <InitialsAvatar firstName="Bharat" lastInitial="K." size="lg" />
                <div>
                  <h2 className="text-[20px] font-semibold text-ink">Bharat K.</h2>
                  <p className="text-sm text-muted">
                    Week {currentWeek} of 4 · Wednesdays 6:30 PM
                  </p>
                </div>
              </div>

              <Link
                to="/guide-home/switcher/user-bharat-k"
                className="px-4 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-1.5"
              >
                <Flag className="w-4 h-4" />
                <span>Manage 4-Week Plan &amp; Goals</span>
              </Link>
            </div>

            <div className="p-3.5 rounded-xl bg-bg border border-border text-sm flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="text-muted font-medium block">Move</span>
                <p className="font-semibold text-ink">
                  {currentMoveProfile?.from_role || 'Operations & Strategy Lead'} → {currentMoveProfile?.to_role || 'Product Manager'}
                </p>
              </div>
              <span className="text-sm font-medium px-2.5 py-1 rounded-full bg-primary-soft text-primary">
                Plan: {sprintPlan?.status === 'finalised' ? 'Finalised' : 'Draft'}
              </span>
            </div>

            {/* Career Guide sees the same Planned vs Actual chart for their career changer (Section 3) */}
            {sprintPlan && (
              <PlannedVsActualChart
                sprintPlan={sprintPlan}
                currentWeek={currentWeek}
                subjectLabel="Bharat K."
              />
            )}

            <div className="space-y-2 text-sm">
              <span className="font-medium text-muted">This week&apos;s goals:</span>
              <ul className="space-y-1.5">
                {goals.map((g) => (
                  <li key={g.id} className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        g.status === 'done'
                          ? 'bg-success'
                          : g.status === 'partly'
                          ? 'bg-warning'
                          : 'bg-muted'
                      }`}
                    />
                    <span className="text-ink">{g.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
              <div className="space-y-0.5">
                <span className="font-semibold text-ink block">
                  Confirm Week {currentWeek} Call Attendance
                </span>
                <span className="text-muted">
                  Record whether this week&apos;s 30-minute call happened
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  data-testid="guide-confirm-call-attended"
                  onClick={() => handleConfirmAttendance('attended')}
                  className={`px-3.5 py-1.5 rounded-xl border font-medium flex items-center gap-1 cursor-pointer ${
                    callAttendanceStatus === 'attended'
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'border-border bg-bg text-ink'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>Attended</span>
                </button>
                <button
                  type="button"
                  data-testid="guide-confirm-call-missed"
                  onClick={() => handleConfirmAttendance('missed')}
                  className={`px-3.5 py-1.5 rounded-xl border font-medium flex items-center gap-1 cursor-pointer ${
                    callAttendanceStatus === 'missed'
                      ? 'border-danger text-danger bg-bg'
                      : 'border-border bg-bg text-ink'
                  }`}
                >
                  <X className="w-4 h-4" />
                  <span>Missed</span>
                </button>
                <a
                  href={sessions[0]?.video_url || 'https://meet.jit.si/plm-guide-call'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-1.5 rounded-xl border border-border bg-bg hover:bg-surface font-medium text-ink flex items-center gap-1.5"
                >
                  <Video className="w-4 h-4 text-primary" />
                  <span>Join 30-min call</span>
                </a>
              </div>
            </div>
          </div>

          <div
            data-testid="guide-week4-completion-questions"
            className="bg-surface border border-border rounded-xl p-6 space-y-4 text-sm"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-sm font-medium text-primary block">
                  End of Week 4 · Career Guide Check-in
                </span>
                <h3 className="text-base font-semibold text-ink mt-0.5">
                  4-Week Pilot Completion Questions
                </h3>
              </div>
              {guideSurveySaved && (
                <span className="text-success font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Recorded for Pilot Dashboard</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-xl bg-bg border border-border space-y-2">
                <p className="font-semibold text-ink">1. Did you finish all four weeks?</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveEndSurvey('yes', wouldGuideAgain || 'yes')}
                    className={`px-4 py-1.5 rounded-xl border font-medium cursor-pointer ${
                      finishedFourWeeks === 'yes'
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'border-border bg-surface text-ink'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveEndSurvey('no', wouldGuideAgain || 'no')}
                    className={`px-4 py-1.5 rounded-xl border font-medium cursor-pointer ${
                      finishedFourWeeks === 'no'
                        ? 'border-danger text-danger bg-surface'
                        : 'border-border bg-surface text-ink'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-bg border border-border space-y-2">
                <p className="font-semibold text-ink">2. Would you guide again?</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveEndSurvey(finishedFourWeeks || 'yes', 'yes')}
                    className={`px-4 py-1.5 rounded-xl border font-medium cursor-pointer ${
                      wouldGuideAgain === 'yes'
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'border-border bg-surface text-ink'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveEndSurvey(finishedFourWeeks || 'yes', 'no')}
                    className={`px-4 py-1.5 rounded-xl border font-medium cursor-pointer ${
                      wouldGuideAgain === 'no'
                        ? 'border-danger text-danger bg-surface'
                        : 'border-border bg-surface text-ink'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
