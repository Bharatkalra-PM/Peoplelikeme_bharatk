import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { InitialsAvatar } from '../../components/InitialsAvatar';
import { DatabaseRecords } from '../DatabaseRecords';
import { AdminPilot } from './AdminPilot';
import {
  Shield,
  ShieldAlert,
  Check,
  X,
  UserCheck,
  AlertTriangle,
  FileText,
  HelpCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export const AdminHub: React.FC = () => {
  const {
    currentUser,
    switchUser,
    guideApplications,
    approveGuideApplication,
    rejectGuideApplication,
    askMoreGuideApplication,
    reportsList,
    resolveReport,
  } = useApp();

  if (currentUser?.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto py-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-surface border border-border text-danger mx-auto flex items-center justify-center">
          <Shield className="w-6 h-6" />
        </div>
        <h1 className="text-[28px] font-semibold text-ink">
          Admin access required
        </h1>
        <p className="text-sm text-muted">
          The `/admin` moderation queue is restricted to users with the Admin role.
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

  const activeReports = reportsList.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            <Shield className="w-4 h-4" />
            <span>Internal Moderation &amp; Pilot Hub</span>
          </div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink mt-1">
            Admin Dashboard &amp; Pilot Go/No-Go
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Track 4-week pilot Go/No-Go measures, Month 2 price test, pilot moves, OTP skipped accounts, and Career Guide approvals.
          </p>
        </div>

        <Link
          to="/admin/pilot"
          className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-medium"
        >
          Open Dedicated Pilot Page
        </Link>
      </div>

      <AdminPilot embedded />

      <DatabaseRecords embedded />

      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-base font-semibold text-ink flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-primary" />
            <span>Career Guide Applications ({guideApplications.length})</span>
          </h2>
          <span className="text-sm text-muted">
            Automatic checks: LinkedIn connected · Email verified · Move found (&ge;2y earlier, &ge;1y current)
          </span>
        </div>

        <div className="space-y-4">
          {guideApplications.map((app) => {
            const nameParts = app.full_name.split(' ');
            const firstName = nameParts[0] || 'Guide';
            const lastInitial = nameParts.length > 1 ? `${nameParts[1][0]}.` : 'G.';

            const statusBadge =
              app.status === 'approved'
                ? 'bg-bg border border-border text-success'
                : app.status === 'needs_more_info'
                ? 'bg-bg border border-border text-warning'
                : app.status === 'rejected'
                ? 'bg-bg border border-border text-danger'
                : 'bg-primary-soft text-primary';

            const statusText =
              app.status === 'approved'
                ? 'Approved'
                : app.status === 'needs_more_info'
                ? 'We need a little more'
                : app.status === 'rejected'
                ? 'Rejected'
                : 'Under review';

            return (
              <div
                key={app.id}
                data-testid={`admin-application-${app.id}`}
                className="bg-surface border border-border rounded-xl p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <InitialsAvatar firstName={firstName} lastInitial={lastInitial} size="md" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-semibold text-ink">
                          {app.full_name}
                        </h3>
                        <span className="text-sm text-muted">
                          ({app.email} · {app.city})
                        </span>
                      </div>
                      <p className="text-sm font-medium text-ink mt-0.5">
                        {app.from_role} ({app.years_in_earlier_role} yrs) → {app.to_role} ({app.years_in_current_role} yrs) · Took {app.how_long_it_took}
                      </p>
                    </div>
                  </div>

                  <span
                    data-testid={`admin-app-status-${app.id}`}
                    className={`text-sm font-medium px-3 py-1 rounded-full ${statusBadge}`}
                  >
                    {statusText}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-bg border border-border text-sm">
                  <div className="flex items-center gap-2">
                    {(app.checks?.linkedin_connected ?? (app as any).linkedin_connected) ? (
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-danger shrink-0" />
                    )}
                    <span className="font-medium text-ink">
                      LinkedIn: {(app.checks?.linkedin_connected ?? (app as any).linkedin_connected) ? 'Yes' : 'No'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {(app.checks?.email_verified ?? (app as any).work_email_verified) ? (
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-danger shrink-0" />
                    )}
                    <span className="font-medium text-ink">
                      Email verified: {(app.checks?.email_verified ?? (app as any).work_email_verified) ? 'Yes' : 'No'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {(app.checks?.move_found ?? (app as any).move_found_check) ? (
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
                    )}
                    <span className="font-medium text-ink">
                      Move found: {(app.checks?.move_found ?? (app as any).move_found_check) ? 'Verified (≥2y / ≥1y)' : 'Flagged (<2y or <1y)'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-bg border border-border space-y-1.5">
                    <span className="text-muted font-medium block">
                      Your move, in your words
                    </span>
                    <p className="text-ink leading-relaxed">
                      &ldquo;{(app.story ?? (app as any).story_in_words)}&rdquo;
                    </p>
                    <p className="text-muted pt-1">
                      <strong className="text-ink">What they&apos;d do differently:</strong> {(app.what_would_do_differently ?? (app as any).what_do_differently)}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-bg border border-border space-y-1.5">
                    <span className="text-muted font-medium flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      <span>Uploaded CV ({app.cv_file_name})</span>
                    </span>
                    <p className="text-ink leading-relaxed">
                      {(app.cv_text ?? (app as any).cv_text_summary)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-end gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => approveGuideApplication(app.id)}
                    className="px-4 py-2 rounded-xl border border-primary bg-primary-soft text-primary text-sm font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      askMoreGuideApplication(
                        app.id,
                        'Please share a little more detail on your current role responsibilities and CV dates.'
                      )
                    }
                    className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Ask for more</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => rejectGuideApplication(app.id)}
                    className="px-4 py-2 rounded-xl border border-danger/40 hover:bg-bg text-sm font-medium text-danger flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-danger" />
            <span>Community Reports ({activeReports.length})</span>
          </h2>
          <span className="text-sm text-muted">
            Reported accounts are automatically paused pending review
          </span>
        </div>

        {activeReports.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-6 text-center text-sm text-muted">
            No pending community reports.
          </div>
        ) : (
          <div className="space-y-3">
            {activeReports.map((rep) => (
              <div
                key={rep.id}
                className="bg-surface border border-border rounded-xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-bg border border-danger/40 text-danger">
                    {rep.reason}
                  </span>
                  <span className="text-sm text-muted">
                    {new Date(rep.created_at).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-sm text-ink">
                  <strong>Reported Member:</strong> {rep.reported_name}
                </p>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, 'dismiss')}
                    className="px-4 py-1.5 rounded-xl border border-border bg-bg text-sm font-medium text-ink cursor-pointer"
                  >
                    Dismiss report
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, 'pause_user')}
                    className="px-4 py-1.5 rounded-xl bg-danger text-white text-sm font-medium cursor-pointer"
                  >
                    Confirm &amp; keep paused
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
