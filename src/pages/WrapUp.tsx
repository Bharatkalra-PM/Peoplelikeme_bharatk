import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Month2OfferCard } from '../components/Month2OfferCard';
import { isPodsEnabled } from '../lib/pilotConfig';
import { Sparkles, RefreshCw, Compass, CheckCircle2 } from 'lucide-react';

export const WrapUp: React.FC = () => {
  const { currentUser, currentRhythm, guidesList, markLanded, continueWithPod, startFreshMatch } =
    useApp();
  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();

  const [shareWin, setShareWin] = useState(true);
  const [selectedOption, setSelectedOption] = useState<'landed' | 'continue' | 'fresh' | null>(null);
  const [completedToast, setCompletedToast] = useState(false);

  const matchedGuide =
    guidesList.find((g) => g.profile.id === currentRhythm?.guide_id)?.profile ||
    guidesList[0].profile;

  const handleLandedSubmit = () => {
    markLanded(podsEnabled ? shareWin : false);
    setSelectedOption('landed');
    setCompletedToast(true);
  };

  const handleContinue = () => {
    continueWithPod();
    setSelectedOption('continue');
    setCompletedToast(true);
  };

  const handleFresh = () => {
    startFreshMatch();
    navigate('/matching');
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border">
        <h1 className="text-[28px] leading-tight font-semibold text-ink">
          Week 4 Pilot Wrap-up &amp; Month 2
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Rate your 4-week pilot experience and decide whether to continue with your Career Guide for Month 2.
        </p>
      </div>

      <Month2OfferCard
        userId={currentUser?.id || 'user-bharat-k'}
        userName={
          currentUser?.full_name ||
          `${currentUser?.first_name || 'Bharat'} ${currentUser?.last_initial || 'K.'}`
        }
        userEmail={currentUser?.email || 'bharatk6325@gmail.com'}
        guideName={`${matchedGuide.first_name} ${matchedGuide.last_initial}`}
      />

      {completedToast ? (
        <div className="bg-surface border border-border rounded-xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-primary-soft text-primary mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-ink">
              {selectedOption === 'landed' ? 'Congratulations on landing' : 'Rhythm updated'}
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              {selectedOption === 'landed'
                ? 'Your 4-week pilot has been marked as landed. You can help future career changers by becoming a Career Guide when you are settled.'
                : 'Your 1:1 Career Guide connection remains active.'}
            </p>
          </div>

          <div className="pt-4 flex justify-center gap-3">
            {selectedOption === 'landed' && (
              <Link
                to="/become-a-guide"
                className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-medium"
              >
                Become a Career Guide
              </Link>
            )}
            <Link
              to="/home"
              className="px-6 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink"
            >
              Back to Home
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-ink">I&apos;ve landed a role</h2>
              <p className="text-sm text-muted leading-relaxed">
                Complete this 4-week pilot cycle and pay it forward as a Career Guide later.
              </p>

              {podsEnabled && (
                <label className="flex items-center gap-2 pt-2 text-sm text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareWin}
                    onChange={(e) => setShareWin(e.target.checked)}
                    className="rounded border-border text-primary"
                  />
                  <span>Post celebratory win to pod</span>
                </label>
              )}
            </div>

            <button
              type="button"
              onClick={handleLandedSubmit}
              className="w-full py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
            >
              Mark role landed
            </button>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-ink">Continue with this Career Guide</h2>
              <p className="text-sm text-muted leading-relaxed">
                Maintain your weekly 30-minute conversations and accountability rhythm with {matchedGuide.first_name}.
              </p>
            </div>

            <button
              type="button"
              onClick={handleContinue}
              className="w-full py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
            >
              Continue rhythm
            </button>
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-ink">Start a fresh match</h2>
              <p className="text-sm text-muted leading-relaxed">
                Connect with a different Career Guide for the next stage of your career change.
              </p>
            </div>

            <button
              type="button"
              onClick={handleFresh}
              className="w-full py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
            >
              Find new match
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
