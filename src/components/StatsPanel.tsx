import type { RouteStrategy } from '../routing/optimizer';

interface StatsPanelProps {
  naiveSteps: number;
  nearestNeighborSteps: number;
  twoOptSteps: number;
  slottedSteps: number | null;
  selectedStrategy: RouteStrategy;
  slottingEnabled: boolean;
  compact?: boolean;
}

function savedLabel(baseline: number, steps: number): string {
  if (baseline <= 0 || steps <= 0) return '—';
  const pct = Math.round(((baseline - steps) / baseline) * 100);
  if (pct <= 0) return '—';
  return `↓${pct}%`;
}

interface TierRowProps {
  label: string;
  steps: number;
  saved: string;
  highlighted: boolean;
  compact?: boolean;
}

function TierRow({ label, steps, saved, highlighted, compact }: TierRowProps) {
  if (compact) {
    return (
      <div
        className={`flex min-w-0 flex-1 flex-col rounded-md px-2.5 py-1.5 ${
          highlighted
            ? 'bg-emerald-50 ring-1 ring-emerald-200'
            : 'bg-slate-50'
        }`}
      >
        <span
          className={`truncate text-[10px] font-semibold uppercase tracking-wide ${
            highlighted ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          {label}
        </span>
        <div className="mt-0.5 flex items-baseline justify-between gap-2 tabular-nums">
          <span
            className={`text-sm font-bold ${highlighted ? 'text-emerald-700' : 'text-slate-800'}`}
          >
            {steps > 0 ? steps : '—'}
          </span>
          <span
            className={`text-[10px] ${highlighted ? 'text-emerald-600' : 'text-slate-400'}`}
          >
            {saved}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
        highlighted
          ? 'bg-emerald-50 ring-1 ring-emerald-200'
          : 'bg-slate-50'
      }`}
    >
      <span className={`font-medium ${highlighted ? 'text-emerald-800' : 'text-slate-700'}`}>
        {label}
      </span>
      <span className="flex items-center gap-3 tabular-nums">
        <span className={`font-semibold ${highlighted ? 'text-emerald-700' : 'text-slate-800'}`}>
          {steps > 0 ? steps : '—'}
        </span>
        <span className={`w-12 text-right text-xs ${highlighted ? 'text-emerald-600' : 'text-slate-500'}`}>
          {saved}
        </span>
      </span>
    </div>
  );
}

export function StatsPanel({
  naiveSteps,
  nearestNeighborSteps,
  twoOptSteps,
  slottedSteps,
  selectedStrategy,
  slottingEnabled,
  compact = false,
}: StatsPanelProps) {
  const strategyHighlighted = !slottingEnabled;

  if (compact) {
    return (
      <div className="flex min-w-0 flex-1 items-stretch gap-1.5">
        <TierRow
          label="Naive"
          steps={naiveSteps}
          saved="—"
          highlighted={strategyHighlighted && selectedStrategy === 'naive'}
          compact
        />
        <TierRow
          label="Nearest"
          steps={nearestNeighborSteps}
          saved={savedLabel(naiveSteps, nearestNeighborSteps)}
          highlighted={strategyHighlighted && selectedStrategy === 'nearest-neighbor'}
          compact
        />
        <TierRow
          label="2-opt"
          steps={twoOptSteps}
          saved={savedLabel(naiveSteps, twoOptSteps)}
          highlighted={strategyHighlighted && selectedStrategy === 'two-opt'}
          compact
        />
        {slottingEnabled && slottedSteps !== null && (
          <TierRow
            label="+ slotting"
            steps={slottedSteps}
            saved={savedLabel(naiveSteps, slottedSteps)}
            highlighted
            compact
          />
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Route breakdown
      </h2>

      <div className="mb-2 flex justify-end gap-3 pr-3 text-xs font-medium uppercase tracking-wide text-slate-400">
        <span>Steps</span>
        <span className="w-12 text-right">Saved</span>
      </div>

      <div className="space-y-1.5">
        <TierRow
          label="Naive (as-picked)"
          steps={naiveSteps}
          saved="—"
          highlighted={strategyHighlighted && selectedStrategy === 'naive'}
        />
        <TierRow
          label="Nearest neighbor"
          steps={nearestNeighborSteps}
          saved={savedLabel(naiveSteps, nearestNeighborSteps)}
          highlighted={strategyHighlighted && selectedStrategy === 'nearest-neighbor'}
        />
        <TierRow
          label="Optimized (2-opt)"
          steps={twoOptSteps}
          saved={savedLabel(naiveSteps, twoOptSteps)}
          highlighted={strategyHighlighted && selectedStrategy === 'two-opt'}
        />
        {slottingEnabled && slottedSteps !== null && (
          <TierRow
            label="+ slotting"
            steps={slottedSteps}
            saved={savedLabel(naiveSteps, slottedSteps)}
            highlighted
          />
        )}
      </div>
    </div>
  );
}
