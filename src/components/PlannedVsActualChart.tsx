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
  subjectLabel?: string;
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

  const maxVal = Math.max(
    4,
    ...plannedCumulative,
    ...(actualCumulative.filter((v) => v !== null) as number[])
  );

  const padX = 36;
  const padTop = 20;
  const padBottom = 30;
  const width = 360;
  const height = 148;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const xForWeek = (w: number) => padX + ((w - 1) / 3) * innerW;
  const yForVal = (v: number) => padTop + innerH - (v / maxVal) * innerH;
  const bottomY = padTop + innerH;

  const plannedPoints = [1, 2, 3, 4]
    .map((w) => `${xForWeek(w)},${yForVal(plannedCumulative[w - 1])}`)
    .join(' ');

  const actualCoords = [1, 2, 3, 4]
    .filter((w) => actualCumulative[w - 1] !== null)
    .map((w) => ({
      x: xForWeek(w),
      y: yForVal(actualCumulative[w - 1] as number),
    }));

  const actualPointsList = actualCoords.map((pt) => `${pt.x},${pt.y}`);
  const areaPoints =
    actualCoords.length > 1
      ? `${actualCoords[0].x},${bottomY} ${actualPointsList.join(' ')} ${
          actualCoords[actualCoords.length - 1].x
        },${bottomY}`
      : '';

  const isThirdPerson = subjectLabel !== 'You';
  const summarySentence = isThirdPerson
    ? `${subjectLabel} planned ${plannedNow} ${plannedNow === 1 ? 'milestone' : 'milestones'} by now and has done ${actualNow}.`
    : `You planned ${plannedNow} ${plannedNow === 1 ? 'milestone' : 'milestones'} by now and have done ${actualNow}.`;

  return (
    <div
      data-testid="planned-vs-actual-card"
      className="bg-surface border border-border rounded-[12px] p-5 space-y-3"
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

      <div className="w-full rounded-[10px] bg-bg border border-border p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-36 overflow-visible"
          role="img"
          aria-label={summarySentence}
        >
          <defs>
            <linearGradient id="actualAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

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

          {/* Current week subtle highlight column */}
          <line
            x1={xForWeek(wk)}
            y1={padTop}
            x2={xForWeek(wk)}
            y2={bottomY}
            stroke="var(--color-primary)"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />

          {/* Soft area fill under Actual line */}
          {areaPoints && <polygon fill="url(#actualAreaGradient)" points={areaPoints} />}

          {/* Planned dashed muted line (Weeks 1..4) */}
          <polyline
            fill="none"
            stroke="var(--color-muted)"
            strokeWidth="2"
            strokeDasharray="5 4"
            points={plannedPoints}
          />

          {/* Actual solid primary line */}
          {actualPointsList.length > 1 && (
            <polyline
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={actualPointsList.join(' ')}
            />
          )}

          {/* Interactive Week Nodes */}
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
                  <g>
                    <circle cx={cx} cy={actualY} r="6" fill="var(--color-primary)" />
                    <circle cx={cx} cy={actualY} r="2.2" fill="var(--color-bg)" />
                  </g>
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
          <span data-testid="plan-updated-badge" className="text-[14px] text-muted">
            Plan updated in week {updatedInWeek}
          </span>
        )}
      </div>
    </div>
  );
};
