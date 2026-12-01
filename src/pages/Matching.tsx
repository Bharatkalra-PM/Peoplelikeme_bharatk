import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { isPodsEnabled } from '../lib/pilotConfig';
import { Loader2 } from 'lucide-react';

export const Matching: React.FC = () => {
  const navigate = useNavigate();
  const podsEnabled = isPodsEnabled();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/guides');
    }, 900);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col justify-between p-6">
      <header className="max-w-2xl mx-auto w-full pt-4">
        <BrandMark />
      </header>

      <main className="max-w-md mx-auto w-full text-center space-y-6 py-12">
        <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>

        <div className="space-y-2">
          <h1 className="text-[28px] leading-tight font-semibold text-ink">
            Finding your Career Guide
          </h1>
          <p className="text-base text-muted">
            {podsEnabled
              ? 'Checking Career Guides who made your move and pods forming at your stage...'
              : 'Checking approved Career Guides who made your move 1 to 5 years ago...'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 pt-2">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="w-2 h-2 rounded-full bg-primary/70 animate-pulse delay-150" />
          <span className="w-2 h-2 rounded-full bg-primary/40 animate-pulse delay-300" />
        </div>
      </main>

      <footer className="text-center text-sm text-muted py-4">
        Matching uses strictly shared facts. No match scores or percentages are displayed.
      </footer>
    </div>
  );
};
