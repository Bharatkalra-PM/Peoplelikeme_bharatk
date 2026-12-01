import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BrandMark } from '../../components/BrandMark';
import {
  ShieldCheck,
  Upload,
  Linkedin,
  Mail,
  Clock,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';

export const BecomeAGuide: React.FC = () => {
  const { submitGuideApplication, guideApplications, currentUser } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(currentUser?.role === 'guide' ? currentUser.full_name : '');
  const [email, setEmail] = useState(currentUser?.role === 'guide' ? currentUser.email : '');
  const [emailVerified, setEmailVerified] = useState(true);
  const [city, setCity] = useState('Bengaluru');
  const [industry, setIndustry] = useState('Technology');
  const [fromRole, setFromRole] = useState('');
  const [toRole, setToRole] = useState('');
  const [yearsEarlierRole, setYearsEarlierRole] = useState(3);
  const [yearsCurrentRole, setYearsCurrentRole] = useState(2);
  const [howLongItTook, setHowLongItTook] = useState('8 months');
  const [whatDoDifferently, setWhatDoDifferently] = useState('');
  const [storyInWords, setStoryInWords] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [cvFileName, setCvFileName] = useState('');
  const [cvSummary, setCvSummary] = useState('');
  const [commitmentConfirmed, setCommitmentConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  const existingApp = guideApplications.find(
    (a) =>
      (submittedAppId && a.id === submittedAppId) ||
      (currentUser && (a.user_id === currentUser.id || a.email.toLowerCase() === currentUser.email.toLowerCase()))
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCvFileName(file.name);
      if (!cvSummary) {
        setCvSummary(
          `Uploaded CV (${file.name}): ${yearsEarlierRole} years in ${fromRole || 'earlier role'}, ${yearsCurrentRole} years in ${toRole || 'current role'}.`
        );
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !commitmentConfirmed) return;
    setSubmitting(true);

    const newApp = submitGuideApplication({
      full_name: fullName || 'New Career Guide',
      email: email || 'guide@company.com',
      city: city || 'Bengaluru',
      linkedin_url: linkedInUrl || 'https://linkedin.com/in/careerguide',
      linkedin_connected: linkedinConnected || Boolean(linkedInUrl.trim()),
      work_email_verified: emailVerified,
      cv_file_name: cvFileName || 'career_guide_cv.pdf',
      cv_text_summary:
        cvSummary ||
        `${yearsEarlierRole} years as ${fromRole}, ${yearsCurrentRole} years as ${toRole}.`,
      from_role: fromRole,
      to_role: toRole,
      industry,
      years_in_earlier_role: yearsEarlierRole,
      years_in_current_role: yearsCurrentRole,
      how_long_it_took: howLongItTook,
      what_do_differently:
        whatDoDifferently || 'Start talking to hiring managers and rewriting case studies earlier.',
      story_in_words:
        storyInWords ||
        `Moved from ${fromRole} to ${toRole} in ${howLongItTook}.`,
      commitment_confirmed: commitmentConfirmed,
    });

    setSubmittedAppId(newApp.id);
    setSubmitting(false);
  };

  const getStatusDisplay = (status: string) => {
    if (status === 'approved') {
      return {
        label: 'Approved',
        badgeClass: 'bg-bg border border-border text-success',
        description:
          'Your Career Guide application is approved. You can now receive requests and guide career changers through their 4-week pilot.',
      };
    }
    if (status === 'needs_more_info') {
      return {
        label: 'We need a little more',
        badgeClass: 'bg-bg border border-border text-warning',
        description:
          'Our review team needs a little more detail on your CV or move timeline before approving your Career Guide profile.',
      };
    }
    if (status === 'rejected') {
      return {
        label: 'Not approved yet',
        badgeClass: 'bg-bg border border-border text-danger',
        description:
          'Career Guides need at least 2 years in their earlier role and 1 year in their current role.',
      };
    }
    return {
      label: 'Under review',
      badgeClass: 'bg-primary-soft text-primary',
      description:
        'Thank you for applying to be a Career Guide. Your application is currently under review by an admin.',
    };
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
      <header className="max-w-2xl mx-auto w-full pt-4 flex items-center justify-between">
        <BrandMark />
        <Link
          to="/home"
          className="text-sm text-muted hover:text-ink flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </header>

      <main className="max-w-2xl mx-auto w-full py-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-soft text-primary text-sm font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Career Guide Community</span>
          </div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Become a Career Guide
          </h1>
          <p className="text-base text-muted">
            Help someone making the career move you navigated across any field. 30 minutes a week for four weeks, at most two career changers at a time.
          </p>
        </div>

        {existingApp ? (
          <div
            data-testid="applicant-status-card"
            className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-5"
          >
            {(() => {
              const info = getStatusDisplay(existingApp.status);
              return (
                <>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-sm font-medium text-muted">
                      Application Status
                    </span>
                    <span
                      data-testid="applicant-status-badge"
                      className={`text-sm font-medium px-3 py-1 rounded-full ${info.badgeClass}`}
                    >
                      {info.label}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-[20px] font-semibold text-ink">
                      {existingApp.full_name} ({existingApp.from_role} → {existingApp.to_role})
                    </h2>
                    <p className="text-sm text-muted leading-relaxed">
                      {info.description}
                    </p>
                    {existingApp.admin_note && (
                      <div className="p-3.5 rounded-xl bg-bg border border-border text-sm text-ink">
                        <strong>Note from Admin:</strong> {existingApp.admin_note}
                      </div>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-bg border border-border grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      <span>LinkedIn: {(existingApp.checks?.linkedin_connected ?? (existingApp as any).linkedin_connected) ? 'Connected' : 'Pending'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      <span>Email: {(existingApp.checks?.email_verified ?? (existingApp as any).work_email_verified) ? 'Verified' : 'Pending'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>Move: {existingApp.years_in_earlier_role}y → {existingApp.years_in_current_role}y</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('/guide-home')}
                      className="px-6 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium cursor-pointer"
                    >
                      Go to Career Guide Space
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-ink">
                1. Identity, LinkedIn &amp; Work Email Verification
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <label htmlFor="guide-full-name" className="font-medium text-muted">
                    Full name
                  </label>
                  <input
                    id="guide-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Meera S."
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="guide-city" className="font-medium text-muted">
                    City
                  </label>
                  <input
                    id="guide-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru, Mumbai, Delhi NCR"
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="guide-work-email" className="font-medium text-muted">
                    Work email
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="guide-work-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="flex-1 px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => setEmailVerified(true)}
                      className={`px-3.5 py-2 rounded-xl border text-sm font-medium flex items-center gap-1.5 cursor-pointer ${
                        emailVerified
                          ? 'bg-primary-soft border-primary text-primary'
                          : 'border-border bg-bg text-ink'
                      }`}
                    >
                      <Mail className="w-4 h-4" />
                      <span>{emailVerified ? 'Verified' : 'Verify email'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="guide-linkedin" className="font-medium text-muted">
                    Connect LinkedIn
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="guide-linkedin"
                      type="url"
                      value={linkedInUrl}
                      onChange={(e) => {
                        setLinkedInUrl(e.target.value);
                        if (e.target.value.trim()) setLinkedinConnected(true);
                      }}
                      placeholder="https://linkedin.com/in/username"
                      className="flex-1 px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setLinkedinConnected(true);
                        if (!linkedInUrl) setLinkedInUrl('https://linkedin.com/in/connected-guide');
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-sm font-medium flex items-center gap-1.5 cursor-pointer ${
                        linkedinConnected
                          ? 'bg-primary-soft border-primary text-primary'
                          : 'border-border bg-bg text-ink'
                      }`}
                    >
                      <Linkedin className="w-4 h-4" />
                      <span>{linkedinConnected ? 'Connected' : 'Connect'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-border">
              <h2 className="text-base font-semibold text-ink">
                2. Upload Your CV
              </h2>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-border hover:border-primary bg-bg text-sm font-medium text-ink">
                  <Upload className="w-4 h-4 text-primary" />
                  <span>{cvFileName ? `Uploaded: ${cvFileName}` : 'Upload CV (PDF)'}</span>
                  <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleFileChange} className="hidden" />
                </label>
                <span className="text-sm text-muted">
                  We verify at least 2 years in your earlier role and 1 year in your current role.
                </span>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <h2 className="text-base font-semibold text-ink">
                3. Your move, in your words
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <label htmlFor="guide-from-role" className="font-medium text-muted">
                    What you moved from
                  </label>
                  <input
                    id="guide-from-role"
                    type="text"
                    required
                    value={fromRole}
                    onChange={(e) => setFromRole(e.target.value)}
                    placeholder="e.g. Brand Marketing, Psychology, Teaching"
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="guide-to-role" className="font-medium text-muted">
                    What you moved to
                  </label>
                  <input
                    id="guide-to-role"
                    type="text"
                    required
                    value={toRole}
                    onChange={(e) => setToRole(e.target.value)}
                    placeholder="e.g. Investment Banking, Law, Product Manager"
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="guide-years-earlier" className="font-medium text-muted">
                    Years in earlier role (min 2 yrs)
                  </label>
                  <input
                    id="guide-years-earlier"
                    type="number"
                    min={0}
                    max={30}
                    value={yearsEarlierRole}
                    onChange={(e) => setYearsEarlierRole(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="guide-years-current" className="font-medium text-muted">
                    Years in current role (min 1 yr)
                  </label>
                  <input
                    id="guide-years-current"
                    type="number"
                    min={0}
                    max={30}
                    value={yearsCurrentRole}
                    onChange={(e) => setYearsCurrentRole(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="guide-how-long" className="font-medium text-muted">
                    How long the move took
                  </label>
                  <input
                    id="guide-how-long"
                    type="text"
                    required
                    value={howLongItTook}
                    onChange={(e) => setHowLongItTook(e.target.value)}
                    placeholder="e.g. 8 months"
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="guide-industry" className="font-medium text-muted">
                    Industry / Field
                  </label>
                  <input
                    id="guide-industry"
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. Law, FinTech, Corporate L&D"
                    className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="guide-story" className="font-medium text-muted">
                    Your move, in your words
                  </label>
                  <textarea
                    id="guide-story"
                    rows={3}
                    required
                    value={storyInWords}
                    onChange={(e) => setStoryInWords(e.target.value)}
                    placeholder="How did you make the switch from your earlier role into your current role?"
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-bg text-ink text-sm resize-none"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="guide-differently" className="font-medium text-muted">
                    What you&apos;d do differently
                  </label>
                  <textarea
                    id="guide-differently"
                    rows={2}
                    required
                    value={whatDoDifferently}
                    onChange={(e) => setWhatDoDifferently(e.target.value)}
                    placeholder="What do you wish you had skipped or started earlier?"
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-bg text-ink text-sm resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <label className="flex items-start gap-2.5 cursor-pointer text-sm">
                <input
                  type="checkbox"
                  required
                  checked={commitmentConfirmed}
                  onChange={(e) => setCommitmentConfirmed(e.target.checked)}
                  className="mt-0.5 rounded border-border text-primary"
                />
                <span className="text-ink">
                  <strong>I confirm the Career Guide commitment:</strong> 30 minutes a week for four weeks, guiding at most two career changers at a time.
                </span>
              </label>
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-border">
              <Link to="/" className="text-sm text-muted hover:text-ink">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting || !commitmentConfirmed}
                className="px-6 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Career Guide application'}
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="text-center text-sm text-muted py-4">
        Career Guides never solicit business or sell courses. Every session is peer mentorship.
      </footer>
    </div>
  );
};
