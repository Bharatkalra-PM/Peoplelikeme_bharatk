import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandMark } from '../components/BrandMark';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { WhyThisMatchModal } from '../components/WhyThisMatchModal';
import { isNewGuide } from '../lib/matching';
import {
  matchesPilotMove,
  loadPilotMoves,
  addToWaitlist,
} from '../lib/pilotConfig';
import { GenderOption, SeedGuide } from '../types';
import {
  ShieldCheck,
  Bell,
  Info,
  SlidersHorizontal,
  Star,
  ArrowLeft,
  ArrowRight,
  X,
  Check,
  CheckCircle2,
} from 'lucide-react';

export const Guides: React.FC = () => {
  const {
    guideCandidates,
    rematchOffered,
    rematchReasonNote,
    currentMoveProfile,
    currentUser,
    updateMatchingParameters,
    sendGuideRequest,
  } = useApp();
  const navigate = useNavigate();
  const [notified, setNotified] = useState(true);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [whyMatchGuide, setWhyMatchGuide] = useState<SeedGuide | null>(null);

  const pilotMoves = loadPilotMoves();
  const fromRole = currentMoveProfile?.from_role || 'Sales';
  const toRole = currentMoveProfile?.to_role || 'Product Manager';
  const pilotCheck = matchesPilotMove(fromRole, toRole, pilotMoves);
  const isNonPilotMove = !pilotCheck.matched;

  useEffect(() => {
    if (isNonPilotMove) {
      addToWaitlist({
        user_id: currentUser?.id || 'changer-guest',
        full_name:
          currentUser?.full_name ||
          `${currentUser?.first_name || 'Career'} ${currentUser?.last_initial || 'Changer'}`,
        email: currentUser?.email || 'changer@example.com',
        city: currentUser?.city || 'Bengaluru',
        from_role: fromRole,
        to_role: toRole,
      });
    }
  }, [isNonPilotMove, currentUser, fromRole, toRole]);

  const [adjFromRole, setAdjFromRole] = useState(currentMoveProfile?.from_role || 'Sales');
  const [adjFromField, setAdjFromField] = useState(currentMoveProfile?.from_field || 'Sales');
  const [adjToRole, setAdjToRole] = useState(currentMoveProfile?.to_role || 'Product Manager');
  const [adjYears, setAdjYears] = useState<number>(currentMoveProfile?.years_experience ?? 5);
  const [adjCity, setAdjCity] = useState(currentUser?.city || 'Bengaluru');
  const [adjPriority, setAdjPriority] = useState(currentMoveProfile?.priority || 'Speed to role');
  const [adjGender, setAdjGender] = useState<GenderOption>(
    currentMoveProfile?.preferred_guide_gender || 'No preference'
  );

  const openAdjustModal = () => {
    setAdjFromRole(currentMoveProfile?.from_role || 'Sales');
    setAdjFromField(currentMoveProfile?.from_field || 'Sales');
    setAdjToRole(currentMoveProfile?.to_role || 'Product Manager');
    setAdjYears(currentMoveProfile?.years_experience ?? 5);
    setAdjCity(currentUser?.city || 'Bengaluru');
    setAdjPriority(currentMoveProfile?.priority || 'Speed to role');
    setAdjGender(currentMoveProfile?.preferred_guide_gender || 'No preference');
    setShowAdjustModal(true);
  };

  const handleApplyAdjustments = (e: React.FormEvent) => {
    e.preventDefault();
    updateMatchingParameters({
      from_role: adjFromRole,
      from_field: adjFromField,
      to_role: adjToRole,
      years_experience: adjYears,
      priority: adjPriority,
      preferred_guide_gender: adjGender,
      city: adjCity,
    });
    setShowAdjustModal(false);
  };

  const { matches, isNoMatch } = guideCandidates;
  const visibleMatches = matches.slice(0, 5);
  const showWaitlistScreen = isNonPilotMove || isNoMatch;

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center justify-between pb-4 border-b border-border flex-wrap gap-3">
          <BrandMark />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="text-sm text-muted hover:text-ink flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>
            <button
              type="button"
              onClick={openAdjustModal}
              className="px-3.5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-primary" />
              <span>Adjust what matters</span>
            </button>
          </div>
        </header>

        {rematchOffered && (
          <div className="p-4 rounded-xl bg-surface border border-border text-ink text-sm flex items-start gap-3">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-ink">Next Best Career Guide Match</p>
              <p className="text-sm text-muted mt-0.5">
                {rematchReasonNote ||
                  "Your previous Career Guide couldn't take this on right now. Here is your next best match."}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-[28px] leading-tight font-semibold text-ink">
              Recommended Career Guides
            </h1>
            {!showWaitlistScreen && (
              <p className="text-base text-muted">
                Closest matches for <strong className="text-ink font-medium">{fromRole} → {toRole}</strong>. Each Career Guide supports at most two career changers at a time.
              </p>
            )}
          </div>
        </div>

        {showWaitlistScreen ? (
          <div
            data-testid="waitlist-non-pilot-card"
            className="bg-surface border border-border rounded-xl p-8 text-center space-y-6"
          >
            <div className="w-12 h-12 rounded-xl bg-primary-soft text-primary mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="max-w-lg mx-auto space-y-2">
              <h2 className="text-[20px] font-semibold text-ink">
                We&apos;re starting with a few common moves. We&apos;ll let you know when we have Career Guides for yours.
              </h2>
              <p className="text-sm text-muted">
                We&apos;ve saved your move (<strong className="text-ink">{fromRole} → {toRole}</strong>) to our waitlist and will notify you as soon as an approved Career Guide for your path joins.
              </p>
            </div>

            <div className="max-w-xl mx-auto p-4 rounded-xl bg-bg border border-border text-sm space-y-2">
              <span className="text-sm font-medium text-muted block">
                Current pilot moves available now
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                {pilotMoves
                  .filter((pm) => pm.active)
                  .map((pm) => (
                    <span
                      key={pm.id}
                      className="px-3 py-1 rounded-xl bg-surface border border-border text-sm text-ink"
                    >
                      {pm.label}
                    </span>
                  ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setNotified(true)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span>{notified ? 'Saved to waitlist' : 'Notify me'}</span>
              </button>

              <button
                type="button"
                onClick={openAdjustModal}
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center justify-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Adjust move or try a pilot path</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visibleMatches.map((candidate, index) => {
              const guide = candidate.profile;
              const moveProf = candidate.move_profile;
              const guideIsNew = isNewGuide(guide);
              const guidedCount = guide.guided_count ?? 1;
              const isPrimaryCard = index === 0;

              return (
                <div
                  key={guide.id}
                  data-testid={`guide-card-${guide.id}`}
                  className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between hover:border-primary/50 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <InitialsAvatar
                          firstName={guide.first_name}
                          lastInitial={guide.last_initial}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <h2 className="text-base font-semibold text-ink whitespace-nowrap truncate">
                            {guide.first_name} {guide.last_initial}
                          </h2>
                          <p className="text-sm text-muted truncate">{guide.city}</p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        {guide.is_sample && (
                          <span
                            data-testid={`demo-profile-badge-${guide.id}`}
                            className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-primary-soft text-primary"
                          >
                            Demo profile
                          </span>
                        )}
                        <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-bg border border-border text-success flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Approved</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted">
                      {guideIsNew ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary font-medium text-sm">
                          New
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 font-medium text-ink">
                          <Star className="w-4 h-4 fill-primary text-primary" />
                          <span>{(guide.rating_avg ?? 4.9).toFixed(1)}</span>
                        </span>
                      )}
                      <span>·</span>
                      <span>
                        Guided {guidedCount} {guidedCount === 1 ? 'person' : 'people'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-sm font-medium text-muted block">
                        Career move
                      </span>
                      <p className="text-sm font-semibold text-ink">
                        {candidate.move_line}
                        {moveProf.years_since_move
                          ? `, switched ${moveProf.years_since_move} ${
                              moveProf.years_since_move === 1 ? 'year' : 'years'
                            } ago`
                          : ''}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-bg border border-border space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted">
                          Why this match
                        </span>
                        <button
                          type="button"
                          data-testid={`guide-why-match-btn-${guide.id}`}
                          onClick={() =>
                            setWhyMatchGuide({
                              profile: guide,
                              move_profile: moveProf,
                              active_switchers_count: 0,
                            })
                          }
                          className="text-sm font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Info className="w-4 h-4" />
                          <span>Shared facts</span>
                        </button>
                      </div>
                      <p className="text-sm text-ink leading-relaxed">
                        {candidate.match_reason}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-sm text-muted">
                      <span className="px-2.5 py-0.5 rounded-lg bg-bg border border-border">
                        {moveProf.years_experience} yrs exp
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-bg border border-border">
                        {moveProf.priority}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-border space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        sendGuideRequest(
                          guide.id,
                          `Hi ${guide.first_name}, I saw your transition path and would love to connect for guidance during my 4-week pilot.`,
                          candidate.match_reason,
                          true
                        );
                        navigate('/request-sent');
                      }}
                      className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                        isPrimaryCard
                          ? 'bg-primary hover:opacity-95 text-white'
                          : 'bg-bg hover:bg-primary-soft border border-primary text-primary'
                      }`}
                    >
                      <span>Connect with {guide.first_name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/guides/${guide.id}`)}
                      className="w-full py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-muted hover:text-ink transition-colors text-center cursor-pointer"
                    >
                      View full story &amp; details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-sm text-center text-muted">
          Contact details are hidden until your Career Guide accepts. You can request one Career Guide at a time.
        </p>
      </div>

      <WhyThisMatchModal
        isOpen={Boolean(whyMatchGuide)}
        onClose={() => setWhyMatchGuide(null)}
        mode="guide"
        userProfile={currentUser}
        userMove={currentMoveProfile}
        guideProfile={whyMatchGuide?.profile}
        guideMove={whyMatchGuide?.move_profile}
      />

      {showAdjustModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="adjust-modal-title"
            className="w-full max-w-lg bg-bg border border-border rounded-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 id="adjust-modal-title" className="text-[20px] font-semibold text-ink">
                Adjust what matters
              </h2>
              <button
                type="button"
                onClick={() => setShowAdjustModal(false)}
                className="p-1.5 rounded-lg border border-border text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyAdjustments} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="adj-from-role" className="font-medium text-muted">
                    Moving from role
                  </label>
                  <input
                    id="adj-from-role"
                    type="text"
                    value={adjFromRole}
                    onChange={(e) => setAdjFromRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adj-to-role" className="font-medium text-muted">
                    Target role
                  </label>
                  <input
                    id="adj-to-role"
                    type="text"
                    value={adjToRole}
                    onChange={(e) => setAdjToRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adj-industry" className="font-medium text-muted">
                    Industry
                  </label>
                  <input
                    id="adj-industry"
                    type="text"
                    value={adjFromField}
                    onChange={(e) => setAdjFromField(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adj-city" className="font-medium text-muted">
                    City
                  </label>
                  <input
                    id="adj-city"
                    type="text"
                    value={adjCity}
                    onChange={(e) => setAdjCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adj-years" className="font-medium text-muted">
                    Years of experience
                  </label>
                  <input
                    id="adj-years"
                    type="number"
                    min={0}
                    max={45}
                    value={adjYears}
                    onChange={(e) => setAdjYears(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="adj-priority" className="font-medium text-muted">
                    What matters most
                  </label>
                  <select
                    id="adj-priority"
                    value={adjPriority}
                    onChange={(e) => setAdjPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                  >
                    <option value="Speed to role">Speed to role</option>
                    <option value="Target salary">Target salary</option>
                    <option value="Domain fit">Domain fit</option>
                    <option value="Work-life balance">Work-life balance</option>
                  </select>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="adj-gender" className="font-medium text-muted">
                    Prefer a Career Guide of a particular gender
                  </label>
                  <select
                    id="adj-gender"
                    value={adjGender}
                    onChange={(e) => setAdjGender(e.target.value as GenderOption)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                  >
                    <option value="No preference">No preference</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Update matches</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
