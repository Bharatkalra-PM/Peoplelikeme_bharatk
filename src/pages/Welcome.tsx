import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { loadPilotMoves } from '../lib/pilotConfig';
import { ArrowRight, Compass, CheckCircle2, Calendar, Target } from 'lucide-react';

export const Welcome: React.FC = () => {
  const pilotMoves = loadPilotMoves().filter((m) => m.active);

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col justify-between">
      {/* Top Bar */}
      <header className="max-w-5xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <BrandMark />
        <Link
          to="/signup?mode=signin"
          className="text-sm font-medium text-muted hover:text-ink transition-colors"
        >
          Sign in
        </Link>
      </header>

      {/* Hero Section */}
      <main className="max-w-3xl mx-auto w-full px-6 py-10 sm:py-16 text-center space-y-10">
        {/* Subtle badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-soft text-sm font-medium text-primary">
          <Compass className="w-5 h-5" />
          <span>Don&apos;t switch careers alone · Free 4-week pilot</span>
        </div>

        {/* Main Heading & Plain Vision Statement */}
        <div className="space-y-4">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-ink max-w-2xl mx-auto">
            The go-to place for a career change in any field.
          </h1>
          <p className="text-base text-muted max-w-xl mx-auto leading-relaxed">
            Work one-on-one with a Career Guide who made your exact transition 1 to 5 years ago. Four weeks, one 30-minute call a week, and a clear personal plan.
          </p>
        </div>

        {/* Primary Action Buttons (one primary button per screen) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/signup?mode=signup"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white font-medium text-base transition-opacity flex items-center justify-center gap-2"
          >
            <span>Find my Career Guide</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/become-a-guide"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-bg hover:bg-surface text-ink text-base font-medium transition-colors"
          >
            Become a Career Guide
          </Link>
        </div>

        {/* Starting With: All 7 Pilot Moves */}
        <div
          data-testid="landing-pilot-moves"
          className="max-w-2xl mx-auto p-6 rounded-xl bg-surface border border-border space-y-4 text-left"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-sm font-semibold text-ink">Starting with</span>
            <span className="text-sm text-muted">{pilotMoves.length} active career moves</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pilotMoves.map((pm) => (
              <span
                key={pm.id}
                className="px-3 py-1.5 rounded-xl bg-bg border border-border text-sm text-ink"
              >
                {pm.label}
              </span>
            ))}
          </div>
          <p className="text-sm text-muted">
            Making another move? Tell us your path and we&apos;ll notify you as soon as we have Career Guides for yours.
          </p>
        </div>

        {/* Three Value Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
          <div className="p-5 rounded-xl bg-surface border border-border space-y-2">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="text-base font-semibold text-ink">Weekly 30-min call</h2>
            <p className="text-sm text-muted leading-relaxed">
              One 1:1 call every week for four weeks with someone who actually made your move.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-surface border border-border space-y-2">
            <Target className="w-5 h-5 text-primary" />
            <h2 className="text-base font-semibold text-ink">Planned vs actual plan</h2>
            <p className="text-sm text-muted leading-relaxed">
              Personal milestones with target weeks finalised in your first call so you always know where you stand.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-surface border border-border space-y-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            <h2 className="text-base font-semibold text-ink">Focused weekly goals</h2>
            <p className="text-sm text-muted leading-relaxed">
              Two or three concrete goals each week, reviewed directly with your Career Guide.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto w-full px-6 py-6 border-t border-border flex flex-col sm:flex-row items-center justify-between text-sm text-muted gap-4">
        <div>
          <span>People Like Me</span> · <span>Don&apos;t switch careers alone</span> · <span>Privacy by default</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/settings" className="hover:text-ink transition-colors">
            Privacy &amp; Principles
          </Link>
          <Link to="/become-a-guide" className="hover:text-ink transition-colors">
            Become a Career Guide
          </Link>
        </div>
      </footer>
    </div>
  );
};
