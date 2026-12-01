import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { loadPilotMoves } from '../lib/pilotConfig';
import {
  ArrowRight,
  Briefcase,
  Scale,
  TrendingUp,
  GraduationCap,
  BarChart3,
  Code2,
  Layers,
  Check,
  Video,
} from 'lucide-react';

interface ShowcaseMove {
  id: string;
  tabLabel: string;
  fromRole: string;
  toRole: string;
  changerName: string;
  changerInitial: string;
  guideName: string;
  guideInitial: string;
  guideCity: string;
  switchedAgo: string;
  milestones: string[];
}

const SHOWCASE_MOVES: ShowcaseMove[] = [
  {
    id: 'ops-pm',
    tabLabel: 'Ops → Product',
    fromRole: 'Operations Lead',
    toRole: 'Product Manager',
    changerName: 'Bharat',
    changerInitial: 'K.',
    guideName: 'Arjun',
    guideInitial: 'K.',
    guideCity: 'Bengaluru',
    switchedAgo: 'Switched 3 yrs ago',
    milestones: [
      'Map ops wins into product metrics',
      'Reframe CV & LinkedIn story',
      'Ship 1 workflow teardown',
      'Live mock PM interview',
    ],
  },
  {
    id: 'psych-law',
    tabLabel: 'Psychology → Law',
    fromRole: 'Counsellor',
    toRole: '3-Year LLB / Law',
    changerName: 'Nandini',
    changerInitial: 'R.',
    guideName: 'Advika',
    guideInitial: 'N.',
    guideCity: 'Delhi NCR',
    switchedAgo: 'Switched 3 yrs ago',
    milestones: [
      'Pick CLAT vs 3-year LLB route',
      'Take timed diagnostic mock',
      'Speak with 2 practising lawyers',
      'Finalise application & chambers plan',
    ],
  },
  {
    id: 'mkt-ib',
    tabLabel: 'Marketing → Banking',
    fromRole: 'Brand Marketer',
    toRole: 'Investment Banking',
    changerName: 'Rhea',
    changerInitial: 'S.',
    guideName: 'Rohan',
    guideInitial: 'V.',
    guideCity: 'Mumbai',
    switchedAgo: 'Switched 3 yrs ago',
    milestones: [
      'Complete 3-statement financial model',
      'Build 2 consumer M&A valuation decks',
      'Reframe brand P&L deals on CV',
      'Warm referrals with boutique desks',
    ],
  },
  {
    id: 'mech-da',
    tabLabel: 'Mech Eng → Data',
    fromRole: 'Plant Engineer',
    toRole: 'Data Analyst',
    changerName: 'Karthik',
    changerInitial: 'P.',
    guideName: 'Siddharth',
    guideInitial: 'G.',
    guideCity: 'Pune',
    switchedAgo: 'Switched 2 yrs ago',
    milestones: [
      'SQL & Python telemetry analysis',
      'Publish 2 BI dashboard case studies',
      'Translate Six Sigma impact on CV',
      'Timed SQL & case mock call',
    ],
  },
];

function getMoveIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes('law')) return Scale;
  if (lower.includes('banking')) return TrendingUp;
  if (lower.includes('learning') || lower.includes('teaching')) return GraduationCap;
  if (lower.includes('data')) return BarChart3;
  if (lower.includes('developer')) return Code2;
  if (lower.includes('operations')) return Layers;
  return Briefcase;
}

