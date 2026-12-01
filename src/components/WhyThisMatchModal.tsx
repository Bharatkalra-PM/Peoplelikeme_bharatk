import React from 'react';
import { X, Users, CheckCircle2, Sparkles } from 'lucide-react';
import { MoveProfile, Profile } from '../types';
import { InitialsAvatar } from './InitialsAvatar';
import { isPodsEnabled } from '../lib/pilotConfig';

interface WhyThisMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'guide' | 'pod' | 'both';
  userProfile?: Profile | null;
  userMove?: MoveProfile | null;
  guideProfile?: Profile | null;
  guideMove?: MoveProfile | null;
  podName?: string;
  podMembersCount?: number;
}

export const WhyThisMatchModal: React.FC<WhyThisMatchModalProps> = ({
  isOpen,
  onClose,
  mode,
  userProfile,
  userMove,
  guideProfile,
  guideMove,
  podName = 'Career Pod',
  podMembersCount = 5,
}) => {
  if (!isOpen) return null;

  const podsEnabled = isPodsEnabled();
  const fromField = userMove?.from_field || guideMove?.from_field || 'Operations';
  const fromRole = userMove?.from_role || guideMove?.from_role || 'Operations Lead';
  const toRole = userMove?.to_role || guideMove?.to_role || 'Product Manager';
  const userYears = userMove?.years_experience ?? 5;
  const guideYears = guideMove?.years_experience ?? 6;
  const city = guideProfile?.city || userProfile?.city || 'Bengaluru';
  const priority = guideMove?.priority || userMove?.priority || 'Speed to role';
  const slot =
    guideMove?.availability?.[0] ||
    userMove?.availability?.[0] ||
    'Weekday evenings (6:00 PM – 8:00 PM)';

  const guideBullets = [
    `Same starting field: both of you built your foundation in ${fromField} (${guideMove?.from_role || fromRole}).`,
    `Same target move: ${guideProfile?.first_name || 'Your Career Guide'} successfully made the move into ${guideMove?.to_role || toRole} ${guideMove?.years_since_move ? `${guideMove.years_since_move} years ago` : 'recently'}.`,
    `Comparable experience stage: you have ${userYears} years of experience; ${guideProfile?.first_name || 'they'} transitioned with ${guideYears} years of experience and prioritized "${priority}".`,
    `Shared location & schedule: based in ${city} with overlapping availability on ${slot}.`,
  ];

  const podSummary = `All ${podMembersCount} of you are moving from ${fromField.toLowerCase()} or related roles into ${toRole}, with ${Math.max(
    2,
    userYears - 1
  )} to ${userYears + 3} years of experience, mostly in ${city} or remote, and free on ${slot.toLowerCase()}.`;

  const showPodSection = podsEnabled && (mode === 'pod' || mode === 'both');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="why-this-match-title"
    >
      <div
        data-testid="why-this-match-sheet"
        className="w-full max-w-lg bg-bg border border-border rounded-xl p-6 space-y-5 shadow-sm"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
              <Sparkles className="w-4 h-4" />
              <span>Shared facts only · No scores</span>
            </div>
            <h2
              id="why-this-match-title"
              className="text-[20px] font-semibold text-ink mt-0.5"
            >
              Why this match
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Why this match panel"
            className="p-1.5 rounded-lg border border-border text-muted hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {(mode === 'guide' || mode === 'both' || !podsEnabled) && (
          <div className="space-y-3" data-testid="why-match-guide-section">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
              <InitialsAvatar
                firstName={guideProfile?.first_name || 'Arjun'}
                lastInitial={guideProfile?.last_initial || 'K.'}
                size="md"
              />
              <span>
                Why {guideProfile?.first_name || 'Arjun'} {guideProfile?.last_initial || 'K.'} fits your move
              </span>
            </div>
            <ul className="space-y-2.5 text-sm text-ink">
              {guideBullets.map((bullet, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-surface border border-border"
                >
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showPodSection && (
          <div className="space-y-2.5" data-testid="why-match-pod-section">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Users className="w-4 h-4 text-primary" />
              <span>Why {podName} is your Pod</span>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-border text-sm text-ink leading-relaxed">
              {podSummary}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
