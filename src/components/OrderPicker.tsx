import type { Bin } from '../warehouse/types';

interface OrderPickerProps {
  bins: Bin[];
  selectedBinIds: string[];
  onBinToggle: (binId: string) => void;
  onPreset: () => void;
  onClear: () => void;
  compact?: boolean;
}

export function OrderPicker({
  bins,
  selectedBinIds,
  onBinToggle,
  onPreset,
  onClear,
  compact = false,
}: OrderPickerProps) {
  const selectedSet = new Set(selectedBinIds);

  if (compact) {
    return (
      <div className="flex h-full min-h-0 w-full flex-col rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
        <div className="mb-1.5 flex shrink-0 items-center justify-between gap-1">
          <h2 className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Pick order
          </h2>
          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
            {selectedBinIds.length}
          </span>
        </div>

        <div className="mb-1.5 flex shrink-0 gap-1">
          <button
            type="button"
            onClick={onPreset}
            className="flex-1 rounded bg-slate-800 px-1.5 py-1 text-[10px] font-medium text-white hover:bg-slate-700"
          >
            Preset
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={selectedBinIds.length === 0}
            className="flex-1 rounded border border-slate-200 px-1.5 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            Clear
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {bins.map((bin) => {
            const selected = selectedSet.has(bin.id);
            const orderIndex = selectedBinIds.indexOf(bin.id);

            return (
              <button
                key={bin.id}
                type="button"
                onClick={() => onBinToggle(bin.id)}
                className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-[11px] transition ${
                  selected ? 'bg-amber-50 ring-1 ring-amber-200' : 'hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                    selected ? 'bg-amber-400 text-amber-900' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {selected ? orderIndex + 1 : '·'}
                </span>
                <span className="min-w-0 truncate">
                  <span className="font-medium text-slate-800">{bin.sku}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Pick Order
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {selectedBinIds.length} selected
        </span>
      </div>

      <p className="mb-3 text-sm text-slate-500">
        Click bins on the grid or list below. Order matters for the naive route.
      </p>

      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={onPreset}
          className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
        >
          Load preset order
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={selectedBinIds.length === 0}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear
        </button>
      </div>

      <div className="max-h-48 space-y-1 overflow-y-auto">
        {bins.map((bin) => {
          const selected = selectedSet.has(bin.id);
          const orderIndex = selectedBinIds.indexOf(bin.id);

          return (
            <button
              key={bin.id}
              type="button"
              onClick={() => onBinToggle(bin.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                selected
                  ? 'bg-amber-50 ring-1 ring-amber-200'
                  : 'hover:bg-slate-50'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  selected
                    ? 'bg-amber-400 text-amber-900'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {selected ? orderIndex + 1 : '·'}
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-medium text-slate-800">{bin.sku}</span>
                <span className="ml-2 text-slate-500">{bin.name}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
