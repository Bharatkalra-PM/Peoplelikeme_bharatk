import React from 'react';
import { SprintPlan } from '../types';

export type PlanPaceStatus = 'On track' | '1 behind' | 'Behind' | 'Ahead';

export function computePlanProgress(sprintPlan: SprintPlan | null, currentWeek: number) {
  const wk = Math.min(4, Math.max(1, currentWeek || 1));
  const milestones = sprintPlan?.milestones || [];
  const baselineWeeks =
    sprintPlan?.baseline?.milestone_target_weeks &&
    sprintPlan.baseline.milestone_target_weeks.length > 0
      ? sprintPlan.baseline.milestone_target_weeks
      : milestones.map((m) => Math.min(4, Math.max(1, m.week || 1)));

  const plannedCumulative = [1, 2, 3, 4].map(
    (w) => baselineWeeks.filter((targetWk) => targetWk <= w).length
  );

  const actualCumulative = [1, 2, 3, 4].map((w) => {
    if (w > wk) return null;
    return milestones.filter((m) => {
      if (!m.completed) return false;
      const doneWk = m.completed_week ?? Math.min(wk, Math.max(1, m.week || 1));
      return doneWk <= w;
    }).length;
  });

  const plannedNow = plannedCumulative[wk - 1] ?? 0;
  const actualNow = actualCumulative[wk - 1] ?? 0;
  const diff = actualNow - plannedNow;

  let status: PlanPaceStatus = 'On track';
  if (diff > 0) status = 'Ahead';
  else if (diff === 0) status = 'On track';
  else if (diff === -1) status = '1 behind';
  else status = 'Behind';

  return {
    plannedCumulative,
    actualCumulative,
    plannedNow,
    actualNow,
    status,
    updatedInWeek: sprintPlan?.baseline?.updated_in_week,
  };
}

interface PlannedVsActualChartProps {
  sprintPlan: SprintPlan | null;
  currentWeek: number;
  onSelectWeek?: (week: number) => void;
  subjectLabel?: string; // e.g., "You" or "Bharat K."
}

export const PlannedVsActualChart: React.FC<PlannedVsActualChartProps> = ({
  sprintPlan,
  currentWeek,
  onSelectWeek,
  subjectLabel = 'You',
}) => {
  const wk = Math.min(4, Math.max(1, currentWeek || 1));
  const {
    plannedCumulative,
    actualCumulative,
    plannedNow,
    actualNow,
    updatedInWeek,
  } = computePlanProgress(sprintPlan, wk);

  const maxVal = Math.max(4, ...plannedCumulative, ...(actualCumulative.filter((v) => v !== null) as number[]));

  // SVG coordinate helpers (width 360, height 136)
  const padX = 36;
  const padTop = 20;
  const padBottom = 28;
  const width = 360;
  const height = 136;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const xForWeek = (w: number) => padX + ((w - 1) / 3) * innerW;
  const yForVal = (v: number) => padTop + innerH - (v / maxVal) * innerH;

  const plannedPoints = [1, 2, 3, 4]
    .map((w) => `${xForWeek(w)},${yForVal(plannedCumulative[w - 1])}`)
    .join(' ');

  const actualPointsList = [1, 2, 3, 4]
    .filter((w) => actualCumulative[w - 1] !== null)
    .map((w) => `${xForWeek(w)},${yForVal(actualCumulative[w - 1] as number)}`);

  const isThirdPerson = subjectLabel !== 'You';
  const summarySentence = isThirdPerson
    ? `${subjectLabel} planned ${plannedNow} ${plannedNow === 1 ? 'milestone' : 'milestones'} by now and has done ${actualNow}.`
    : `You planned ${plannedNow} ${plannedNow === 1 ? 'milestone' : 'milestones'} by now and have done ${actualNow}.`;

  return (
    <div
      data-testid="planned-vs-actual-card"
      className="bg-surface border border-border rounded-[12px] p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[14px] font-semibold text-ink">Planned vs actual</span>
        <div className="flex items-center gap-4 text-[14px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-muted inline-block" />
            <span>Planned</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-primary inline-block" />
            <span className="text-ink font-medium">Actual</span>
          </span>
        </div>
      </div>

      {/* SVG Line Chart across Weeks 1 to 4 */}
      <div className="w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-36 overflow-visible"
          role="img"
          aria-label={summarySentence}
        >
          {/* Subtle baseline grid lines */}
          {[0, Math.round(maxVal / 2), maxVal].map((tick) => (
            <g key={tick}>
              <line
                x1={padX}
                y1={yForVal(tick)}
                x2={width - padX}
                y2={yForVal(tick)}
                stroke="var(--color-border)"
                strokeWidth="1"
              />
              <text
                x={12}
                y={yForVal(tick) + 4}
                fontSize="11"
                fill="var(--color-muted)"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Planned dashed muted line (Weeks 1..4) */}
          <polyline
            fill="none"
            stroke="var(--color-muted)"
            strokeWidth="2"
            strokeDasharray="5 4"
            points={plannedPoints}
          />

          {/* Actual solid primary line (Weeks 1..currentWeek only; future weeks show planned only) */}
          {actualPointsList.length > 1 && (
            <polyline
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2.5"
              points={actualPointsList.join(' ')}
            />
          )}

          {/* Interactive Week Nodes (tap a week on the chart -> Layer 2) */}
          {[1, 2, 3, 4].map((w) => {
            const cx = xForWeek(w);
            const plannedY = yForVal(plannedCumulative[w - 1]);
            const actVal = actualCumulative[w - 1];
            const actualY = actVal !== null ? yForVal(actVal) : null;

            return (
              <g
                key={w}
                onClick={() => onSelectWeek?.(w)}
                className={onSelectWeek ? 'cursor-pointer' : ''}
                data-testid={`chart-week-node-${w}`}
              >
                <rect
                  x={cx - 24}
                  y={0}
                  width={48}
                  height={height}
                  fill="transparent"
                />
                <circle
                  cx={cx}
                  cy={plannedY}
                  r="4"
                  fill="var(--color-bg)"
                  stroke="var(--color-muted)"
                  strokeWidth="2"
                />
                {actualY !== null && (
                  <circle
                    cx={cx}
                    cy={actualY}
                    r="5"
                    fill="var(--color-primary)"
                  />
                )}
                <text
                  x={cx}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={w === wk ? '600' : '400'}
                  fill={w === wk ? 'var(--color-primary)' : 'var(--color-muted)'}
                >
                  Wk {w}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p data-testid="planned-vs-actual-summary" className="text-[14px] text-ink">
          {summarySentence}
        </p>
        {updatedInWeek && (
          <span
            data-testid="plan-updated-badge"
            className="text-[14px] text-muted"
          >
            Plan updated in week {updatedInWeek}
          </span>
        )}
      </div>
    </div>
  );
};
