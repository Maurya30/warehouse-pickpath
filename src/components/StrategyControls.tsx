import type { RouteStrategy } from '../routing/optimizer';

interface StrategyControlsProps {
  routingStrategy: RouteStrategy;
  onRoutingStrategyChange: (strategy: RouteStrategy) => void;
  slottingEnabled: boolean;
  onSlottingChange: (enabled: boolean) => void;
  compact?: boolean;
}

export function StrategyControls({
  routingStrategy,
  onRoutingStrategyChange,
  slottingEnabled,
  onSlottingChange,
  compact = false,
}: StrategyControlsProps) {
  if (compact) {
    return (
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1">
        <label className="flex items-center gap-2 text-xs">
          <span className="whitespace-nowrap font-medium text-slate-600">Routing strategy</span>
          <select
            value={routingStrategy}
            onChange={(e) => onRoutingStrategyChange(e.target.value as RouteStrategy)}
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="two-opt">Optimized (2-opt)</option>
            <option value="nearest-neighbor">Nearest neighbor</option>
            <option value="naive">Naive (selection order)</option>
          </select>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs">
          <span className="whitespace-nowrap font-medium text-slate-600">Optimize slotting</span>
          <button
            type="button"
            role="switch"
            aria-checked={slottingEnabled}
            onClick={() => onSlottingChange(!slottingEnabled)}
            className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
              slottingEnabled ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                slottingEnabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </label>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
        Optimization
      </h2>

      <label className="mb-4 block">
        <span className="mb-1.5 block text-sm font-medium text-slate-700">
          Routing strategy
        </span>
        <select
          value={routingStrategy}
          onChange={(e) => onRoutingStrategyChange(e.target.value as RouteStrategy)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <option value="two-opt">Optimized (2-opt)</option>
          <option value="nearest-neighbor">Nearest neighbor</option>
          <option value="naive">Naive (selection order)</option>
        </select>
        <p className="mt-1.5 text-xs text-slate-500">
          Controls the optimized (green) route. Naive comparison stays fixed.
        </p>
      </label>

      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-3">
        <div>
          <span className="block text-sm font-medium text-slate-700">Optimize slotting</span>
          <span className="block text-xs text-slate-500">
            Move fast movers closer to packing
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={slottingEnabled}
          onClick={() => onSlottingChange(!slottingEnabled)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            slottingEnabled ? 'bg-emerald-500' : 'bg-slate-300'
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              slottingEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </label>
    </div>
  );
}
