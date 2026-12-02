import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { InitialsAvatar } from './InitialsAvatar';
import { MessageCircle, X, Send, Clock } from 'lucide-react';

export const GuideChatDrawer: React.FC = () => {
  const { currentUser, currentRhythm, guidesList, guideMessages, sendGuideMessage } = useApp();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [justSent, setJustSent] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, guideMessages.length]);

  if (!currentUser || currentUser.role === 'admin') return null;

  const isGuide = currentUser.role === 'guide';
  const matchedGuide =
    guidesList.find((g) => g.profile.id === currentRhythm?.guide_id)?.profile ||
    guidesList[0].profile;
  const partnerName = isGuide
    ? 'Bharat K.'
    : `${matchedGuide.first_name} ${matchedGuide.last_initial}`;
  const partnerFirst = isGuide ? 'Bharat' : matchedGuide.first_name;
  const partnerInit = isGuide ? 'K.' : matchedGuide.last_initial;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendGuideMessage(draft.trim());
    setDraft('');
    setJustSent(true);
    setTimeout(() => setJustSent(false), 3500);
  };

  return (
    <>
      {/* Floating Async Chat Button */}
      <button
        type="button"
        data-testid="floating-guide-chat-btn"
        onClick={() => setOpen(true)}
        aria-label={`Chat with ${partnerName}`}
        className="fixed bottom-20 md:bottom-6 right-5 z-40 px-4 py-3 rounded-full bg-primary text-white shadow-sm hover:opacity-95 transition-opacity flex items-center gap-2 text-sm font-medium cursor-pointer"
      >
        <MessageCircle className="w-5 h-5" />
        <span>{isGuide ? `Chat with ${partnerFirst}` : `Ping ${partnerFirst}`}</span>
      </button>

      {/* Slide-Over Async Chat Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/35"
          role="dialog"
          aria-modal="true"
          aria-label={`Chat with ${partnerName}`}
          data-testid="guide-chat-drawer"
        >
          <div className="w-full max-w-md bg-bg border-l border-border h-full flex flex-col justify-between shadow-sm">
            {/* Drawer Header */}
            <div className="p-4 border-b border-border bg-surface flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <InitialsAvatar firstName={partnerFirst} lastInitial={partnerInit} size="md" />
                <div className="min-w-0">
                  <p className="text-base font-semibold text-ink truncate">{partnerName}</p>
                  <p className="text-sm text-accent font-medium truncate">
                    {isGuide ? 'Your Career Changer · Async chat' : 'Your Career Guide · Replies async'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-lg border border-border bg-bg text-muted hover:text-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Async Expectation Banner (Soft Mist Teal) */}
            <div className="px-4 py-2.5 bg-accent-soft border-b border-border text-sm text-accent flex items-center gap-2">
              <Clock className="w-4 h-4 shrink-0" />
              <span>
                {isGuide
                  ? 'Reply whenever you get a chance — no pressure for instant responses.'
                  : `Ping ${partnerFirst} anytime between calls — they'll reply whenever they get a chance.`}
              </span>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {guideMessages.map((msg) => {
                const isMine =
                  (isGuide && msg.sender === 'guide') ||
                  (!isGuide && msg.sender === 'switcher');
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        isMine
                          ? 'bg-primary text-white'
                          : 'bg-surface border border-border text-ink'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className="text-[12px] text-muted mt-1 px-1">
                      {msg.senderName} ·{' '}
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                );
              })}

              {justSent && (
                <p className="text-sm text-accent text-center pt-1">
                  Ping sent — {partnerFirst} will reply when they get a chance.
                </p>
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form onSubmit={handleSend} className="p-4 border-t border-border bg-surface flex items-center gap-2">
              <input
                type="text"
                data-testid="guide-chat-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write a quick note to ${partnerFirst}...`}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-bg text-sm text-ink"
              />
              <button
                type="submit"
                data-testid="guide-chat-send-btn"
                disabled={!draft.trim()}
                className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-medium flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
