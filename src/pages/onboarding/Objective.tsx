import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BrandMark } from '../../components/BrandMark';
import { isPodsEnabled } from '../../lib/pilotConfig';
import { ArrowRight, Compass, RotateCcw, LogOut } from 'lucide-react';
import { ObjectiveType } from '../../types';

export const Objective: React.FC = () => {
  const { currentUser, setUserObjective, logout } = useApp();
  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();

  const handleSelect = (obj: ObjectiveType) => {
    setUserObjective(obj);
    navigate('/onboarding/story');
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
      <header className="max-w-2xl mx-auto w-full pt-2 flex items-center justify-between pb-4 border-b border-border">
        <BrandMark />
        <div className="flex items-center gap-4">
          {currentUser && (
            <span className="text-sm text-muted">
              Signed in as <strong className="text-ink">{currentUser.first_name}</strong>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="text-sm text-muted hover:text-ink flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto w-full py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Choose your objective
          </h1>
          <p className="text-base text-muted">
            Tell us where you are in your career journey so we can match you with the right Career Guide{podsEnabled ? ' and peer pod' : ' for your four-week pilot'}.
          </p>
        </div>

        <div className="space-y-4">
          <button
            type="button"
            onClick={() => handleSelect('switch_role')}
            className="w-full text-left bg-surface border border-border hover:border-primary rounded-xl p-6 flex items-center justify-between gap-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-ink">
                  Change to a new role or field
                </h2>
                <p className="text-sm text-muted leading-relaxed">
                  {podsEnabled
                    ? 'Work with a Career Guide who made your exact move 1 to 5 years ago and a pod of peers at your stage.'
                    : 'Work one-on-one with a Career Guide who made your exact move 1 to 5 years ago over a structured four-week pilot.'}
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-muted group-hover:text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
          </button>

          <button
            type="button"
            onClick={() => handleSelect('restart_break')}
            className="w-full text-left bg-surface border border-border hover:border-primary rounded-xl p-6 flex items-center justify-between gap-4 transition-colors cursor-pointer group"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-bg border border-border text-ink flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-ink">
                  Restart after a career break
                </h2>
                <p className="text-sm text-muted leading-relaxed">
                  {podsEnabled
                    ? 'Rebuild momentum with a structured plan, a supportive Career Guide, and a peer pod.'
                    : 'Rebuild momentum with a four-week structured plan and a supportive Career Guide.'}
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-muted group-hover:text-primary shrink-0 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </main>

      <footer className="max-w-2xl mx-auto w-full text-center text-sm text-muted py-4 space-y-1">
        <p>Privacy by default · You can change your objective at any time in Settings.</p>
        <p>
          Already made a career change and want to guide others?{' '}
          <Link to="/become-a-guide" className="text-primary hover:underline font-medium">
            Apply on Become a Career Guide
          </Link>
        </p>
      </footer>
    </div>
  );
};
