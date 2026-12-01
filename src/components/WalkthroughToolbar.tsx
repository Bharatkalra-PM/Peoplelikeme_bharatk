import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Moon,
  RotateCcw,
  Sun,
  ChevronDown,
  ChevronUp,
  User,
  FlaskConical,
  X,
  ArrowRight,
  KeyRound,
  Database,
  BarChart3,
  FastForward,
  Shuffle,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const WalkthroughToolbar: React.FC = () => {
  const {
    currentUser,
    switchUser,
    resetAllData,
    theme,
    toggleTheme,
    currentRhythm,
    simulateWeekAdvance,
    demoMode,
    setDemoMode,
    demoToast,
    setDemoToast,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [showPersonaDropdown, setShowPersonaDropdown] = useState(false);

  if (!currentUser || location.pathname === '/' || location.pathname === '/signup') {
    return null;
  }

  const isLawDemo = currentUser.id === 'user-nandini-r';
  const isProductDemo = currentUser.id === 'user-bharat-k';

  const handleToggleDemoMode = () => {
    const next = !demoMode;
    setDemoMode(next);
    if (!next) {
      setShowPersonaDropdown(false);
    }
    setDemoToast({
      title: next
        ? 'Demo Mode Enabled (Created Only for Evaluation)'
        : 'Demo Mode Disabled (Standard User View)',
      message: next
        ? 'Demo profiles and move switching (Product vs Psychology to law) are active for evaluation and can be hidden in Admin.'
        : 'Switched back to standard user mode. Demo switching controls are hidden.',
      linkTo: '/guides',
      linkLabel: 'View Career Guides',
    });
  };

  return (
    <aside
      aria-label="Account & Theme Bar"
      className="bg-surface text-ink border-b border-border text-sm sticky top-0 z-40"
    >
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-bg px-3 py-1 rounded-xl border border-border">
            <User className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-ink">
              {`${currentUser.first_name} ${currentUser.last_initial} (${currentUser.email})`}
            </span>
            {currentRhythm && (
              <span className="text-sm text-primary font-medium ml-1 border-l border-border pl-2">
                Week {Math.min(4, currentRhythm.week)} of 4
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!collapsed && (
            <>
              <button
                type="button"
                onClick={handleToggleDemoMode}
                data-testid="toggle-demo-mode"
                className={`px-3 py-1 rounded-xl border text-sm flex items-center gap-1.5 transition-colors cursor-pointer ${
                  demoMode
                    ? 'bg-primary-soft border-primary/40 text-primary font-medium'
                    : 'bg-bg hover:bg-surface border-border text-muted hover:text-ink'
                }`}
              >
                <FlaskConical className="w-4 h-4" />
                <span>Demo Mode: {demoMode ? 'ON' : 'OFF'}</span>
              </button>

              {demoMode && (
                <div className="inline-flex items-center rounded-xl border border-border bg-bg p-0.5">
                  <button
                    type="button"
                    data-testid="demo-switch-product-move"
                    onClick={() => {
                      switchUser('switcher_priya');
                      navigate('/home');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-sm transition-colors cursor-pointer ${
                      isProductDemo
                        ? 'bg-primary-soft text-primary font-medium'
                        : 'text-muted hover:text-ink'
                    }`}
                    title="Switch to Product move demo (Operations to Product)"
                  >
                    Ops → Product
                  </button>
                  <button
                    type="button"
                    data-testid="demo-switch-law-move"
                    onClick={() => {
                      switchUser('demo_law_changer');
                      navigate('/guides');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-sm transition-colors cursor-pointer flex items-center gap-1 ${
                      isLawDemo
                        ? 'bg-primary-soft text-primary font-medium'
                        : 'text-muted hover:text-ink'
                    }`}
                    title="Switch to non-product move demo (Psychology to law)"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Psychology → Law</span>
                  </button>
                </div>
              )}

              {currentUser.role === 'admin' && (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/admin/pilot')}
                    className="px-3 py-1 rounded-xl bg-primary-soft border border-primary/30 text-sm text-primary font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>Pilot Go/No-Go</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/database')}
                    className="px-3 py-1 rounded-xl bg-bg hover:bg-surface border border-border text-sm text-ink font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Database className="w-4 h-4 text-primary" />
                    <span>User Database</span>
                  </button>
                </>
              )}

              {demoMode && (
                <>
                  {currentRhythm && (
                    <button
                      type="button"
                      onClick={simulateWeekAdvance}
                      className="px-3 py-1 rounded-xl bg-bg hover:bg-surface border border-border text-sm text-muted hover:text-ink flex items-center gap-1.5 cursor-pointer"
                      title="Advance pilot week (1 to 4)"
                    >
                      <FastForward className="w-4 h-4 text-primary" />
                      <span>Next Week (Wk {currentRhythm.week >= 4 ? 1 : currentRhythm.week + 1}/4)</span>
                    </button>
                  )}

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowPersonaDropdown(!showPersonaDropdown)}
                      className="px-3 py-1 rounded-xl bg-bg hover:bg-surface border border-border text-sm text-ink flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Switch Role</span>
                      <ChevronDown className="w-4 h-4 text-muted" />
                    </button>

                    {showPersonaDropdown && (
                      <div className="absolute right-0 top-full mt-1.5 w-80 bg-bg border border-border rounded-xl p-2 z-50 space-y-1 shadow-sm">
                        <div className="px-3 py-2 rounded-lg bg-surface border border-border text-sm text-muted leading-relaxed">
                          <strong className="text-ink">Demo Evaluation:</strong> Switch between Product move, Non-Product move (Psychology → Law), Career Guide, and Admin views.
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            switchUser('switcher_priya');
                            setShowPersonaDropdown(false);
                            navigate('/home');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-surface text-ink flex items-center justify-between cursor-pointer"
                        >
                          <div>
                            <p className="font-medium">Bharat K. (Operations → Product)</p>
                            <p className="text-sm text-muted">Mid-pilot · Week 2 of 4</p>
                          </div>
                          <span className="text-sm text-primary font-medium">Product</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            switchUser('demo_law_changer');
                            setShowPersonaDropdown(false);
                            navigate('/home');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-surface text-ink flex items-center justify-between cursor-pointer"
                        >
                          <div>
                            <p className="font-medium">Nandini R. (Psychology → Law)</p>
                            <p className="text-sm text-muted">Mid-pilot · Week 2 of 4</p>
                          </div>
                          <span className="text-sm text-primary font-medium">Non-product</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            switchUser('new_switcher');
                            setShowPersonaDropdown(false);
                            navigate('/onboarding/objective');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-surface text-ink cursor-pointer"
                        >
                          <p className="font-medium">Varun K. (Fresh Onboarding)</p>
                          <p className="text-sm text-muted">Test any of the 7 pilot moves</p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            switchUser('guide_arjun');
                            setShowPersonaDropdown(false);
                            navigate('/guide-home');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-surface text-ink cursor-pointer"
                        >
                          <p className="font-medium">Arjun K. (Career Guide View)</p>
                          <p className="text-sm text-muted">See changer Planned vs Actual &amp; requests</p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            switchUser('admin');
                            setShowPersonaDropdown(false);
                            navigate('/admin/pilot');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-surface text-ink cursor-pointer"
                        >
                          <p className="font-medium">Admin (Pilot &amp; Demo Filter)</p>
                          <p className="text-sm text-muted">Hide demo profiles, view OTP skipped</p>
                        </button>

                        <div className="border-t border-border pt-1 mt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setShowPersonaDropdown(false);
                              navigate('/signup');
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-surface text-primary flex items-center gap-2 cursor-pointer"
                          >
                            <KeyRound className="w-4 h-4" />
                            <span>Sign in / Test Email OTP</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={resetAllData}
                    className="p-1.5 rounded-xl bg-bg hover:bg-surface border border-border text-muted hover:text-ink transition-colors cursor-pointer"
                    title="Reset demo data"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </>
              )}
            </>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            data-testid="toggle-theme"
            className="px-3 py-1 rounded-xl bg-bg hover:bg-surface border border-border text-ink transition-colors flex items-center gap-1.5 cursor-pointer"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-primary" />
                <span className="text-sm">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-primary" />
                <span className="text-sm">Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 text-muted hover:text-ink cursor-pointer"
            aria-label={collapsed ? 'Expand toolbar' : 'Collapse toolbar'}
          >
            {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {demoToast && (
        <div className="bg-bg border-t border-border px-4 py-2.5 text-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary font-medium text-sm">
                Demo
              </span>
              <span className="font-medium text-ink">{demoToast.title}:</span>
              <span className="text-muted">{demoToast.message}</span>
            </div>
            <div className="flex items-center gap-2">
              {demoToast.linkTo && (
                <button
                  type="button"
                  onClick={() => {
                    const target = demoToast.linkTo!;
                    setDemoToast(null);
                    navigate(target);
                  }}
                  className="px-3 py-1 rounded-xl border border-border hover:bg-surface text-primary font-medium text-sm flex items-center gap-1 cursor-pointer"
                >
                  <span>{demoToast.linkLabel || 'View'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setDemoToast(null)}
                className="p-1 text-muted hover:text-ink cursor-pointer"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
