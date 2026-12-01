import React, { useState, useEffect } from 'react';
import {
  getOrAssignMonth2Offer,
  recordMonth2PrimaryChoice,
  recordMonth2Fallback199,
  Month2OfferRecord,
  loadPilotCohort,
  savePilotCohort,
} from '../lib/pilotConfig';
import { Sparkles, CheckCircle2, Star } from 'lucide-react';

interface Month2OfferCardProps {
  userId: string;
  userName: string;
  userEmail: string;
  guideName: string;
}

export const Month2OfferCard: React.FC<Month2OfferCardProps> = ({
  userId,
  userName,
  userEmail,
  guideName,
}) => {
  const [offer, setOffer] = useState<Month2OfferRecord>(() =>
    getOrAssignMonth2Offer(userId, userName, userEmail)
  );
  const [worthItText, setWorthItText] = useState(offer.worth_it_feedback || '');
  const [fallbackSubmitted, setFallbackSubmitted] = useState(
    Boolean(offer.fallback_199_response)
  );
  const [overallRating, setOverallRating] = useState<number | null>(() => {
    const saved = localStorage.getItem(`plm_overall_guide_rating_${userId}`);
    return saved ? parseInt(saved, 10) : null;
  });

  useEffect(() => {
    setOffer(getOrAssignMonth2Offer(userId, userName, userEmail));
  }, [userId, userName, userEmail]);

  const handlePrimaryChoice = (choice: 'yes' | 'not_now') => {
    const updated = recordMonth2PrimaryChoice(userId, userName, userEmail, choice);
    setOffer(updated);
  };

  const handleFallback199 = (choice: 'yes' | 'no') => {
    const updated = recordMonth2Fallback199(userId, choice, worthItText);
    if (updated) {
      setOffer(updated);
      setFallbackSubmitted(true);
    }
  };

  const handleSaveWorthIt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer.fallback_199_response) return;
    const updated = recordMonth2Fallback199(
      userId,
      offer.fallback_199_response,
      worthItText
    );
    if (updated) {
      setOffer(updated);
      setFallbackSubmitted(true);
    }
  };

  const handleRateOverall = (score: number) => {
    setOverallRating(score);
    try {
      localStorage.setItem(`plm_overall_guide_rating_${userId}`, String(score));
      const cohort = loadPilotCohort();
      const idx = cohort.changers.findIndex((c) => c.id === userId);
      if (idx >= 0) {
        cohort.changers[idx].overallGuideRating = score;
        savePilotCohort(cohort);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <div
        data-testid="week4-overall-rating-card"
        className="bg-surface border border-border rounded-xl p-5 space-y-3"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="text-sm font-medium text-primary block">
              End of 4-week pilot
            </span>
            <h3 className="text-base font-semibold text-ink">
              Overall, how would you rate your Career Guide ({guideName})?
            </h3>
          </div>
          {overallRating && (
            <span className="text-sm font-medium text-success flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Rated {overallRating} of 5</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1 flex-wrap">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              data-testid={`overall-rating-btn-${num}`}
              onClick={() => handleRateOverall(num)}
              className={`px-4 py-2 rounded-xl border text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                overallRating === num
                  ? 'bg-primary-soft border-primary text-primary'
                  : 'border-border bg-bg text-ink hover:border-primary/50'
              }`}
            >
              <Star
                className={`w-4 h-4 ${
                  overallRating && num <= overallRating
                    ? 'fill-primary text-primary'
                    : 'text-muted'
                }`}
              />
              <span>{num}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        data-testid="month2-offer-card"
        className="bg-surface border border-border rounded-xl p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-soft text-primary text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              <span>Week 4 · Month 2 Continuation</span>
            </div>
            <h2 className="text-[20px] font-semibold text-ink">
              Keep going with your Career Guide for month 2
            </h2>
            <p className="text-sm text-muted">
              Your 4-week pilot was free. Continue your weekly 30-minute 1:1 calls and accountability plan with {guideName} for Month 2 at{' '}
              <strong
                data-testid="month2-assigned-price"
                className="text-ink font-semibold"
              >
                ₹{offer.assigned_price_inr}
              </strong>
              .
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-bg border border-border text-right">
            <span className="text-sm text-muted block">Month 2 (4 weeks)</span>
            <span className="text-[20px] font-semibold text-ink">
              ₹{offer.assigned_price_inr}
            </span>
          </div>
        </div>

        {!offer.primary_response && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-testid="month2-yes-continue-btn"
              onClick={() => handlePrimaryChoice('yes')}
              className="px-6 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium transition-opacity cursor-pointer"
            >
              Yes, continue
            </button>
            <button
              type="button"
              data-testid="month2-not-now-btn"
              onClick={() => handlePrimaryChoice('not_now')}
              className="px-5 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
            >
              Not now
            </button>
          </div>
        )}

        {(offer.primary_response === 'yes' ||
          offer.fallback_199_response === 'yes') && (
          <div
            data-testid="month2-payment-details-confirmation"
            className="p-4 rounded-xl bg-bg border border-border flex items-center justify-between gap-3 text-sm text-success font-medium"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>We&apos;ll send you payment details.</span>
            </div>
            {offer.paid && (
              <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary text-sm font-medium">
                Paid
              </span>
            )}
          </div>
        )}

        {offer.primary_response === 'not_now' && (
          <div
            data-testid="month2-fallback-199-section"
            className="p-4 rounded-xl bg-bg border border-border space-y-3"
          >
            <div className="space-y-2">
              <p className="text-sm font-semibold text-ink">
                Would you continue at ₹199?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="month2-199-yes-btn"
                  onClick={() => handleFallback199('yes')}
                  className={`px-4 py-1.5 rounded-xl border text-sm font-medium cursor-pointer ${
                    offer.fallback_199_response === 'yes'
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'border-border bg-surface text-ink'
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  data-testid="month2-199-no-btn"
                  onClick={() => handleFallback199('no')}
                  className={`px-4 py-1.5 rounded-xl border text-sm font-medium cursor-pointer ${
                    offer.fallback_199_response === 'no'
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'border-border bg-surface text-ink'
                  }`}
                >
                  No
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveWorthIt} className="space-y-2 pt-2 border-t border-border">
              <label
                htmlFor="worth-it-input"
                className="text-sm font-medium text-ink block"
              >
                What would make it worth it? (optional)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="worth-it-input"
                  type="text"
                  value={worthItText}
                  onChange={(e) => setWorthItText(e.target.value)}
                  placeholder="e.g. More mock interviews, resume referrals, bi-weekly check-ins..."
                  className="flex-1 px-3 py-2 rounded-xl border border-border bg-surface text-sm text-ink"
                />
                <button
                  type="submit"
                  onClick={() => {
                    if (!offer.fallback_199_response) {
                      handleFallback199('no');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer shrink-0"
                >
                  {fallbackSubmitted ? 'Saved' : 'Save feedback'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
