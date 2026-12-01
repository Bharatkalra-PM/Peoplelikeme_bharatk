import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandMark } from '../components/BrandMark';
import { isPodsEnabled } from '../lib/pilotConfig';
import { ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react';

export const RequestSent: React.FC = () => {
  const {
    activeRequest,
    guidesList,
    acceptGuideRequest,
    simulate48HourExpiry,
  } = useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const podsEnabled = isPodsEnabled();

  const reqGuideId = activeRequest?.guide_id || 'guide-arjun-k';
  const cleanGuideId = reqGuideId.replace(/^sample-/, '');
  const targetGuide =
    guidesList.find(
      (g) => g.profile.id === reqGuideId || g.profile.id === cleanGuideId
    ) || guidesList[0];

  const handleContinue = () => {
    if (busy) return;
    setBusy(true);
    if (activeRequest) {
      acceptGuideRequest(activeRequest.id);
    } else {
      acceptGuideRequest('req-sim');
    }
    navigate(podsEnabled ? '/pod/intro' : '/rhythm');
  };

  const handleSimulateTimeout = () => {
    if (busy) return;
    setBusy(true);
    simulate48HourExpiry();
    navigate('/guides');
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
      <header className="max-w-xl mx-auto w-full pt-4 flex items-center justify-between">
        <BrandMark />
        <div className="flex items-center gap-4">
          <Link to="/guides" className="text-sm text-muted hover:text-ink">
            Back to Career Guides
          </Link>
          <Link to="/home" className="text-sm text-muted hover:text-ink">
            Home
          </Link>
        </div>
      </header>

      <main className="max-w-xl mx-auto w-full py-8 space-y-6">
        <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-primary-soft text-primary mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-bg border border-border text-success text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>Accepted by Career Guide</span>
            </div>
            <h1 className="text-[28px] leading-tight font-semibold text-ink">
              {targetGuide.profile.first_name} accepted your request
            </h1>
            <p className="text-base text-muted">
              {podsEnabled
                ? 'Your 1:1 mentorship connection is confirmed. Next, set up your weekly call schedule.'
                : 'Your 1:1 Career Guide connection is confirmed for your 4-week pilot. Next, confirm your weekly 30-minute call time.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-bg border border-border text-left space-y-2 text-sm">
            <div className="flex items-center justify-between font-medium">
              <span className="text-muted">4-Week Pilot Status</span>
              <span className="text-success">Active connection</span>
            </div>
            <p className="text-muted">
              Weekly 30-minute 1:1 call with <strong className="text-ink">{targetGuide.profile.first_name}</strong> plus weekly goals and Planned vs Actual milestones.
            </p>
          </div>

          <div className="pt-4 border-t border-border space-y-3">
            <button
              type="button"
              onClick={handleContinue}
              className="w-full py-3 rounded-xl bg-primary hover:opacity-95 text-white text-base font-medium flex items-center justify-center gap-2 transition-opacity cursor-pointer"
            >
              <span>
                {podsEnabled
                  ? 'Continue to Pod Intro & Rhythm'
                  : 'Continue to Weekly Call Schedule'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleSimulateTimeout}
              className="w-full py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-muted hover:text-ink flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Test: Simulate 48h Timeout &amp; Rematch</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="text-center text-sm text-muted py-4">
        48-hour response rule: if a Career Guide cannot respond within 48 hours, we offer your next best match automatically.
      </footer>
    </div>
  );
};
