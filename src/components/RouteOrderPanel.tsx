import type { RouteStrategy } from '../routing/optimizer';
import type { Bin } from '../warehouse/types';

const STRATEGY_SHORT: Record<RouteStrategy, string> = {
  naive: 'Naive',
  'nearest-neighbor': 'Nearest neighbor',
  'two-opt': '2-opt',
};

interface VisitItem {
  type: 'pack' | 'bin';
  label: string;
  binId?: string;
}

function buildVisitList(stopOrder: Bin[]): VisitItem[] {
  const items: VisitItem[] = [{ type: 'pack', label: 'PACK' }];
  for (const bin of stopOrder) {
    items.push({ type: 'bin', label: bin.sku, binId: bin.id });
  }
  items.push({ type: 'pack', label: 'PACK' });
  return items;
}

interface RouteOrderPanelProps {
  naiveStopOrder: Bin[];
  optimizedStopOrder: Bin[];
  routingStrategy: RouteStrategy;
  compact?: boolean;
}

export function RouteOrderPanel({
  naiveStopOrder,
  optimizedStopOrder,
  routingStrategy,
  compact = false,
}: RouteOrderPanelProps) {
  const naiveList = buildVisitList(naiveStopOrder);
  const optimizedList = buildVisitList(optimizedStopOrder);

  const naiveIndexByBin = new Map(naiveStopOrder.map((b, i) => [b.id, i]));

  const isShifted = (binId: string | undefined): boolean => {
    if (!binId) return false;
    const naiveIdx = naiveIndexByBin.get(binId);
    const optimizedIdx = optimizedStopOrder.findIndex((b) => b.id === binId);
    return naiveIdx !== optimizedIdx;
  };

  const hasSelection = naiveStopOrder.length > 0;

  return (
    <div
      className={`flex h-full min-h-0 w-full flex-col rounded-lg border border-slate-200 bg-white shadow-sm ${
        compact ? 'p-2' : 'p-4'
      }`}
    >
      <h2
        className={`shrink-0 font-semibold uppercase tracking-wide text-slate-500 ${
          compact ? 'mb-1.5 text-[10px]' : 'mb-3 text-sm'
        }`}
      >
        Route order
      </h2>

      {!hasSelection ? (
        <p className="flex-1 text-xs text-slate-500">Select bins to see visit sequence.</p>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-hidden">
          <div className="flex min-h-0 flex-col overflow-hidden">
            <p className="mb-1 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-amber-600">
              Naive order
            </p>
            <ol className="min-h-0 flex-1 space-y-0 overflow-y-auto pr-0.5">
              {naiveList.map((item, i) => (
                <VisitRow key={`n-${i}`} index={i + 1} item={item} shifted={false} />
              ))}
            </ol>
          </div>

          <div className="flex min-h-0 flex-col overflow-hidden">
            <p className="mb-1 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-emerald-600">
              Optimized ({STRATEGY_SHORT[routingStrategy]})
            </p>
            <ol className="min-h-0 flex-1 space-y-0 overflow-y-auto pr-0.5">
              {optimizedList.map((item, i) => (
                <VisitRow
                  key={`o-${i}`}
                  index={i + 1}
                  item={item}
                  shifted={item.type === 'bin' && isShifted(item.binId)}
                />
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

function VisitRow({
  index,
  item,
  shifted,
}: {
  index: number;
  item: VisitItem;
  shifted: boolean;
}) {
  return (
    <li
      className={`flex items-center gap-1 rounded px-1 py-px text-[11px] leading-tight ${
        shifted ? 'bg-emerald-50 font-medium text-emerald-800' : 'text-slate-700'
      }`}
    >
      <span className="w-3.5 shrink-0 tabular-nums text-slate-400">{index}.</span>
      <span className="min-w-0 truncate">{item.label}</span>
      {shifted && (
        <span className="shrink-0 text-emerald-500" title="Moved vs naive order">
          ↕
        </span>
      )}
    </li>
  );
}
