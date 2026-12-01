import React from 'react';
import { BrandMark } from './BrandMark';

interface OnboardingProgressBarProps {
  step: 1 | 2 | 3 | 4;
  label: string;
}

export const OnboardingProgressBar: React.FC<OnboardingProgressBarProps> = ({
  step,
  label,
}) => {
  const pct = (step / 4) * 100;

  return (
    <header className="space-y-3 pb-4 border-b border-border">
      <div className="flex items-center justify-between">
        <BrandMark />
        <span className="text-sm font-medium text-muted">
          Step {step} of 4 · {label}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={4}
        aria-label={`Onboarding step ${step} of 4`}
        className="w-full h-1.5 bg-surface border border-border rounded-full overflow-hidden"
      >
        <div
          className="h-full bg-primary transition-all duration-300 rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
    </header>
  );
};
