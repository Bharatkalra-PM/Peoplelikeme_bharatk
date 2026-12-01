import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AlertCircle, HeartHandshake, ShieldAlert, X, Check } from 'lucide-react';

export const ReportModal: React.FC = () => {
  const { reportModalUser, setReportModalUser, submitReport } = useApp();
  const [reason, setReason] = useState('Unprofessional behaviour');
  const [details, setDetails] = useState('');
  const [showDistressResources, setShowDistressResources] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!reportModalUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport(reportModalUser.id, reportModalUser.name, reason, details);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setReportModalUser(null);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/40">
      <div
        className="w-full max-w-lg bg-bg text-ink border-t sm:border border-border rounded-t-xl sm:rounded-xl p-6 shadow-sm max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2 text-base font-semibold text-ink">
            <ShieldAlert className="w-5 h-5 text-danger" />
            <span id="report-modal-title">Report a concern</span>
          </div>
          <button
            onClick={() => setReportModalUser(null)}
            className="p-1.5 rounded-lg border border-border text-muted hover:text-ink"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary mx-auto flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <h3 className="text-[20px] font-semibold text-ink">Thank you for letting us know</h3>
            <p className="text-sm text-muted">
              We have paused interactions with {reportModalUser.name} while an administrator reviews your report.
            </p>
          </div>
        ) : showDistressResources ? (
          <div className="py-4 space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-surface border border-border text-sm">
              <HeartHandshake className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-ink">Need immediate emotional or mental health support?</p>
                <p className="text-sm mt-1 text-muted">
                  Career shifts can bring stress. Professional confidential listeners are available 24/7.
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="p-3 border border-border rounded-xl bg-surface">
                <p className="font-medium text-ink">India Tele-MANAS</p>
                <p className="text-muted">Toll-Free 24x7: 14416 or 1800-891-4416</p>
              </div>
              <div className="p-3 border border-border rounded-xl bg-surface">
                <p className="font-medium text-ink">UK Samaritans</p>
                <p className="text-muted">Call 116 123 (Free, 24/7)</p>
              </div>
              <div className="p-3 border border-border rounded-xl bg-surface">
                <p className="font-medium text-ink">US &amp; International Crisis Lifeline</p>
                <p className="text-muted">Call or text 988 (English &amp; Spanish)</p>
              </div>
            </div>

            <button
              onClick={() => setShowDistressResources(false)}
              className="w-full py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink"
            >
              Back to report
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="py-4 space-y-4 text-sm">
            <p className="text-muted">
              Reporting <span className="font-medium text-ink">{reportModalUser.name}</span>. This person will be paused until reviewed.
            </p>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-muted">Reason for report</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-bg text-ink"
              >
                <option value="Unprofessional behaviour">Unprofessional behaviour</option>
                <option value="Offensive or harmful language">Offensive or harmful language</option>
                <option value="Spam or commercial selling">Spam or commercial selling</option>
                <option value="Privacy or contact violation">Privacy or contact violation</option>
                <option value="Appears in serious personal distress">Appears in serious personal distress</option>
                <option value="Other concern">Other concern</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-muted">Details (optional)</label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                placeholder="What happened? Please share context to help our moderation team."
                className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-ink placeholder:text-muted/60 resize-none text-sm"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setShowDistressResources(true)}
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                <AlertCircle className="w-4 h-4" />
                Mental health resources
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportModalUser(null)}
                  className="px-4 py-2 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-danger text-white text-sm font-medium"
                >
                  Submit report
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
