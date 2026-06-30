import type { ReactNode } from 'react';
import type { Bin, Point, RouteResult, Warehouse } from '../warehouse/types';
import { CELL_SIZE, gridViewBox, toPixel } from '../utils/gridCoords';
import { PickerRobot } from './PickerRobot';

function pathToPolyline(path: Point[]): string {
  return path
    .map((p) => {
      const { cx, cy } = toPixel(p);
      return `${cx},${cy}`;
    })
    .join(' ');
}

interface WarehouseGridProps {
  warehouse: Warehouse;
  displayBins: Bin[];
  selectedBinIds: Set<string>;
  naiveRoute: RouteResult;
  optimizedRoute: RouteResult;
  showNaiveRoute: boolean;
  showOptimizedRoute: boolean;
  onShowNaiveRouteChange: (show: boolean) => void;
  onShowOptimizedRouteChange: (show: boolean) => void;
  animationPosition: Point | null;
  optimizedVisitOrder: Map<string, number>;
  onBinClick: (binId: string) => void;
  toolbarExtra?: ReactNode;
}

export function WarehouseGrid({
  warehouse,
  displayBins,
  selectedBinIds,
  naiveRoute,
  optimizedRoute,
  showNaiveRoute,
  showOptimizedRoute,
  onShowNaiveRouteChange,
  onShowOptimizedRouteChange,
  animationPosition,
  optimizedVisitOrder,
  onBinClick,
  toolbarExtra,
}: WarehouseGridProps) {
  const viewBox = gridViewBox(warehouse.width, warehouse.height);

  return (
    <div className="flex h-full min-h-0 w-full flex-col rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
      <div className="mb-1.5 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <label className="flex cursor-pointer items-center gap-1">
          <input
            type="checkbox"
            checked={showNaiveRoute}
            onChange={(e) => onShowNaiveRouteChange(e.target.checked)}
            className="rounded border-slate-300 text-amber-500 focus:ring-amber-400"
          />
          <svg width="20" height="4" aria-hidden="true">
            <line
              x1="0"
              y1="2"
              x2="20"
              y2="2"
              stroke="#f59e0b"
              strokeWidth="3"
              strokeDasharray="4 3"
            />
          </svg>
          <span className="text-slate-600">Naive</span>
        </label>

        <label className="flex cursor-pointer items-center gap-1">
          <input
            type="checkbox"
            checked={showOptimizedRoute}
            onChange={(e) => onShowOptimizedRouteChange(e.target.checked)}
            className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-400"
          />
          <svg width="20" height="4" aria-hidden="true">
            <line x1="0" y1="2" x2="20" y2="2" stroke="#10b981" strokeWidth="3" />
          </svg>
          <span className="text-slate-600">Optimized</span>
        </label>

        <div className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-indigo-600" />
          <span className="text-slate-600">PACK</span>
        </div>

        {toolbarExtra && <div className="ml-auto">{toolbarExtra}</div>}
      </div>

      <div className="min-h-0 flex-1">
        <svg
          viewBox={viewBox}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
        >
          {warehouse.grid.map((row, y) =>
            row.map((cell, x) => (
              <rect
                key={`${x}-${y}`}
                x={x * CELL_SIZE + 1}
                y={y * CELL_SIZE + 1}
                width={CELL_SIZE - 2}
                height={CELL_SIZE - 2}
                rx={2}
                className={cell === 'shelf' ? 'fill-slate-300' : 'fill-slate-100'}
              />
            )),
          )}

          {showNaiveRoute && naiveRoute.fullPath.length > 1 && (
            <polyline
              points={pathToPolyline(naiveRoute.fullPath)}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={3}
              strokeDasharray="8 6"
              strokeLinecap="butt"
              strokeLinejoin="miter"
              opacity={0.75}
            />
          )}
          {showOptimizedRoute && optimizedRoute.fullPath.length > 1 && (
            <polyline
              points={pathToPolyline(optimizedRoute.fullPath)}
              fill="none"
              stroke="#10b981"
              strokeWidth={4}
              strokeLinecap="butt"
              strokeLinejoin="miter"
              opacity={0.9}
            />
          )}

          {(() => {
            const { cx, cy } = toPixel(warehouse.packingStation);
            return (
              <g>
                <rect
                  x={cx - 14}
                  y={cy - 14}
                  width={28}
                  height={28}
                  rx={6}
                  className="fill-indigo-600"
                />
                <text
                  x={cx}
                  y={cy + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-white text-[9px] font-bold"
                  style={{ pointerEvents: 'none' }}
                >
                  PACK
                </text>
              </g>
            );
          })()}

          {displayBins.map((bin) => (
            <BinMarker
              key={bin.id}
              bin={bin}
              selected={selectedBinIds.has(bin.id)}
              visitOrder={optimizedVisitOrder.get(bin.id)}
              onClick={() => onBinClick(bin.id)}
            />
          ))}

          {animationPosition && <PickerRobot position={animationPosition} />}
        </svg>
      </div>
    </div>
  );
}

function BinMarker({
  bin,
  selected,
  visitOrder,
  onClick,
}: {
  bin: Bin;
  selected: boolean;
  visitOrder?: number;
  onClick: () => void;
}) {
  const { cx, cy } = toPixel(bin.position);

  return (
    <g
      onClick={onClick}
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label={`${bin.sku} ${bin.name}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onClick();
      }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={selected ? 11 : 9}
        className={
          selected
            ? 'fill-amber-400 stroke-amber-600'
            : 'fill-white stroke-slate-400 hover:stroke-slate-600'
        }
        strokeWidth={2}
      />
      {visitOrder !== undefined && (
        <g style={{ pointerEvents: 'none' }}>
          <circle
            cx={cx + 9}
            cy={cy + 9}
            r={7}
            className="fill-emerald-600 stroke-white"
            strokeWidth={1.5}
          />
          <text
            x={cx + 9}
            y={cy + 10}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-white text-[7px] font-bold"
          >
            {visitOrder}
          </text>
        </g>
      )}
      <text
        x={cx}
        y={cy - 14}
        textAnchor="middle"
        className={`text-[8px] font-semibold ${selected ? 'fill-amber-700' : 'fill-slate-500'}`}
        style={{ pointerEvents: 'none' }}
      >
        {bin.sku.replace('SKU-', '')}
      </text>
    </g>
  );
}
