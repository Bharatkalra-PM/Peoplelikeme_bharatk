import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { InitialsAvatar } from '../../components/InitialsAvatar';
import { ArrowLeft, Send, HeartHandshake, Check } from 'lucide-react';

export const ReachOut: React.FC = () => {
  const { promptId } = useParams<{ promptId: string }>();
  const { reachOutPrompts, sendPersonalReachOut } = useApp();
  const navigate = useNavigate();

  const [message, setMessage] = useState('');
  const [sentToast, setSentToast] = useState(false);

  const prompt = reachOutPrompts.find((p) => p.id === promptId);

  const reasonExplanation =
    prompt?.reason === 'few_goals_two_weeks'
      ? 'Fewer than half of weekly goals were completed in each of the last two weeks.'
      : 'No goal updates in the last 7 days.';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !message.trim()) return;
    sendPersonalReachOut(prompt.id, message.trim());
    setSentToast(true);
    setTimeout(() => {
      navigate('/guide-home');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <Link
          to="/guide-home"
          className="text-sm text-muted hover:text-ink flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Career Guide Space</span>
        </Link>
        <span className="text-sm font-medium text-muted">
          Personal Reach Out
        </span>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6 max-w-xl mx-auto">
        <div className="flex items-center gap-3">
          <InitialsAvatar
            firstName={prompt?.subject_name || 'Bharat'}
            lastInitial={prompt?.subject_initial || 'K.'}
            size="lg"
          />
          <div>
            <h1 className="text-[20px] font-semibold text-ink">
              Check in with {prompt?.subject_name || 'Bharat'} {prompt?.subject_initial || 'K.'}
            </h1>
            <p className="text-sm text-muted">
              {prompt?.move_line || 'Operations Lead → Product Manager'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-bg border border-border space-y-1 text-sm">
          <span className="font-medium text-primary flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4" />
            <span>Why we flagged this check-in</span>
          </span>
          <p className="text-ink">{reasonExplanation}</p>
        </div>

        <p className="text-sm text-muted">
          People Like Me never sends automated check-ins on anyone&apos;s behalf. Send a genuine, low-pressure note to see how they&apos;re doing.
        </p>

        {sentToast ? (
          <div className="py-8 text-center space-y-2">
            <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary mx-auto flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-base font-semibold text-ink">
              Message sent to {prompt?.subject_name || 'Bharat'}
            </p>
            <p className="text-sm text-muted">
              Returning to your Career Guide Space...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-ink">
                Your personal message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                required
                placeholder="Hey, noticed your goals slowed down a bit this week. Completely normal when switching careers. How are you feeling about the plan?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-bg text-ink text-sm resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Link
                to="/guide-home"
                className="px-5 py-2.5 rounded-xl border border-border bg-bg hover:bg-surface text-sm font-medium text-ink"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-primary hover:opacity-95 text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <span>Send check-in</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
