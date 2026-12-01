import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { OnboardingProgressBar } from '../../components/OnboardingProgressBar';
import { requestDraftMoveProfile } from '../../lib/gemini';
import { formatMoveLine } from '../../lib/matching';
import { isPodsEnabled } from '../../lib/pilotConfig';
import { GenderOption, MoveProfile } from '../../types';
import { ArrowLeft, ArrowRight, Sparkles, Loader2, Check, Info } from 'lucide-react';

export const Confirm: React.FC = () => {
  const {
    currentUser,
    storyAnswers,
    backgroundInfo,
    detailChips,
    confirmMoveProfile,
    draftedProfile,
    setDraftedProfile,
  } = useApp();
  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();

  const [loading, setLoading] = useState(!draftedProfile);
  const [usedFallback, setUsedFallback] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [profile, setProfile] = useState<MoveProfile>(() => {
    return (
      draftedProfile || {
        user_id: currentUser?.id || 'changer-varun',
        from_role:
          detailChips.from_role ||
          storyAnswers?.coming_from?.answer ||
          'B2B Sales Lead',
        from_field: detailChips.from_field || 'Sales',
        from_company_type: 'Growth-stage org',
        to_role:
          detailChips.to_role ||
          storyAnswers?.going_to?.answer ||
          'Product Manager',
        years_experience: detailChips.years_experience ?? 5,
        months_since_leaving: null,
        dependants: detailChips.dependants || 'None',
        priority: detailChips.priority || 'Speed to role',
        availability: detailChips.availability || [
          'Weekday evenings (6:00 PM – 8:00 PM)',
        ],
        constraints: detailChips.constraints || [],
        went_back: false,
        years_since_move: null,
        story:
          storyAnswers?.pushing_change?.answer ||
          'Making a focused career change with clear weekly goals.',
        confirmed_at: null,
        preferred_guide_gender:
          detailChips.preferred_guide_gender || 'No preference',
      }
    );
  });

  useEffect(() => {
    let isMounted = true;
    if (!draftedProfile) {
      setLoading(true);
      requestDraftMoveProfile({
        storyAnswers: {
          coming_from: storyAnswers?.coming_from?.answer,
          going_to: storyAnswers?.going_to?.answer,
          pushing_change: storyAnswers?.pushing_change?.answer,
          tried_so_far: storyAnswers?.tried_so_far?.answer,
          holding_back: storyAnswers?.holding_back?.answer,
          story: storyAnswers?.story?.answer,
        },
        cvText: backgroundInfo.cvText,
        linkedInText: backgroundInfo.linkedInText,
        detailChips,
      })
        .then(({ draft, usedFallback: fb }) => {
          if (!isMounted) return;
          setUsedFallback(fb);
          const merged: MoveProfile = {
            user_id: currentUser?.id || 'changer-varun',
            from_role:
              detailChips.from_role || draft.from_role || 'B2B Sales Lead',
            from_field: detailChips.from_field || draft.from_field || 'Sales',
            from_company_type: draft.from_company_type || 'Growth-stage org',
            to_role:
              detailChips.to_role || draft.to_role || 'Product Manager',
            years_experience:
              detailChips.years_experience ?? draft.years_experience ?? 5,
            months_since_leaving: draft.months_since_leaving ?? null,
            dependants: draft.dependants || detailChips.dependants || 'None',
            priority: draft.priority || detailChips.priority || 'Speed to role',
            availability: draft.availability?.length
              ? draft.availability
              : detailChips.availability,
            constraints: draft.constraints?.length
              ? draft.constraints
              : detailChips.constraints,
            went_back: false,
            years_since_move: null,
            story:
              draft.story ||
              storyAnswers?.pushing_change?.answer ||
              'Making a focused career change based on prior experience.',
            confirmed_at: null,
            preferred_guide_gender:
              detailChips.preferred_guide_gender || 'No preference',
          };
          setProfile(merged);
          setDraftedProfile(merged);
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    }
    return () => {
      isMounted = false;
    };
  }, []);

  const handleConfirm = () => {
    if (isSaving) return;
    setIsSaving(true);
    confirmMoveProfile(profile);
    navigate('/matching');
  };

  const moveLine = formatMoveLine(
    profile.from_role,
    profile.to_role,
    false,
    profile.from_field
  );

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <OnboardingProgressBar step={4} label="Confirm your move" />

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Drafted profile</span>
          </div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Confirm your move
          </h1>
          <p className="text-base text-muted">
            Review and edit every field below. This profile is used to match you with approved Career Guides{podsEnabled ? ' and your peer pod' : ''}.
          </p>
        </div>

        {usedFallback && (
          <div className="p-3.5 rounded-xl bg-surface border border-border text-sm text-ink flex items-center gap-2">
            <Info className="w-4 h-4 text-primary shrink-0" />
            <span>
              We prefilled what we know from your answers. Please review and complete any fields below.
            </span>
          </div>
        )}

        {loading ? (
          <div className="bg-surface border border-border rounded-xl p-12 text-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
            <p className="text-base font-medium text-ink">
              Drafting your move profile with Gemini...
            </p>
            <p className="text-sm text-muted">
              Extracting facts strictly from your answers without inventing employers or numbers.
            </p>
          </div>
        ) : (
          <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
            <div className="p-4 rounded-xl bg-bg border border-border flex items-center justify-between gap-3">
              <div>
                <span className="text-sm font-medium text-muted block">
                  Your move line
                </span>
                <p className="text-base font-semibold text-ink mt-0.5">
                  {moveLine}
                </p>
              </div>
              <span className="text-sm px-2.5 py-1 rounded-full bg-primary-soft text-primary font-medium flex items-center gap-1 shrink-0">
                <Check className="w-4 h-4" />
                Editable
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Current / moving from role
                </label>
                <input
                  type="text"
                  value={profile.from_role}
                  onChange={(e) => setProfile({ ...profile, from_role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Target / moving to role
                </label>
                <input
                  type="text"
                  value={profile.to_role}
                  onChange={(e) => setProfile({ ...profile, to_role: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Starting industry / field
                </label>
                <input
                  type="text"
                  value={profile.from_field}
                  onChange={(e) => setProfile({ ...profile, from_field: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Company environment
                </label>
                <input
                  type="text"
                  value={profile.from_company_type}
                  onChange={(e) =>
                    setProfile({ ...profile, from_company_type: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Years of experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={45}
                  value={profile.years_experience}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      years_experience: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-muted">
                  What matters most
                </label>
                <input
                  type="text"
                  value={profile.priority}
                  onChange={(e) => setProfile({ ...profile, priority: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Who depends on you
                </label>
                <input
                  type="text"
                  value={profile.dependants}
                  onChange={(e) => setProfile({ ...profile, dependants: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Preferred Career Guide gender
                </label>
                <select
                  value={profile.preferred_guide_gender || 'No preference'}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      preferred_guide_gender: e.target.value as GenderOption,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                >
                  <option value="No preference">No preference</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="font-medium text-muted">
                  Summary story
                </label>
                <textarea
                  rows={2}
                  value={profile.story || ''}
                  onChange={(e) => setProfile({ ...profile, story: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink resize-none"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => navigate('/onboarding/details')}
            className="px-4 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            disabled={loading || isSaving}
            onClick={handleConfirm}
            className="px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-base font-medium flex items-center gap-2 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            <span>{isSaving ? 'Saving...' : 'Confirm your move'}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
