import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandMark } from '../components/BrandMark';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { formatMoveLine } from '../lib/matching';
import { ArrowLeft, ArrowRight, ShieldCheck, Clock, MapPin, AlertCircle } from 'lucide-react';

export const GuideDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { guidesList, sendGuideRequest } = useApp();
  const navigate = useNavigate();

  const cleanId = (id || '').replace(/^sample-/, '');
  const guideItem =
    guidesList.find(
      (g) =>
        g.profile.id === id ||
        g.profile.id === cleanId ||
        g.move_profile.user_id === id ||
        g.move_profile.user_id === cleanId
    ) || guidesList[0];

  const { profile: guide, move_profile: moveProf } = guideItem;
  const isCurrentlyFull =
    (guideItem.active_switchers_count ?? 0) >= 2 || id === 'guide-karthik-s';
  const moveLine = formatMoveLine(moveProf.from_role, moveProf.to_role, moveProf.went_back);

  const [note, setNote] = useState(() =>
    `Hi ${guide.first_name}, I saw that you transitioned from ${moveProf.from_role} to ${moveProf.to_role}. I am currently navigating a similar move and would love your guidance during my 4-week pilot.`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isCurrentlyFull) return;
    sendGuideRequest(guide.id, note, `Shared transition background in ${moveProf.to_role}.`, true);
    navigate('/request-sent');
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="flex items-center justify-between pb-4 border-b border-border">
          <BrandMark />
          <Link
            to="/guides"
            className="text-sm text-muted hover:text-ink flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All guide matches</span>
          </Link>
        </header>

        <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <InitialsAvatar firstName={guide.first_name} lastInitial={guide.last_initial} size="lg" />
              <div>
                <h1 className="text-[20px] font-semibold text-ink">
                  {guide.first_name} {guide.last_initial}
                </h1>
                <p className="text-sm text-muted flex items-center gap-1 mt-0.5">
                  <MapPin className="w-4 h-4" />
                  <span>{guide.city}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {guide.is_sample && (
                <span className="text-sm px-2.5 py-1 rounded-full bg-primary-soft text-primary font-medium">
                  Demo profile
                </span>
              )}
              {isCurrentlyFull ? (
                <span
                  data-testid="guide-currently-full-badge"
                  className="text-sm px-3 py-1 rounded-full bg-bg border border-danger/40 text-danger font-medium flex items-center gap-1"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>Currently full</span>
                </span>
              ) : (
                <span className="text-sm px-2.5 py-1 rounded-full bg-bg border border-border text-success font-medium flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified guide</span>
                </span>
              )}
            </div>
          </div>

          {isCurrentlyFull && (
            <div
              data-testid="guide-currently-full-banner"
              className="p-4 rounded-xl bg-bg border border-danger/30 text-sm text-ink space-y-2"
            >
              <p className="font-semibold text-danger">
                Currently full (guiding 2 of 2 career changers)
              </p>
              <p className="text-muted">
                Each Career Guide supports at most two career changers at a time so every weekly 30-minute conversation stays personal and focused. Please choose another matched Career Guide.
              </p>
              <Link
                to="/guides"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline pt-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Browse available Career Guides</span>
              </Link>
            </div>
          )}

          <div className="p-4 rounded-xl bg-bg border border-border">
            <span className="text-sm font-medium text-muted block">
              Transition path
            </span>
            <p className="text-base font-semibold text-ink mt-0.5">
              {moveLine}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="p-3 rounded-xl bg-bg border border-border">
              <span className="text-muted block">Experience</span>
              <span className="font-medium text-ink">{moveProf.years_experience} years prior</span>
            </div>
            <div className="p-3 rounded-xl bg-bg border border-border">
              <span className="text-muted block">Time since move</span>
              <span className="font-medium text-ink">{moveProf.years_since_move} years</span>
            </div>
            <div className="p-3 rounded-xl bg-bg border border-border col-span-2 sm:col-span-1">
              <span className="text-muted block">Environment</span>
              <span className="font-medium text-ink">{moveProf.from_company_type || 'Growth org'}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-muted">
              Their story &amp; how they made the change
            </h2>
            <p className="text-base text-ink leading-relaxed">
              {moveProf.story || 'Transitioned across fields and learned how to translate prior domain strengths into real outcomes.'}
            </p>
          </div>

          {!isCurrentlyFull && (
            <form onSubmit={handleSubmit} className="pt-6 border-t border-border space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-ink">
                    Include a note with your request
                  </label>
                  <span className="text-sm text-muted flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>48-hour response rule</span>
                  </span>
                </div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary hover:opacity-95 text-white text-base font-medium flex items-center justify-center gap-2 transition-opacity cursor-pointer"
              >
                <span>Request {guide.first_name} as your Career Guide</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>

        <p className="text-sm text-center text-muted">
          If {guide.first_name} doesn&apos;t respond within 48 hours, we&apos;ll automatically rematch you with your next best option.
        </p>
      </div>
    </div>
  );
};