export const Welcome: React.FC = () => {
  const pilotMoves = loadPilotMoves().filter((m) => m.active);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeMove = SHOWCASE_MOVES[activeIdx];

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col justify-between overflow-x-hidden">
      {/* Minimal Top Navigation */}
      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <BrandMark />
        <div className="flex items-center gap-5">
          <Link
            to="/become-a-guide"
            className="hidden sm:inline-block text-sm font-medium text-muted hover:text-ink transition-colors"
          >
            Become a Career Guide
          </Link>
          <Link
            to="/signup?mode=signin"
            className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink transition-colors"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-6 pt-4 pb-16 sm:py-12 space-y-20">
        {/* ================================================================
            HERO: Clean Minimal Copy (Left) + Interactive Bridge Graphic (Right)
           ================================================================ */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Minimalist, Catchy Value Proposition */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-soft text-sm font-medium text-primary">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Free 4-week 1:1 mentorship pilot</span>
            </div>

            <h1 className="text-[28px] sm:text-[36px] leading-[1.18] font-semibold tracking-tight text-ink">
              The go-to place for a career change in any field.
            </h1>

            <p className="text-base text-muted max-w-md leading-relaxed">
              Match 1-on-1 with a Career Guide who already made your exact switch. Four weeks, one 30-minute call a week, and a clear roadmap.
            </p>

            {/* Primary CTA + Secondary Outlined CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                to="/signup?mode=signup"
                className="px-6 py-3.5 rounded-xl bg-primary hover:opacity-95 text-white font-semibold text-base transition-opacity flex items-center justify-center gap-2"
              >
                <span>Find my Career Guide</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/become-a-guide"
                className="px-5 py-3.5 rounded-xl border border-border bg-bg hover:bg-surface text-ink text-base font-medium transition-colors text-center"
              >
                Become a Career Guide
              </Link>
            </div>

            {/* Minimal Social / Human Proof Strip */}
            <div className="pt-3 flex items-center gap-3.5">
              <div className="flex -space-x-2.5">
                <InitialsAvatar firstName="Arjun" lastInitial="K." size="sm" className="ring-2 ring-bg" />
                <InitialsAvatar firstName="Advika" lastInitial="N." size="sm" className="ring-2 ring-bg" />
                <InitialsAvatar firstName="Rohan" lastInitial="V." size="sm" className="ring-2 ring-bg" />
                <InitialsAvatar firstName="Deepa" lastInitial="R." size="sm" className="ring-2 ring-bg" />
              </div>
              <p className="text-sm text-muted">
                Real people who switched across <strong className="text-ink font-medium">Product, Law, Banking &amp; Data</strong>
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Visual Career-Bridge Illustration */}
          <div className="lg:col-span-6">
            <div className="relative rounded-xl bg-surface border border-border p-5 sm:p-6 space-y-5">
              {/* Interactive Move Switcher Pills */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-sm font-medium text-muted">Preview a real path:</span>
                <div className="flex flex-wrap gap-1.5">
                  {SHOWCASE_MOVES.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`px-2.5 py-1 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        idx === activeIdx
                          ? 'bg-primary-soft text-primary'
                          : 'bg-bg text-muted hover:text-ink border border-border'
                      }`}
                    >
                      {m.tabLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom SVG Visual Bridge: Career Changer -> 4-Week Arc -> Career Guide */}
              <div className="rounded-xl bg-bg border border-border p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  {/* Career Changer Node */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <InitialsAvatar
                      firstName={activeMove.changerName}
                      lastInitial={activeMove.changerInitial}
                      size="md"
                    />
                    <div className="min-w-0">
                      <span className="text-sm text-muted block">You (Today)</span>
                      <p className="text-sm font-semibold text-ink truncate">
                        {activeMove.fromRole}
                      </p>
                    </div>
                  </div>

                  {/* Connecting Arc Graphic */}
                  <div className="hidden sm:flex flex-1 items-center justify-center px-2" aria-hidden="true">
                    <svg viewBox="0 0 140 36" className="w-full max-w-[140px] h-9 overflow-visible">
                      <defs>
                        <linearGradient id="bridgeLine" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="var(--color-muted)" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="var(--color-primary)" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 6 26 Q 70 -4 134 26"
                        fill="none"
                        stroke="url(#bridgeLine)"
                        strokeWidth="2.2"
                        strokeDasharray="4 3"
                      />
                      <circle cx="6" cy="26" r="4" fill="var(--color-surface)" stroke="var(--color-muted)" strokeWidth="2" />
                      <circle cx="48" cy="12" r="3.5" fill="var(--color-primary)" opacity="0.5" />
                      <circle cx="92" cy="12" r="3.5" fill="var(--color-primary)" opacity="0.75" />
                      <circle cx="134" cy="26" r="5" fill="var(--color-primary)" />
                    </svg>
                  </div>

                  {/* Matched Career Guide Node */}
                  <div className="flex items-center gap-2.5 min-w-0 text-right">
                    <div className="min-w-0">
                      <span className="text-sm text-primary font-medium block">
                        {activeMove.guideName} {activeMove.guideInitial} · Guide
                      </span>
                      <p className="text-sm font-semibold text-ink truncate">
                        {activeMove.toRole}
                      </p>
                    </div>
                    <InitialsAvatar
                      firstName={activeMove.guideName}
                      lastInitial={activeMove.guideInitial}
                      size="md"
                    />
                  </div>
                </div>

                {/* Mini Planned vs Actual Visual Sparkline + 4-Week Milestones */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-3 border-t border-border items-center">
                  {/* Mini SVG Chart Graphic */}
                  <div className="sm:col-span-5 p-3 rounded-xl bg-surface border border-border space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-ink">4-week pace</span>
                      <span className="inline-flex items-center gap-1 text-success font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-success" />
                        On track
                      </span>
                    </div>
                    <svg viewBox="0 0 160 64" className="w-full h-14 overflow-visible" aria-hidden="true">
                      <defs>
                        <linearGradient id="heroChartFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.18" />
                          <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <line x1="12" y1="52" x2="148" y2="52" stroke="var(--color-border)" strokeWidth="1" />
                      <line x1="12" y1="14" x2="148" y2="14" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="2 2" />
                      {/* Planned dashed */}
                      <polyline
                        fill="none"
                        stroke="var(--color-muted)"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        points="14,50 58,38 102,26 146,14"
                      />
                      {/* Actual area + solid line */}
                      <polygon
                        fill="url(#heroChartFill)"
                        points="14,52 14,48 58,34 102,22 146,12 146,52"
                      />
                      <polyline
                        fill="none"
                        stroke="var(--color-primary)"
                        strokeWidth="2.5"
                        points="14,48 58,34 102,22 146,12"
                      />
                      <circle cx="14" cy="48" r="3.5" fill="var(--color-primary)" />
                      <circle cx="58" cy="34" r="3.5" fill="var(--color-primary)" />
                      <circle cx="102" cy="22" r="3.5" fill="var(--color-primary)" />
                      <circle cx="146" cy="12" r="4" fill="var(--color-primary)" />
                    </svg>
                    <div className="flex justify-between text-muted text-sm">
                      <span>Wk 1</span>
                      <span>Wk 4</span>
                    </div>
                  </div>

                  {/* 4 Crisp Milestone Steps */}
                  <div className="sm:col-span-7 space-y-2">
                    {activeMove.milestones.map((ms, i) => (
                      <div key={ms} className="flex items-center gap-2.5 text-sm">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            i < 2
                              ? 'bg-primary-soft text-primary'
                              : 'bg-surface border border-border text-muted'
                          }`}
                        >
                          {i < 2 ? <Check className="w-3.5 h-3.5" /> : <span>{i + 1}</span>}
                        </span>
                        <span className={i < 2 ? 'text-ink font-medium truncate' : 'text-muted truncate'}>
                          {ms}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Call Pill */}
                <div className="flex items-center justify-between pt-2 text-sm text-muted">
                  <span className="inline-flex items-center gap-1.5 text-ink font-medium">
                    <Video className="w-4 h-4 text-primary" />
                    Weekly 30-min 1:1 video call
                  </span>
                  <span>{activeMove.switchedAgo} · {activeMove.guideCity}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            HOW IT WORKS: 3 Minimal Illustrated Cards (Visual-First, Low Text)
           ================================================================ */}
        <section className="space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-[20px] font-semibold text-ink">How the 4-week pilot works</h2>
            <p className="text-sm text-muted">Structured, personal, and built around real conversations.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Illustrated Card 1: Match */}
            <div className="p-6 rounded-xl bg-surface border border-border space-y-4">
              <div className="h-28 rounded-xl bg-bg border border-border flex items-center justify-center p-4" aria-hidden="true">
                <svg viewBox="0 0 220 80" className="w-full h-full max-w-[200px]">
                  <rect x="8" y="16" width="76" height="48" rx="10" fill="var(--color-surface)" stroke="var(--color-border)" />
                  <circle cx="28" cy="40" r="10" fill="var(--color-primary-soft)" />
                  <rect x="44" y="33" width="30" height="5" rx="2.5" fill="var(--color-ink)" opacity="0.75" />
                  <rect x="44" y="43" width="22" height="4" rx="2" fill="var(--color-muted)" opacity="0.5" />

                  <path d="M 90 40 L 130 40" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="4 3" />
                  <circle cx="110" cy="40" r="9" fill="var(--color-primary-soft)" />
                  <path d="M 107 40 L 113 40 M 111 37 L 114 40 L 111 43" stroke="var(--color-primary)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />

                  <rect x="136" y="16" width="76" height="48" rx="10" fill="var(--color-primary-soft)" stroke="var(--color-primary)" strokeOpacity="0.4" />
                  <circle cx="156" cy="40" r="10" fill="var(--color-primary)" opacity="0.85" />
                  <rect x="172" y="33" width="30" height="5" rx="2.5" fill="var(--color-ink)" />
                  <rect x="172" y="43" width="22" height="4" rx="2" fill="var(--color-primary)" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-ink">1. Match on shared facts</h3>
                <p className="text-sm text-muted leading-relaxed">
                  Get paired with an approved Guide who started in your field and landed your target role.
                </p>
              </div>
            </div>

            {/* Illustrated Card 2: Roadmap */}
            <div className="p-6 rounded-xl bg-surface border border-border space-y-4">
              <div className="h-28 rounded-xl bg-bg border border-border flex items-center justify-center p-4" aria-hidden="true">
                <svg viewBox="0 0 220 80" className="w-full h-full max-w-[200px]">
                  <line x1="24" y1="62" x2="196" y2="62" stroke="var(--color-border)" strokeWidth="1.5" />
                  <polyline
                    fill="none"
                    stroke="var(--color-muted)"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                    points="32,56 84,42 136,28 188,16"
                  />
                  <polyline
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="2.8"
                    points="32,54 84,38 136,24"
                  />
                  <circle cx="32" cy="54" r="5" fill="var(--color-primary)" />
                  <circle cx="84" cy="38" r="5" fill="var(--color-primary)" />
                  <circle cx="136" cy="24" r="5" fill="var(--color-primary)" />
                  <circle cx="188" cy="16" r="5" fill="var(--color-bg)" stroke="var(--color-muted)" strokeWidth="2" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-ink">2. Track Planned vs Actual</h3>
                <p className="text-sm text-muted leading-relaxed">
                  Lock 3 to 5 personal milestones in Week 1 and see your real pace every week.
                </p>
              </div>
            </div>

            {/* Illustrated Card 3: Weekly 30-min Call */}
            <div className="p-6 rounded-xl bg-surface border border-border space-y-4">
              <div className="h-28 rounded-xl bg-bg border border-border flex items-center justify-center p-4" aria-hidden="true">
                <svg viewBox="0 0 220 80" className="w-full h-full max-w-[200px]">
                  <rect x="28" y="12" width="164" height="56" rx="12" fill="var(--color-surface)" stroke="var(--color-border)" />
                  <rect x="40" y="22" width="64" height="36" rx="8" fill="var(--color-bg)" stroke="var(--color-border)" />
                  <circle cx="72" cy="38" r="9" fill="var(--color-primary-soft)" />
                  <circle cx="72" cy="36" r="3.5" fill="var(--color-primary)" />
                  <path d="M 64 46 C 64 41, 80 41, 80 46" fill="var(--color-primary)" />

                  <rect x="116" y="22" width="64" height="36" rx="8" fill="var(--color-primary-soft)" />
                  <circle cx="148" cy="38" r="9" fill="var(--color-bg)" />
                  <circle cx="148" cy="36" r="3.5" fill="var(--color-ink)" />
                  <path d="M 140 46 C 140 41, 156 41, 156 46" fill="var(--color-ink)" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-ink">3. One 30-min call a week</h3>
                <p className="text-sm text-muted leading-relaxed">
                  Unblock CVs, case studies, entrance prep, and mock interviews live with your Guide.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            STARTING WITH: Clean Visual Move Cards (All 7 Pilot Moves)
           ================================================================ */}
        <section
          data-testid="landing-pilot-moves"
          className="rounded-xl bg-surface border border-border p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-primary block">Starting with</span>
              <h2 className="text-[20px] font-semibold text-ink">
                7 active career moves in this pilot
              </h2>
            </div>
            <Link
              to="/signup?mode=signup"
              className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Explore matched Guides</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pilotMoves.map((pm) => {
              const Icon = getMoveIcon(pm.label);
              const parts = pm.label.split(/\s+to\s+/i);
              const fromPart = parts[0] || pm.label;
              const toPart = parts[1] || '';

              return (
                <Link
                  key={pm.id}
                  to="/signup?mode=signup"
                  className="p-3.5 rounded-xl bg-bg border border-border hover:border-primary/60 transition-colors flex items-center gap-3 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="sr-only">{pm.label}</span>
                    {toPart ? (
                      <p className="text-sm font-medium text-ink truncate" aria-hidden="true">
                        <span className="text-muted capitalize">{fromPart}</span>
                        <span className="mx-1.5 text-primary">→</span>
                        <span className="font-semibold capitalize">{toPart}</span>
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-ink truncate" aria-hidden="true">
                        {pm.label}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          <p className="text-sm text-muted">
            Making a different move? Tell us your path in 2 minutes and join the priority waitlist.
          </p>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="max-w-6xl mx-auto w-full px-6 py-6 border-t border-border flex flex-col sm:flex-row items-center justify-between text-sm text-muted gap-4">
        <div>
          <span className="font-medium text-ink">People Like Me</span> · Don&apos;t switch careers alone · Privacy by default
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
