import React, { useState } from 'react';
import { X, Check, MessageSquare } from 'lucide-react';
import { StatusHistoryEntry } from '../types';

export interface Layer3DetailItem {
  id: string;
  kind: 'milestone' | 'goal';
  title: string;
  description: string;
  targetWeek: number;
  isDone: boolean;
  statusLabel: string;
  guideNote?: string;
  statusHistory: StatusHistoryEntry[];
}

interface ItemDetailModalProps {
  item: Layer3DetailItem | null;
  guideName: string;
  onClose: () => void;
  onMarkDone: (item: Layer3DetailItem) => void;
  onAskGuide: (itemTitle: string) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  guideName,
  onClose,
  onMarkDone,
  onAskGuide,
}) => {
  const [addedToAgenda, setAddedToAgenda] = useState(false);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      data-testid="layer3-detail-modal"
    >
      <div className="w-full max-w-lg bg-bg border border-border rounded-[12px] p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
          <div className="space-y-1">
            <span className="text-[14px] font-medium text-muted">
              {item.kind === 'milestone' ? 'Milestone' : 'Weekly goal'} · Target Week {item.targetWeek} of 4
            </span>
            <h2 className="text-[20px] font-semibold text-ink">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="p-1.5 rounded-[8px] border border-border text-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <span className="text-[14px] font-medium text-muted">Description</span>
          <p className="text-[16px] text-ink">
            {item.description || 'Agreed focus item for your 4-week pilot plan.'}
          </p>
        </div>

        {/* Career Guide's notes or comments */}
        <div className="p-4 rounded-[12px] bg-surface border border-border space-y-1">
          <span className="text-[14px] font-medium text-ink">
            {guideName}&apos;s note
          </span>
          <p className="text-[14px] text-muted">
            {item.guideNote || `Review progress and blockers together during your weekly 30-minute call with ${guideName}.`}
          </p>
        </div>

        {/* Status History */}
        <div className="space-y-2">
          <span className="text-[14px] font-medium text-muted block">Status history</span>
          <ul className="space-y-1.5 text-[14px]">
            {(item.statusHistory.length > 0
              ? item.statusHistory
              : [{ status: `Current status: ${item.statusLabel}`, changed_at: new Date().toISOString() }]
            ).map((entry, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between py-1.5 px-3 rounded-[8px] bg-surface border border-border"
              >
                <span className="text-ink">{entry.status}</span>
                <span className="text-muted">
                  {new Date(entry.changed_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Layer 3 Actions: 1 primary button ("Mark done") + 1 outlined button ("Ask my guide about this") */}
        <div className="pt-3 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            data-testid="detail-ask-guide-btn"
            onClick={() => {
              onAskGuide(item.title);
              setAddedToAgenda(true);
            }}
            className="px-4 py-2.5 rounded-[12px] border border-border bg-bg hover:bg-surface text-ink text-[14px] font-medium flex items-center justify-center gap-2"
          >
            <MessageSquare className="w-5 h-5 text-primary" />
            <span>
              {addedToAgenda ? 'Added to next call agenda' : 'Ask my guide about this'}
            </span>
          </button>

          <button
            type="button"
            data-testid="detail-mark-done-btn"
            onClick={() => {
              onMarkDone(item);
              onClose();
            }}
            className="px-5 py-2.5 rounded-[12px] bg-primary text-white dark:text-[#0F0E14] text-[14px] font-semibold flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5" />
            <span>{item.isDone ? 'Completed' : 'Mark done'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
