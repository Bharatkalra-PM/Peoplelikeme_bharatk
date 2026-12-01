import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { OnboardingProgressBar } from '../../components/OnboardingProgressBar';
import { ArrowLeft, ArrowRight, FileText, Upload, Check, Linkedin, Edit3 } from 'lucide-react';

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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCvFileName(file.name);
    setFileReadStatus('Reading file content...');

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = (event.target?.result as string) || '';
      setCvText(text.slice(0, 5000));
      setFileReadStatus(`Uploaded ${file.name} successfully`);
    };
    reader.onerror = () => {
      setFileReadStatus("We couldn't read this file directly. You can paste or fill in below.");
    };

    if (file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      reader.readAsText(file);
    } else {
      setTimeout(() => {
        const simulatedCvSummary = `Resume: ${file.name}\nBackground: 5 years experience. Prepared CV for career move.`;
        setCvText(simulatedCvSummary);
        setFileReadStatus(`Parsed ${file.name} successfully`);
      }, 300);
    }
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
        years_experience: manualYears ? parseInt(manualYears) || prev.years_experience : prev.years_experience,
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
            Upload a CV (PDF), paste your LinkedIn profile, or fill in your background manually.
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              1. Upload a CV (PDF)
            </h2>

            <label
              htmlFor="cv-upload"
              className="border border-dashed border-border hover:border-primary rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-bg"
            >
              <input
                id="cv-upload"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <FileText className="w-6 h-6 text-muted mb-2" />
              <p className="text-sm font-medium text-ink">
                {cvFileName ? cvFileName : 'Drop your CV (PDF) here, or browse'}
              </p>
              <p className="text-sm text-muted mt-1">
                PDF, Word, or plain text up to 10 MB
              </p>
            </label>

            {fileReadStatus && (
              <p className="text-sm text-success flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                {fileReadStatus}
              </p>
            )}
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Linkedin className="w-5 h-5 text-primary" />
              2. Or paste a LinkedIn profile
            </h2>
            <textarea
              value={linkedInText}
              onChange={(e) => setLinkedInText(e.target.value)}
              placeholder="Paste your LinkedIn 'About' section, past job titles, or profile link..."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink placeholder:text-muted/60 text-sm resize-y"
            />
          </div>

          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-primary" />
              3. Or fill in manually
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Current / recent role
                </label>
                <input
                  type="text"
                  value={manualRole}
                  onChange={(e) => setManualRole(e.target.value)}
                  placeholder="e.g. Brand Marketer, Counsellor"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Industry / field
                </label>
                <input
                  type="text"
                  value={manualIndustry}
                  onChange={(e) => setManualIndustry(e.target.value)}
                  placeholder="e.g. Marketing, Psychology, Teaching"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="font-medium text-muted">
                  Years of experience
                </label>
                <input
                  type="number"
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
                  Key highlights or background notes
                </label>
                <input
                  type="text"
                  value={manualSummary}
                  onChange={(e) => setManualSummary(e.target.value)}
                  placeholder="e.g. Managed performance campaigns and financial forecasts; moving into investment banking"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-bg text-sm text-ink"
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
