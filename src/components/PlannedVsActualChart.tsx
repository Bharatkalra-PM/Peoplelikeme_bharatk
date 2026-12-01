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
      const isDone =
        Boolean(m.completed) || m.status === 'done' || m.status === 'done_reviewed';
      if (!isDone) return false;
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
    status,
    updatedInWeek,
  } = computePlanProgress(sprintPlan, wk);

  const maxVal = Math.max(
    4,
    ...plannedCumulative,
    ...(actualCumulative.filter((v) => v !== null) as number[])
  );

  // Generous height & 0..maxVal integer grid so 1-milestone gaps (e.g. 3 vs 2) pop out unmistakably
  const width = 440;
  const height = 204;
  const padLeft = 38;
  const padRight = 56;
  const padTop = 26;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  // 5 X-positions: 0 (Start), 1 (Wk 1), 2 (Wk 2), 3 (Wk 3), 4 (Wk 4)
  const xForStep = (step: number) => padLeft + (step / 4) * innerW;
  const yForVal = (v: number) => padTop + innerH - (v / maxVal) * innerH;
  const bottomY = padTop + innerH;

  // Planned line from Start(0) -> Wk 1..4
  const plannedStepCoords = [0, 1, 2, 3, 4].map((step) => ({
    step,
    val: step === 0 ? 0 : plannedCumulative[step - 1],
    x: xForStep(step),
    y: yForVal(step === 0 ? 0 : plannedCumulative[step - 1]),
  }));
  const plannedPoints = plannedStepCoords.map((p) => `${p.x},${p.y}`).join(' ');

  // Actual line from Start(0) -> Wk 1..currentWeek
  const actualStepCoords = [0, 1, 2, 3, 4]
    .filter((step) => step === 0 || actualCumulative[step - 1] !== null)
    .map((step) => {
      const val = step === 0 ? 0 : (actualCumulative[step - 1] as number);
      return {
        step,
        val,
        x: xForStep(step),
        y: yForVal(val),
      };
    });
  const actualPoints = actualStepCoords.map((p) => `${p.x},${p.y}`).join(' ');

  // Shaded variance polygon between Planned and Actual up to currentWeek
  const plannedUpToNow = plannedStepCoords.slice(0, wk + 1);
  const variancePolygonPoints =
    actualStepCoords.length > 1
      ? [
          ...plannedUpToNow.map((p) => `${p.x},${p.y}`),
          ...[...actualStepCoords].reverse().map((p) => `${p.x},${p.y}`),
        ].join(' ')
      : '';

  const diff = actualNow - plannedNow;
  const hasGap = diff !== 0;
  const isBehind = diff < 0;

  const currX = xForStep(wk);
  const currPlannedY = yForVal(plannedNow);
  const currActualY = yForVal(actualNow);
  const midGapY = (currPlannedY + currActualY) / 2;

  const integerTicks = Array.from({ length: maxVal + 1 }, (_, i) => i);

  const isThirdPerson = subjectLabel !== 'You';
  const summarySentence = isThirdPerson
    ? `${subjectLabel} planned ${plannedNow} ${plannedNow === 1 ? 'milestone' : 'milestones'} by now and has done ${actualNow}.`
    : `You planned ${plannedNow} ${plannedNow === 1 ? 'milestone' : 'milestones'} by now and have done ${actualNow}.`;

  return (
    <div
      data-testid="planned-vs-actual-card"
      className="bg-surface border border-border rounded-[12px] p-5 space-y-3.5"
    >
      {/* Top Legend + Explicit Planned vs Done Comparison Pills */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-[14px] font-semibold text-ink">Planned vs actual</span>
          <span className="px-2.5 py-0.5 rounded-full bg-bg border border-border text-[14px] text-muted">
            Planned: <strong className="text-ink">{plannedNow}</strong> · Done:{' '}
            <strong className="text-primary">{actualNow}</strong>
          </span>
        </div>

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

      {/* Crisp SVG Chart with Variance Shading & Direct Callout Labels */}
      <div className="w-full rounded-[10px] bg-bg border border-border p-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-48 overflow-visible"
          role="img"
          aria-label={summarySentence}
        >
          {/* Every integer milestone level (0..maxVal) gets a horizontal grid line */}
          {integerTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={yForVal(tick)}
                x2={width - padRight + 10}
                y2={yForVal(tick)}
                stroke="var(--color-border)"
                strokeWidth={tick === 0 ? '1.25' : '1'}
                strokeDasharray={tick === 0 ? undefined : '2 3'}
              />
              <text
                x={14}
                y={yForVal(tick) + 4}
                fontSize="11"
                fill="var(--color-muted)"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Shaded discrepancy wedge between Planned and Actual when they diverge */}
          {hasGap && variancePolygonPoints && (
            <polygon
              points={variancePolygonPoints}
              fill={isBehind ? 'var(--color-warning)' : 'var(--color-success)'}
              fillOpacity="0.14"
            />
          )}

          {/* Planned dashed line (Start -> Wk 4) */}
          <polyline
            fill="none"
            stroke="var(--color-muted)"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            points={plannedPoints}
          />

          {/* Actual solid primary line (Start -> currentWeek) */}
          {actualStepCoords.length > 1 && (
            <polyline
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={actualPoints}
            />
          )}

          {/* Explicit Vertical Gap Bracket & Callout at Current Week when Planned != Actual */}
          {hasGap && (
            <g data-testid="chart-variance-callout">
              <line
                x1={currX}
                y1={currPlannedY}
                x2={currX}
                y2={currActualY}
                stroke={isBehind ? 'var(--color-warning)' : 'var(--color-success)'}
                strokeWidth="2"
                strokeDasharray="3 2"
              />
              {/* Planned value tag */}
              <g transform={`translate(${currX + 10}, ${currPlannedY - 9})`}>
                <rect
                  x="0"
                  y="0"
                  width="68"
                  height="18"
                  rx="5"
                  fill="var(--color-surface)"
                  stroke="var(--color-border)"
                />
                <text
                  x="34"
                  y="12.5"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill="var(--color-muted)"
                >
                  Plan: {plannedNow}
                </text>
              </g>

              {/* Actual value tag */}
              <g transform={`translate(${currX + 10}, ${currActualY - 9})`}>
                <rect
                  x="0"
                  y="0"
                  width="68"
                  height="18"
                  rx="5"
                  fill="var(--color-primary-soft)"
                  stroke="var(--color-primary)"
                  strokeOpacity="0.45"
                />
                <text
                  x="34"
                  y="12.5"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill="var(--color-primary)"
                >
                  Done: {actualNow}
                </text>
              </g>

              {/* Delta badge on the left of the gap bracket */}
              <g transform={`translate(${currX - 58}, ${midGapY - 9})`}>
                <rect
                  x="0"
                  y="0"
                  width="50"
                  height="18"
                  rx="9"
                  fill="var(--color-bg)"
                  stroke={isBehind ? 'var(--color-warning)' : 'var(--color-success)'}
                />
                <text
                  x="25"
                  y="12.5"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill={isBehind ? 'var(--color-warning)' : 'var(--color-success)'}
                >
                  {diff > 0 ? `+${diff} ahead` : `${diff} gap`}
                </text>
              </g>
            </g>
          )}

          {/* Start origin label */}
          <circle cx={xForStep(0)} cy={bottomY} r="3.5" fill="var(--color-muted)" />
          <text
            x={xForStep(0)}
            y={height - 8}
            textAnchor="middle"
            fontSize="11"
            fill="var(--color-muted)"
          >
            Start
          </text>

          {/* Interactive Week Nodes (Weeks 1..4) */}
          {[1, 2, 3, 4].map((w) => {
            const cx = xForStep(w);
            const pVal = plannedCumulative[w - 1];
            const plannedY = yForVal(pVal);
            const actVal = actualCumulative[w - 1];
            const actualY = actVal !== null ? yForVal(actVal) : null;
            const samePoint = actVal !== null && actVal === pVal;

            return (
              <g
                key={w}
                onClick={() => onSelectWeek?.(w)}
                className={onSelectWeek ? 'cursor-pointer' : ''}
                data-testid={`chart-week-node-${w}`}
              >
                <rect
                  x={cx - 26}
                  y={0}
                  width={52}
                  height={height}
                  fill="transparent"
                />

                {/* Planned node (hollow ring; wider halo if overlapping Actual so both stay visible) */}
                <circle
                  cx={cx}
                  cy={plannedY}
                  r={samePoint ? '8' : '5'}
                  fill={samePoint ? 'none' : 'var(--color-bg)'}
                  stroke="var(--color-muted)"
                  strokeWidth="2"
                  strokeDasharray={samePoint ? '3 2' : undefined}
                />

                {/* Future planned numeric label */}
                {actVal === null && (
                  <text
                    x={cx}
                    y={plannedY - 9}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="var(--color-muted)"
                  >
                    {pVal}
                  </text>
                )}

                {/* Actual node */}
                {actualY !== null && (
                  <g>
                    <circle cx={cx} cy={actualY} r="5.5" fill="var(--color-primary)" />
                    <circle cx={cx} cy={actualY} r="2" fill="var(--color-bg)" />
                  </g>
                )}

                <text
                  x={cx}
                  y={height - 8}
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
        {status !== 'On track' && (
          <span
            className={`text-[14px] font-medium ${
              isBehind ? 'text-warning' : 'text-success'
            }`}
          >
            {isBehind
              ? `${Math.abs(diff)} milestone${Math.abs(diff) === 1 ? '' : 's'} behind plan`
              : `${diff} milestone${diff === 1 ? '' : 's'} ahead of plan`}
          </span>
        )}
        {updatedInWeek && (
          <span data-testid="plan-updated-badge" className="text-[14px] text-muted">
            Plan updated in week {updatedInWeek}
          </span>
        )}
      </div>
    </div>
  );
};
