import React from 'react';
import { Key, CheckCircle, ExternalLink, X, Sparkles, Database, Mail } from 'lucide-react';

interface ApiKeysInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeysInfoModal: React.FC<ApiKeysInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40">
      <div
        className="w-full max-w-lg bg-bg text-ink border border-border rounded-xl p-6 shadow-sm max-h-[90vh] overflow-y-auto space-y-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-keys-title"
      >
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2 text-base font-semibold text-ink">
            <Key className="w-5 h-5 text-primary" />
            <span id="api-keys-title">APIs &amp; Keys Overview</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border text-muted hover:text-ink"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-muted leading-relaxed">
          Configuration overview for <strong className="text-ink">People Like Me</strong>.
        </p>

        <div className="space-y-3 text-sm">
          <div className="p-4 rounded-xl border border-border bg-surface space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">Google Sign-In &amp; Email OTP</span>
              <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-primary-soft text-primary">
                {googleClientId ? 'Configured' : 'Active'}
              </span>
            </div>
            <p className="text-muted">
              <strong className="text-ink">Env Variables:</strong>{' '}
              <code className="bg-bg px-1.5 py-0.5 rounded border border-border">VITE_GOOGLE_CLIENT_ID</code>,{' '}
              <code className="bg-bg px-1.5 py-0.5 rounded border border-border">DEMO_SKIP_OTP</code>
            </p>
            <p className="text-muted">
              Configure Google OAuth in{' '}
              <a
                href="https://console.cloud.google.com/apis/credentials"
                target="_blank"
                rel="noreferrer"
                className="text-primary underline inline-flex items-center gap-1"
              >
                Google Cloud Console <ExternalLink className="w-3 h-3" />
              </a>
              .
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border bg-surface space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-primary" />
                Gemini AI API
              </span>
              <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-bg border border-border text-success flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" />
                Server-side
              </span>
            </div>
            <p className="text-muted">
              <strong className="text-ink">Env Variable:</strong>{' '}
              <code className="bg-bg px-1.5 py-0.5 rounded border border-border">GEMINI_API_KEY</code>
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border bg-surface space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink flex items-center gap-1.5">
                <Database className="w-4 h-4 text-primary" />
                Supabase Auth &amp; Postgres
              </span>
              <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-primary-soft text-primary">
                OTP + RLS
              </span>
            </div>
            <p className="text-muted">
              <strong className="text-ink">Env Variables:</strong>{' '}
              <code className="bg-bg px-1.5 py-0.5 rounded border border-border">SUPABASE_URL</code>,{' '}
              <code className="bg-bg px-1.5 py-0.5 rounded border border-border">SUPABASE_SERVICE_ROLE_KEY</code>
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border bg-surface space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-primary" />
                Email &amp; Calendar (.ics)
              </span>
              <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-bg border border-border text-muted">
                Optional
              </span>
            </div>
            <p className="text-muted">
              Supports <code className="bg-bg px-1.5 py-0.5 rounded border border-border">RESEND_API_KEY</code> plus instant browser `.ics` downloads.
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-primary text-white text-sm font-medium cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
