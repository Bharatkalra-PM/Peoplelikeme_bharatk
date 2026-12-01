import React, { useState } from 'react';
import { X, Check, MessageSquare, ShieldCheck, Circle, Clock } from 'lucide-react';
import { GoalStatus, Milestone, Goal, StatusHistoryEntry } from '../types';

export interface StatusMeta {
  code: GoalStatus;
  badge: string;
  shortMeaning: string;
  pillClasses: string;
}

export function getStatusMeta(status: GoalStatus): StatusMeta {
  switch (status) {
    case 'done_reviewed':
      return {
        code: 'done_reviewed',
        badge: 'Done & reviewed',
        shortMeaning: 'Completed by you & reviewed by Career Guide',
        pillClasses: 'bg-primary-soft border-primary/40 text-primary',
      };
    case 'done':
      return {
        code: 'done',
        badge: 'Done (by you)',
        shortMeaning: 'Completed by you · Awaiting Career Guide review',
        pillClasses: 'bg-bg border-success/40 text-success',
      };
    case 'partly':
      return {
        code: 'partly',
        badge: 'Partially done',
        shortMeaning: 'Started by you · Work in progress',
        pillClasses: 'bg-bg border-warning/40 text-warning',
      };
    default:
      return {
        code: 'not_yet',
        badge: 'Not yet',
        shortMeaning: 'Yet to start',
        pillClasses: 'bg-bg border-border text-muted',
      };
  }
}

export function resolveMilestoneStatus(ms: Milestone): GoalStatus {
  if (ms.status) return ms.status;
  if (ms.completed && ms.reviewed_by_guide) return 'done_reviewed';
  if (ms.completed) return 'done';
  return 'not_yet';
}

export function resolveGoalStatus(goal: Goal): GoalStatus {
  if (goal.status === 'done' && goal.reviewed_by_guide) return 'done_reviewed';
  return goal.status || 'not_yet';
}

export interface Layer3DetailItem {
  id: string;
  kind: 'milestone' | 'goal';
  title: string;
  description: string;
  targetWeek: number;
  status: GoalStatus;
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
  onChangeStatus?: (item: Layer3DetailItem, nextStatus: GoalStatus) => void;
  onAskGuide: (itemTitle: string) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  guideName,
  onClose,
  onMarkDone,
  onChangeStatus,
  onAskGuide,
}) => {
  const [addedToAgenda, setAddedToAgenda] = useState(false);

  if (!item) return null;

  const meta = getStatusMeta(item.status);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40"
      role="dialog"
      aria-modal="true"
      data-testid="layer3-detail-modal"
    >
      <div className="w-full max-w-lg bg-bg border border-border rounded-[12px] p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
          <div className="space-y-1">
            <span className="text-[14px] font-medium text-primary">
              {item.kind === 'milestone'
                ? 'Milestone (4-Week Outcome Checkpoint)'
                : 'Weekly Goal (Your Action Step)'}{' '}
              · Week {item.targetWeek} of 4
            </span>
            <h2 className="text-[20px] font-semibold text-ink">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="p-1.5 rounded-[8px] border border-border text-muted hover:text-ink cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Status Banner with Plain Explanation */}
        <div className="p-3.5 rounded-[12px] bg-surface border border-border flex items-center justify-between gap-3 flex-wrap">
          <div className="space-y-0.5">
            <span className="text-[14px] font-semibold text-ink block">{meta.badge}</span>
            <span className="text-[14px] text-muted block">{meta.shortMeaning}</span>
          </div>
          <span className={`px-3 py-1 rounded-full border text-[14px] font-medium ${meta.pillClasses}`}>
            {meta.badge}
          </span>
        </div>

        {/* Quick Status Picker */}
        {onChangeStatus && (
          <div className="space-y-2">
            <span className="text-[14px] font-medium text-muted block">Update your progress</span>
            <div className="grid grid-cols-3 gap-2 text-[14px]">
              {(
                [
                  { code: 'not_yet', label: 'Not yet', sub: 'Yet to start', icon: Circle },
                  { code: 'partly', label: 'Partially done', sub: 'In progress', icon: Clock },
                  { code: 'done', label: 'Done (by you)', sub: 'Ready for review', icon: Check },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = item.status === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeStatus(item, opt.code)}
                    className={`p-2.5 rounded-[12px] border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-bg border-border text-ink hover:bg-surface'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-medium">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{opt.label}</span>
                    </div>
                    <span className="text-muted block mt-0.5">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
            {item.status === 'done_reviewed' && (
              <p className="text-[14px] text-primary flex items-center gap-1.5 pt-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Reviewed and signed off by {guideName}.</span>
              </p>
            )}
          </div>
        )}

        {/* Description */}
        <div className="space-y-1">
          <span className="text-[14px] font-medium text-muted">Description</span>
          <p className="text-[16px] text-ink">
            {item.description || 'Agreed item for your 4-week pilot plan.'}
          </p>
        </div>

        {/* Career Guide's notes */}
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
              : [{ status: `${meta.badge} — ${meta.shortMeaning}`, changed_at: new Date().toISOString() }]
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

        <div className="pt-3 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            data-testid="detail-ask-guide-btn"
            onClick={() => {
              onAskGuide(item.title);
              setAddedToAgenda(true);
            }}
            className="px-4 py-2.5 rounded-[12px] border border-border bg-bg hover:bg-surface text-ink text-[14px] font-medium flex items-center justify-center gap-2 cursor-pointer"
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
            className="px-5 py-2.5 rounded-[12px] bg-primary text-white text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-5 h-5" />
            <span>{item.isDone ? 'Completed by you' : 'Mark done (by you)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
