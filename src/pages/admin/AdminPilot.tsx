import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  loadPilotThresholds,
  savePilotThresholds,
  PilotThresholds,
  loadPilotCohort,
  loadMonth2Offers,
  toggleMonth2PaidByAdmin,
  Month2OfferRecord,
  loadPilotMoves,
  savePilotMoves,
  PilotMove,
  loadWaitlist,
  WaitlistEntry,
} from '../../lib/pilotConfig';
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  IndianRupee,
  Compass,
  Clock,
  Plus,
  Check,
  BarChart3,
  FlaskConical,
} from 'lucide-react';

export const AdminPilot: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { currentUser, switchUser, includeDemoGuides, setIncludeDemoGuides } = useApp();

  const [thresholds, setThresholds] = useState<PilotThresholds>(() =>
    loadPilotThresholds()
  );
  const [editingThresholds, setEditingThresholds] = useState(false);
  const [cohort] = useState(() => loadPilotCohort());
  const [offersMap, setOffersMap] = useState<Record<string, Month2OfferRecord>>(() =>
    loadMonth2Offers()
  );
  const [pilotMoves, setPilotMoves] = useState<PilotMove[]>(() => loadPilotMoves());
  const [newMoveLabel, setNewMoveLabel] = useState('');
  const [newMoveFromKw, setNewMoveFromKw] = useState('');
  const [newMoveToKw, setNewMoveToKw] = useState('');
  const [waitlist] = useState<WaitlistEntry[]>(() => loadWaitlist());
  const [simulateRethinkWarning, setSimulateRethinkWarning] = useState(false);

  if (!embedded && currentUser?.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto py-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-surface border border-border text-danger mx-auto flex items-center justify-center">
          <Shield className="w-6 h-6" />
        </div>
        <h1 className="text-[28px] font-semibold text-ink">
          Admin access required
        </h1>
        <p className="text-sm text-muted">
          The Pilot Go/No-Go dashboard is restricted to Admin users.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => switchUser('admin')}
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer"
          >
            Switch to Admin Role
          </button>
          <Link
            to="/home"
            className="px-5 py-2.5 rounded-xl border border-border bg-bg text-sm font-medium text-ink"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const totalChangers = cohort.changers.length || 10;
  const totalGuides = cohort.guides.length || 5;

  const attendedAtLeast3Count = cohort.changers.filter(
    (c) => c.callsAttendedOf4 >= 3
  ).length;
  const metHalfGoalsCount = cohort.changers.filter((c) => c.metHalfWeeklyGoals).length;
  const rated4Or5Count = cohort.changers.filter((c) => c.overallGuideRating >= 4).length;

  const offerRecords: Month2OfferRecord[] = Object.values(offersMap);
  const paidMonth2Count = offerRecords.filter((o) => o.paid).length;

  const guidesFinishedAndAgainCount = cohort.guides.filter(
    (g) => g.finishedAllFourWeeks && g.wouldGuideAgain
  ).length;

  const week3AttendedCount = cohort.changers.filter((c) => c.attendedWeek3Call).length;
  const anySaidYesMonth2 = offerRecords.some(
    (o) => o.primary_response === 'yes' || o.fallback_199_response === 'yes'
  );
  const showRethinkWarning =
    simulateRethinkWarning ||
    week3AttendedCount < Math.ceil(totalChangers / 2) ||
    !anySaidYesMonth2;

  const offers499 = offerRecords.filter((o) => o.assigned_price_inr === 499);
  const offers699 = offerRecords.filter((o) => o.assigned_price_inr === 699);

  const seen499 = offers499.length;
  const yes499 = offers499.filter((o) => o.primary_response === 'yes').length;
  const paid499 = offers499.filter((o) => o.paid).length;

  const seen699 = offers699.length;
  const yes699 = offers699.filter((o) => o.primary_response === 'yes').length;
  const paid699 = offers699.filter((o) => o.paid).length;

  const yes199 = offerRecords.filter((o) => o.fallback_199_response === 'yes').length;

  const goNoGoRows = [
    {
      id: 'calls',
      measure: 'Career changers who attended at least 3 of 4 calls',
      actual: attendedAtLeast3Count,
      total: thresholds.callsAttendedTotal,
      threshold: thresholds.callsAttendedThreshold,
    },
    {
      id: 'goals',
      measure: 'Career changers who met at least half their weekly goals',
      actual: metHalfGoalsCount,
      total: thresholds.goalsMetTotal,
      threshold: thresholds.goalsMetThreshold,
    },
    {
      id: 'ratings',
      measure: 'Career changers rating their guide 4 or 5',
      actual: rated4Or5Count,
      total: thresholds.highRatingTotal,
      threshold: thresholds.highRatingThreshold,
    },
    {
      id: 'paid',
      measure: 'Career changers who paid for month 2',
      actual: paidMonth2Count,
      total: thresholds.paidMonth2Total,
      threshold: thresholds.paidMonth2Threshold,
    },
    {
      id: 'guides',
      measure: 'Career Guides who finished and would guide again',
      actual: guidesFinishedAndAgainCount,
      total: thresholds.guidesAgainTotal,
      threshold: thresholds.guidesAgainThreshold,
    },
  ];

  const handleSaveThresholds = (e: React.FormEvent) => {
    e.preventDefault();
    savePilotThresholds(thresholds);
    setEditingThresholds(false);
  };

  const handleTogglePaid = (userId: string) => {
    const updated = toggleMonth2PaidByAdmin(userId);
    setOffersMap({ ...updated });
  };

  const handleAddPilotMove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMoveLabel.trim()) return;
    const fromKws = newMoveFromKw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const toKws = newMoveToKw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const labelParts = newMoveLabel.split(/to|→/i);
    const nextMove: PilotMove = {
      id: `pilot-${Date.now()}`,
      label: newMoveLabel.trim(),
      fromKeywords: fromKws.length ? fromKws : [labelParts[0]?.trim().toLowerCase() || 'general'],
      toKeywords: toKws.length ? toKws : [labelParts[1]?.trim().toLowerCase() || 'product'],
      active: true,
    };
    const updated = [...pilotMoves, nextMove];
    setPilotMoves(updated);
    savePilotMoves(updated);
    setNewMoveLabel('');
    setNewMoveFromKw('');
    setNewMoveToKw('');
  };

  const handleTogglePilotMove = (id: string) => {
    const updated = pilotMoves.map((m) =>
      m.id === id ? { ...m, active: !m.active } : m
    );
    setPilotMoves(updated);
    savePilotMoves(updated);
  };

  return (
    <div className="space-y-8" data-testid="admin-pilot-dashboard">
      {!embedded && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
          <div>
            <div className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              <BarChart3 className="w-4 h-4" />
              <span>Admin · 4-Week Pilot Evaluation</span>
            </div>
            <h1 className="text-[28px] leading-tight font-semibold text-ink mt-1">
              Pilot Go/No-Go Dashboard
            </h1>
            <p className="text-sm text-muted mt-0.5">
              Live cohort measures, Month 2 price test split (₹499 vs ₹699 &amp; ₹199), pilot moves, and demo profile filter.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setSimulateRethinkWarning(!simulateRethinkWarning)}
              className="px-3.5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink cursor-pointer"
            >
              {simulateRethinkWarning ? 'Hide Rethink Test' : 'Test Rethink Warning'}
            </button>
            <button
              type="button"
              onClick={() => setEditingThresholds(!editingThresholds)}
              className="px-3.5 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-primary" />
              <span>{editingThresholds ? 'Close Settings' : 'Edit Thresholds'}</span>
            </button>
          </div>
        </div>
      )}

      {/* One-click Admin Switch: Hide or Show Demo Profiles in Real Matching */}
      <section
        data-testid="admin-demo-profiles-control"
        className="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">
              Demo Profiles in Career Guide Matching
            </h2>
            <p className="text-sm text-muted">
              Flagged demo Career Guides (&ldquo;Demo profile&rdquo; tag) are currently{' '}
              <strong className="text-ink">
                {includeDemoGuides ? 'visible in matching' : 'hidden from real matching'}
              </strong>
              . Toggle off to restrict matching strictly to verified live Career Guides.
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="admin-toggle-demo-profiles"
          onClick={() => setIncludeDemoGuides(!includeDemoGuides)}
          className={`px-4 py-2.5 rounded-xl border text-sm font-medium shrink-0 cursor-pointer transition-colors ${
            includeDemoGuides
              ? 'bg-primary-soft border-primary text-primary'
              : 'bg-bg border-border text-muted hover:text-ink'
          }`}
        >
          {includeDemoGuides ? 'Demo profiles: Shown (Hide)' : 'Demo profiles: Hidden (Show)'}
        </button>
      </section>

      {showRethinkWarning && (
        <div
          data-testid="pilot-rethink-warning"
          className="p-4 rounded-xl bg-surface border border-danger text-sm text-ink flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-danger">Rethink Warning Triggered</p>
            <p className="text-muted mt-0.5">
              Fewer than half of active career changers attended their Week 3 call, or nobody has said yes to Month 2 by the end of Week 4. Review call cadence and Career Guide pairing before expanding the cohort.
            </p>
          </div>
        </div>
      )}

      {editingThresholds && (
        <form
          onSubmit={handleSaveThresholds}
          className="bg-surface border border-border rounded-xl p-5 space-y-4 text-sm"
        >
          <h3 className="font-semibold text-base text-ink">
            Edit Go/No-Go Thresholds
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-muted mb-1">
                ≥3/4 Calls (of {thresholds.callsAttendedTotal})
              </label>
              <input
                type="number"
                value={thresholds.callsAttendedThreshold}
                onChange={(e) =>
                  setThresholds({
                    ...thresholds,
                    callsAttendedThreshold: parseInt(e.target.value) || 7,
                  })
                }
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-bg text-ink"
              />
            </div>
            <div>
              <label className="block text-muted mb-1">
                ≥Half Goals (of {thresholds.goalsMetTotal})
              </label>
              <input
                type="number"
                value={thresholds.goalsMetThreshold}
                onChange={(e) =>
                  setThresholds({
                    ...thresholds,
                    goalsMetThreshold: parseInt(e.target.value) || 6,
                  })
                }
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-bg text-ink"
              />
            </div>
            <div>
              <label className="block text-muted mb-1">
                Rating 4–5 (of {thresholds.highRatingTotal})
              </label>
              <input
                type="number"
                value={thresholds.highRatingThreshold}
                onChange={(e) =>
                  setThresholds({
                    ...thresholds,
                    highRatingThreshold: parseInt(e.target.value) || 7,
                  })
                }
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-bg text-ink"
              />
            </div>
            <div>
              <label className="block text-muted mb-1">
                Paid Month 2 (of {thresholds.paidMonth2Total})
              </label>
              <input
                type="number"
                value={thresholds.paidMonth2Threshold}
                onChange={(e) =>
                  setThresholds({
                    ...thresholds,
                    paidMonth2Threshold: parseInt(e.target.value) || 3,
                  })
                }
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-bg text-ink"
              />
            </div>
            <div>
              <label className="block text-muted mb-1">
                Guides Again (of {thresholds.guidesAgainTotal})
              </label>
              <input
                type="number"
                value={thresholds.guidesAgainThreshold}
                onChange={(e) =>
                  setThresholds({
                    ...thresholds,
                    guidesAgainThreshold: parseInt(e.target.value) || 4,
                  })
                }
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-bg text-ink"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-primary text-white font-medium cursor-pointer"
            >
              Save thresholds
            </button>
          </div>
        </form>
      )}

      <section className="space-y-3" data-testid="pilot-go-nogo-table">
        <h2 className="text-base font-semibold text-ink flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          <span>Pilot Cohort Go/No-Go Measures ({totalChangers} Career Changers · {totalGuides} Career Guides)</span>
        </h2>

        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg border-b border-border text-muted">
              <tr>
                <th className="py-3 px-4 font-medium">Measure</th>
                <th className="py-3 px-4 font-medium">Go If</th>
                <th className="py-3 px-4 font-medium">Current Cohort</th>
                <th className="py-3 px-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {goNoGoRows.map((row) => {
                const met = row.actual >= row.threshold;
                return (
                  <tr key={row.id} data-testid={`pilot-measure-${row.id}`}>
                    <td className="py-3.5 px-4 font-medium text-ink">{row.measure}</td>
                    <td className="py-3.5 px-4 text-muted">
                      {row.threshold} of {row.total}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-ink">
                      {row.actual} of {row.total}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-medium bg-bg border border-border ${
                          met ? 'text-success' : 'text-warning'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            met ? 'bg-success' : 'bg-warning'
                          }`}
                        />
                        {met ? 'Go (Met)' : 'Below threshold'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3" data-testid="pilot-price-test-split">
        <h2 className="text-base font-semibold text-ink flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-primary" />
          <span>Month 2 Price Test Split (₹499 vs ₹699 &amp; ₹199 Fallback)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="bg-surface border border-border rounded-xl p-4 space-y-1">
            <span className="text-muted font-medium block">₹499 Cohort (50% Split)</span>
            <p className="text-base font-semibold text-ink">
              Seen: {seen499} · Yes: {yes499} · Paid: {paid499}
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl p-4 space-y-1">
            <span className="text-muted font-medium block">₹699 Cohort (50% Split)</span>
            <p className="text-base font-semibold text-ink">
              Seen: {seen699} · Yes: {yes699} · Paid: {paid699}
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl p-4 space-y-1">
            <span className="text-muted font-medium block">₹199 Downsell (After &ldquo;Not now&rdquo;)</span>
            <p className="text-base font-semibold text-ink">Yes at ₹199: {yes199}</p>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg border-b border-border text-muted">
              <tr>
                <th className="py-2.5 px-4 font-medium">Career Changer</th>
                <th className="py-2.5 px-4 font-medium">Assigned Price</th>
                <th className="py-2.5 px-4 font-medium">Response</th>
                <th className="py-2.5 px-4 font-medium">₹199 Follow-up &amp; Notes</th>
                <th className="py-2.5 px-4 font-medium text-right">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {offerRecords.map((rec) => (
                <tr key={rec.user_id}>
                  <td className="py-3 px-4 font-medium text-ink">{rec.full_name}</td>
                  <td className="py-3 px-4 font-semibold text-ink">₹{rec.assigned_price_inr}</td>
                  <td className="py-3 px-4">
                    {rec.primary_response === 'yes' ? (
                      <span className="text-success font-medium">Yes, continue</span>
                    ) : rec.primary_response === 'not_now' ? (
                      <span className="text-warning">Not now</span>
                    ) : (
                      <span className="text-muted">Offer seen</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-muted">
                    {rec.fallback_199_response
                      ? `₹199: ${rec.fallback_199_response.toUpperCase()}`
                      : '—'}
                    {rec.worth_it_feedback ? ` · "${rec.worth_it_feedback}"` : ''}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleTogglePaid(rec.user_id)}
                      className={`px-3 py-1 rounded-xl border text-sm font-medium cursor-pointer ${
                        rec.paid
                          ? 'bg-primary-soft border-primary text-primary'
                          : 'border-border bg-bg hover:bg-surface text-ink'
                      }`}
                    >
                      {rec.paid ? 'Paid' : 'Mark as Paid'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3" data-testid="admin-pilot-moves-section">
        <h2 className="text-base font-semibold text-ink flex items-center gap-2">
          <Compass className="w-5 h-5 text-primary" />
          <span>Admin-Managed Pilot Moves ({pilotMoves.filter((m) => m.active).length} active)</span>
        </h2>

        <div className="bg-surface border border-border rounded-xl p-5 space-y-4 text-sm">
          <div className="flex flex-wrap gap-2">
            {pilotMoves.map((pm) => (
              <button
                key={pm.id}
                type="button"
                onClick={() => handleTogglePilotMove(pm.id)}
                className={`px-3.5 py-2 rounded-xl border font-medium flex items-center gap-2 cursor-pointer ${
                  pm.active
                    ? 'bg-primary-soft border-primary/40 text-primary'
                    : 'border-border bg-bg text-muted opacity-70'
                }`}
              >
                {pm.active && <Check className="w-4 h-4 text-primary" />}
                <span>{pm.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleAddPilotMove} className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-3 border-t border-border">
            <input
              type="text"
              value={newMoveLabel}
              onChange={(e) => setNewMoveLabel(e.target.value)}
              placeholder="New pilot move (e.g. Nursing to HealthTech)"
              className="px-3 py-2 rounded-xl border border-border bg-bg text-ink"
            />
            <input
              type="text"
              value={newMoveFromKw}
              onChange={(e) => setNewMoveFromKw(e.target.value)}
              placeholder="From keywords"
              className="px-3 py-2 rounded-xl border border-border bg-bg text-ink"
            />
            <input
              type="text"
              value={newMoveToKw}
              onChange={(e) => setNewMoveToKw(e.target.value)}
              placeholder="To keywords"
              className="px-3 py-2 rounded-xl border border-border bg-bg text-ink"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-white font-medium flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Pilot Move</span>
            </button>
          </form>
        </div>
      </section>

      <section className="space-y-3" data-testid="admin-waitlist-section">
        <h2 className="text-base font-semibold text-ink flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          <span>Waitlist for Non-Pilot Moves ({waitlist.length})</span>
        </h2>

        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg border-b border-border text-muted">
              <tr>
                <th className="py-2.5 px-4 font-medium">Career Changer</th>
                <th className="py-2.5 px-4 font-medium">Email</th>
                <th className="py-2.5 px-4 font-medium">Requested Move</th>
                <th className="py-2.5 px-4 font-medium">City</th>
                <th className="py-2.5 px-4 font-medium text-right">Joined Waitlist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {waitlist.map((wl) => (
                <tr key={wl.id} data-testid={`waitlist-row-${wl.id}`}>
                  <td className="py-3 px-4 font-medium text-ink">{wl.full_name}</td>
                  <td className="py-3 px-4 text-muted">{wl.email}</td>
                  <td className="py-3 px-4 font-semibold text-primary">
                    {wl.from_role} → {wl.to_role}
                  </td>
                  <td className="py-3 px-4 text-ink">{wl.city}</td>
                  <td className="py-3 px-4 text-right text-muted">
                    {new Date(wl.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
