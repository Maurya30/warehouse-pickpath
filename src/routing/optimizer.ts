import type { Bin, Point, RouteResult, Warehouse } from '../warehouse/types';
import { buildPathCache, type PathCache } from './pathfinding';

export type RouteStrategy = 'naive' | 'nearest-neighbor' | 'two-opt';

export interface RouteOptions {
  warehouse: Warehouse;
  selectedBins: Bin[];
  pathCache: PathCache;
}

function concatPaths(segments: Point[][]): Point[] {
  if (segments.length === 0) return [];
  const result: Point[] = [...segments[0]];
  for (let i = 1; i < segments.length; i++) {
    const segment = segments[i];
    if (segment.length > 0) {
      result.push(...segment.slice(1));
    }
  }
  return result;
}

function buildRoute(
  strategy: RouteResult['strategy'],
  warehouse: Warehouse,
  binOrder: Bin[],
  pathCache: PathCache,
): RouteResult {
  const station = warehouse.packingStation;
  const legs: Point[][] = [];
  let totalSteps = 0;

  let current: Point = station;

  for (const bin of binOrder) {
    const leg = pathCache.path(current, bin.position);
    totalSteps += pathCache.distance(current, bin.position);
    legs.push(leg);
    current = bin.position;
  }

  const returnLeg = pathCache.path(current, station);
  totalSteps += pathCache.distance(current, station);
  legs.push(returnLeg);

  return {
    strategy,
    stopOrder: binOrder,
    totalSteps,
    fullPath: concatPaths(legs),
  };
}

function tourDistance(
  binOrder: Bin[],
  station: Point,
  pathCache: PathCache,
): number {
  let total = 0;
  let current = station;
  for (const bin of binOrder) {
    total += pathCache.distance(current, bin.position);
    current = bin.position;
  }
  total += pathCache.distance(current, station);
  return total;
}

/** Visit bins in the order they were selected. */
export function naiveRoute({ warehouse, selectedBins, pathCache }: RouteOptions): RouteResult {
  return buildRoute('naive', warehouse, selectedBins, pathCache);
}

/** Greedy nearest-neighbor using BFS distance matrix. */
export function nearestNeighborRoute({
  warehouse,
  selectedBins,
  pathCache,
}: RouteOptions): RouteResult {
  if (selectedBins.length === 0) {
    return { strategy: 'nearest-neighbor', stopOrder: [], totalSteps: 0, fullPath: [] };
  }

  const remaining = [...selectedBins];
  const ordered: Bin[] = [];
  let current: Point = warehouse.packingStation;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const dist = pathCache.distance(current, remaining[i].position);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }

    const next = remaining.splice(bestIdx, 1)[0];
    ordered.push(next);
    current = next.position;
  }

  return buildRoute('nearest-neighbor', warehouse, ordered, pathCache);
}

/** 2-opt improvement starting from nearest-neighbor order. */
export function twoOptRoute({
  warehouse,
  selectedBins,
  pathCache,
}: RouteOptions): RouteResult {
  if (selectedBins.length === 0) {
    return { strategy: 'two-opt', stopOrder: [], totalSteps: 0, fullPath: [] };
  }

  const station = warehouse.packingStation;
  let order = nearestNeighborRoute({ warehouse, selectedBins, pathCache }).stopOrder;

  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < order.length - 1; i++) {
      for (let j = i + 1; j < order.length; j++) {
        const candidate = [
          ...order.slice(0, i + 1),
          ...order.slice(i + 1, j + 1).reverse(),
          ...order.slice(j + 1),
        ];
        if (
          tourDistance(candidate, station, pathCache) <
          tourDistance(order, station, pathCache)
        ) {
          order = candidate;
          improved = true;
        }
      }
    }
  }

  return buildRoute('two-opt', warehouse, order, pathCache);
}

// future: tspExactRoute, batchingRoute, slottingAwareRoute

const STRATEGY_FNS: Record<
  RouteStrategy,
  (options: RouteOptions) => RouteResult
> = {
  naive: naiveRoute,
  'nearest-neighbor': nearestNeighborRoute,
  'two-opt': twoOptRoute,
};

export function computeRoutes(
  warehouse: Warehouse,
  selectedBins: Bin[],
  optimizedStrategy: RouteStrategy = 'two-opt',
): { naive: RouteResult; optimized: RouteResult } {
  if (selectedBins.length === 0) {
    const empty: RouteResult = {
      strategy: 'naive',
      stopOrder: [],
      totalSteps: 0,
      fullPath: [],
    };
    return {
      naive: { ...empty, strategy: 'naive' },
      optimized: { ...empty, strategy: optimizedStrategy },
    };
  }

  const stops = [
    warehouse.packingStation,
    ...selectedBins.map((b) => b.position),
  ];
  const pathCache = buildPathCache(warehouse, stops);
  const options = { warehouse, selectedBins, pathCache };

  return {
    naive: naiveRoute(options),
    optimized: STRATEGY_FNS[optimizedStrategy](options),
  };
}
