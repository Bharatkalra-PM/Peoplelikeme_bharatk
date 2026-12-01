import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ApiKeysInfoModal } from '../components/ApiKeysInfoModal';
import { isPodsEnabled } from '../lib/pilotConfig';
import {
  Shield,
  Download,
  Trash2,
  Check,
} from 'lucide-react';

export const Settings: React.FC = () => {
  const {
    currentUser,
    updateContactSettings,
    exportDataJson,
    deleteAccount,
  } = useApp();

  const podsEnabled = isPodsEnabled();
  const [shareGuide, setShareGuide] = useState(currentUser?.share_contact_with_guide || false);
  const [sharePod, setSharePod] = useState(currentUser?.share_contact_with_pod || false);
  const [saveToast, setSaveToast] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showApiKeysModal, setShowApiKeysModal] = useState(false);

  const handleSavePrivacy = () => {
    updateContactSettings(shareGuide, sharePod);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleDownload = () => {
    const jsonStr = exportDataJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `people-like-me-data-${currentUser?.id || 'archive'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Privacy &amp; Account Settings
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Privacy by default. You control who sees your contact details.
          </p>
        </div>
      </div>

      <ApiKeysInfoModal isOpen={showApiKeysModal} onClose={() => setShowApiKeysModal(false)} />

      <section className="bg-surface border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          <h2 className="text-base font-semibold text-ink">
            Contact Details Visibility
          </h2>
        </div>
        <p className="text-sm text-muted">
          By default, Career Guides only see your first name and last initial. You can choose to share your email and full name.
        </p>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-bg cursor-pointer hover:border-primary/50">
            <div>
              <p className="text-sm font-medium text-ink">
                Share contact details with my Career Guide
              </p>
              <p className="text-sm text-muted">
                Allows your Career Guide to reach you via email for scheduling questions.
              </p>
            </div>
            <input
              type="checkbox"
              checked={shareGuide}
              onChange={(e) => setShareGuide(e.target.checked)}
              className="rounded border-border text-primary w-4 h-4"
            />
          </label>

          {podsEnabled && (
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-bg cursor-pointer hover:border-primary/50">
              <div>
                <p className="text-sm font-medium text-ink">
                  Share contact details with Pod members
                </p>
                <p className="text-sm text-muted">
                  Allows your pod peers to see your email address.
                </p>
              </div>
              <input
                type="checkbox"
                checked={sharePod}
                onChange={(e) => setSharePod(e.target.checked)}
                className="rounded border-border text-primary w-4 h-4"
              />
            </label>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          {saveToast ? (
            <span className="text-sm text-success flex items-center gap-1 font-medium">
              <Check className="w-4 h-4" />
              Settings saved
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={handleSavePrivacy}
            className="px-5 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium transition-opacity cursor-pointer"
          >
            Save preferences
          </button>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-ink">
          Data Ownership &amp; Portability
        </h2>
        <p className="text-sm text-muted">
          Export your complete archive or permanently delete your account in accordance with data protection regulations.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleDownload}
            className="px-5 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download my data (JSON)</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-5 py-2.5 rounded-xl border border-danger/40 text-danger hover:bg-bg text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete account &amp; data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={deleteAccount}
                className="px-4 py-2 rounded-xl bg-danger text-white text-sm font-medium cursor-pointer"
              >
                Yes, delete everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="bg-surface border border-border rounded-xl p-6 space-y-3 text-sm">
        <h2 className="text-base font-semibold text-ink">
          Our Privacy Charter
        </h2>
        <div className="space-y-2 text-muted leading-relaxed">
          <p>
            · <strong className="text-ink">No data selling:</strong> We never sell, rent, or trade your personal data, job search stage, or story answers to employers, recruiters, or ad brokers.
          </p>
          <p>
            · <strong className="text-ink">Private buckets:</strong> CVs and uploaded background documents are stored in private encrypted storage, accessed only by you and the extraction service.
          </p>
          <p>
            · <strong className="text-ink">Human conversations:</strong> AI is restricted to drafting profile facts and summarizing shared move reasons. All messages, advice, and check-ins are written by real humans.
          </p>
          <p>
            · <strong className="text-ink">Compliance:</strong> Built following principles of the Digital Personal Data Protection Act (DPDPA) and GDPR.
          </p>
        </div>
      </section>
    </div>
  );
};
