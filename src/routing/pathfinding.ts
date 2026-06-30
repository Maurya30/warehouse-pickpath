import type { Point, Warehouse } from '../warehouse/types';

const DIRECTIONS: Point[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

function pointKey(p: Point): string {
  return `${p.x},${p.y}`;
}

function isWalkable(warehouse: Warehouse, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= warehouse.width || y >= warehouse.height) return false;
  return warehouse.grid[y][x] === 'floor';
}

export interface BfsResult {
  distance: number;
  path: Point[];
}

/** BFS shortest walk around shelf walls (4-directional). */
export function bfs(warehouse: Warehouse, start: Point, goal: Point): BfsResult {
  if (start.x === goal.x && start.y === goal.y) {
    return { distance: 0, path: [{ ...start }] };
  }

  const startKey = pointKey(start);
  const goalKey = pointKey(goal);
  const queue: Point[] = [{ ...start }];
  const visited = new Set<string>([startKey]);
  const parent = new Map<string, string>();
  const parentPoint = new Map<string, Point>();

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentKey = pointKey(current);

    for (const dir of DIRECTIONS) {
      const nx = current.x + dir.x;
      const ny = current.y + dir.y;
      const nextKey = `${nx},${ny}`;

      if (!isWalkable(warehouse, nx, ny) || visited.has(nextKey)) continue;

      visited.add(nextKey);
      parent.set(nextKey, currentKey);
      parentPoint.set(nextKey, { x: nx, y: ny });

      if (nextKey === goalKey) {
        const path: Point[] = [];
        let key = nextKey;
        while (key !== startKey) {
          path.unshift(parentPoint.get(key)!);
          key = parent.get(key)!;
        }
        path.unshift({ ...start });
        return { distance: path.length - 1, path };
      }

      queue.push({ x: nx, y: ny });
    }
  }

  return { distance: Infinity, path: [] };
}

export interface PathCache {
  distance: (a: Point, b: Point) => number;
  path: (a: Point, b: Point) => Point[];
}

/** Precompute BFS distances and paths between all stops. */
export function buildPathCache(warehouse: Warehouse, stops: Point[]): PathCache {
  const cache = new Map<string, BfsResult>();

  function lookup(a: Point, b: Point): BfsResult {
    const key = `${pointKey(a)}->${pointKey(b)}`;
    if (!cache.has(key)) {
      cache.set(key, bfs(warehouse, a, b));
    }
    return cache.get(key)!;
  }

  // Warm cache for all pairs
  for (const a of stops) {
    for (const b of stops) {
      lookup(a, b);
    }
  }

  return {
    distance: (a, b) => lookup(a, b).distance,
    path: (a, b) => lookup(a, b).path,
  };
}
