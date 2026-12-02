import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { OnboardingProgressBar } from '../../components/OnboardingProgressBar';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Upload,
  Check,
  Linkedin,
  Edit3,
  Sparkles,
  Loader2,
} from 'lucide-react';

function extractReadableTextFromBinary(raw: string): string {
  // Pull printable ASCII sentences/lines from PDF or DOCX text streams when possible
  const matches = raw.match(/[A-Za-z0-9][A-Za-z0-9 ,.&()/@:+-]{12,}/g) || [];
  const filtered = matches.filter(
    (m) =>
      !/^(obj|endobj|stream|endstream|xref|trailer|PDF-|FlateDecode|FontDescriptor)/i.test(
        m.trim()
      )
  );
  return filtered.slice(0, 60).join('\n').slice(0, 4500);
}

export const Background: React.FC = () => {
  const { backgroundInfo, setBackgroundInfo, setDetailChips } = useApp();
  const navigate = useNavigate();

  const [cvFileName, setCvFileName] = useState(backgroundInfo.cvFileName || '');
  const [cvText, setCvText] = useState(backgroundInfo.cvText || '');
  const [linkedInText, setLinkedInText] = useState(backgroundInfo.linkedInText || '');
  const [manualRole, setManualRole] = useState(backgroundInfo.manualRole || '');
  const [manualIndustry, setManualIndustry] = useState(backgroundInfo.manualIndustry || '');
  const [manualYears, setManualYears] = useState(backgroundInfo.manualYears || '');
  const [manualSummary, setManualSummary] = useState(backgroundInfo.manualSummary || '');
  const [fileReadStatus, setFileReadStatus] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedBanner, setExtractedBanner] = useState<string | null>(null);

  const runExtraction = async (
    nextCvText: string,
    nextCvFileName: string,
    nextLinkedInText: string
  ) => {
    if (!nextCvText.trim() && !nextCvFileName.trim() && !nextLinkedInText.trim()) return;
    setExtracting(true);
    setExtractedBanner(null);
    try {
      const res = await fetch('/api/extract-background', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cvText: nextCvText,
          cvFileName: nextCvFileName,
          linkedInText: nextLinkedInText,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const ext = data.extracted || {};
        if (ext.role) setManualRole(ext.role);
        if (ext.industry) setManualIndustry(ext.industry);
        if (ext.years) setManualYears(String(ext.years));
        if (ext.summary) setManualSummary(ext.summary);
        setExtractedBanner(
          'Extracted details from your CV / LinkedIn into the editable profile summary below. Review or update anything before continuing.'
        );
      }
    } catch {
      // Client-side fallback if offline
      const combined = `${nextCvText} ${nextLinkedInText}`;
      const yrs = combined.match(/(\d{1,2})\+?\s*(?:years?|yrs?)/i)?.[1] || '4';
      if (!manualYears) setManualYears(yrs);
      if (!manualSummary) {
        setManualSummary(
          combined.trim().slice(0, 220) ||
            `Background uploaded (${nextCvFileName || 'LinkedIn profile'}).`
        );
      }
      setExtractedBanner(
        'Prefilled editable summary from your uploaded details. Feel free to refine below.'
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCvFileName(file.name);
    setFileReadStatus('Reading & extracting details from your CV...');

    const reader = new FileReader();
    reader.onload = async (event) => {
      const raw = (event.target?.result as string) || '';
      const isPlain =
        file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md');
      const extractedText = isPlain
        ? raw.slice(0, 5000)
        : extractReadableTextFromBinary(raw) || `Uploaded CV: ${file.name}`;
      setCvText(extractedText);
      setFileReadStatus(`Uploaded ${file.name} — details extracted below`);
      await runExtraction(extractedText, file.name, linkedInText);
    };
    reader.onerror = () => {
      setFileReadStatus("We couldn't read this file directly. Paste text or fill in below.");
    };

    reader.readAsText(file);
  };

  const handleContinue = () => {
    const combinedCv = [
      cvText,
      manualRole ? `Role: ${manualRole}` : '',
      manualIndustry ? `Industry: ${manualIndustry}` : '',
      manualYears ? `Experience: ${manualYears} years` : '',
      manualSummary ? `Summary: ${manualSummary}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setBackgroundInfo({
      cvFileName,
      cvText: combinedCv,
      linkedInText,
      manualRole,
      manualIndustry,
      manualYears,
      manualSummary,
    });

    if (manualRole || manualIndustry || manualYears) {
      setDetailChips((prev) => ({
        ...prev,
        from_role: manualRole || prev.from_role,
        from_field: manualIndustry || prev.from_field,
        years_experience: manualYears
          ? parseInt(manualYears, 10) || prev.years_experience
          : prev.years_experience,
      }));
    }

    navigate('/onboarding/details');
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <OnboardingProgressBar step={2} label="Your background" />

        <div className="space-y-2">
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Your background
          </h1>
          <p className="text-base text-muted">
            Upload your CV or paste your LinkedIn profile — we&apos;ll extract your role, experience, and an editable summary automatically.
          </p>
        </div>

        <div className="space-y-4">
          {/* 1. CV Upload */}
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              1. Upload a CV (PDF / DOCX / TXT)
            </h2>

            <label
              htmlFor="cv-upload"
              className="border border-dashed border-border hover:border-primary rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-bg"
            >
              <input
                id="cv-upload"
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md"
                onChange={handleFileUpload}
                className="hidden"
              />
              <FileText className="w-6 h-6 text-primary mb-2" />
              <p className="text-sm font-medium text-ink">
                {cvFileName ? cvFileName : 'Drop your CV here, or browse'}
              </p>
              <p className="text-sm text-muted mt-1">
                PDF, Word, or plain text · Auto-extracts role, industry &amp; summary
              </p>
            </label>

            {fileReadStatus && (
              <p className="text-sm text-accent font-medium flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                {fileReadStatus}
              </p>
            )}
          </div>

          {/* 2. LinkedIn Paste + Extract Button */}
          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-base font-semibold text-ink flex items-center gap-2">
                <Linkedin className="w-5 h-5 text-accent" />
                2. Or paste your LinkedIn profile / About text
              </h2>
              <button
                type="button"
                data-testid="extract-background-btn"
                disabled={extracting || (!cvText.trim() && !cvFileName && !linkedInText.trim())}
                onClick={() => runExtraction(cvText, cvFileName, linkedInText)}
                className="px-3.5 py-1.5 rounded-xl bg-accent-soft border border-accent/30 text-accent text-sm font-medium flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {extracting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Extract into profile</span>
                  </>
                )}
              </button>
            </div>

            <textarea
              data-testid="linkedin-paste-input"
              value={linkedInText}
              onChange={(e) => setLinkedInText(e.target.value)}
              placeholder="Paste your LinkedIn 'About' section, past job titles, or profile link (e.g. 5 years in Brand Marketing leading consumer launches)..."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink placeholder:text-muted/60 text-sm resize-y"
            />
          </div>

          {/* 3. Pre-filled Editable Summary & Fields */}
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-base font-semibold text-ink flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-primary" />
                3. Extracted &amp; Editable Profile Summary
              </h2>
              <span className="text-sm text-muted">Edit any field anytime</span>
            </div>

            {extractedBanner && (
              <div
                data-testid="background-extracted-banner"
                className="p-3.5 rounded-xl bg-accent-soft border border-accent/30 text-sm text-accent flex items-start gap-2"
              >
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{extractedBanner}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="space-y-1">
                <label className="font-medium text-muted">Current / recent role</label>
                <input
                  type="text"
                  data-testid="bg-role-input"
                  value={manualRole}
                  onChange={(e) => setManualRole(e.target.value)}
                  placeholder="e.g. Brand Marketer, Counsellor"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-muted">Industry / field</label>
                <input
                  type="text"
                  data-testid="bg-industry-input"
                  value={manualIndustry}
                  onChange={(e) => setManualIndustry(e.target.value)}
                  placeholder="e.g. Marketing, Psychology, Teaching"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-muted">Years of experience</label>
                <input
                  type="number"
                  data-testid="bg-years-input"
                  min={0}
                  max={45}
                  value={manualYears}
                  onChange={(e) => setManualYears(e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>
              <div className="space-y-1 sm:col-span-3">
                <label className="font-medium text-muted">
                  Pre-filled summary (editable)
                </label>
                <textarea
                  rows={2}
                  data-testid="bg-summary-input"
                  value={manualSummary}
                  onChange={(e) => setManualSummary(e.target.value)}
                  placeholder="Auto-filled from your CV or LinkedIn — or type a 1–2 line summary of your experience."
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink resize-y"
                />
              </div>
            </div>
          </div>

          <p className="text-sm text-muted">
            Privacy guarantee: We never share your CV, employer history, or full name with anyone until you explicitly decide to share it.
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => navigate('/onboarding/story')}
            className="px-4 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="px-6 py-3 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-2 transition-opacity cursor-pointer"
          >
            <span>Next: A few details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
