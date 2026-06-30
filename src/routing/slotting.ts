import type { Bin, Warehouse } from '../warehouse/types';
import { bfs } from './pathfinding';

/**
 * Reassign bin locations so highest-popularity products occupy the slots
 * closest to the packing station (by BFS walking distance).
 */
export function applySlotting(warehouse: Warehouse, bins: Bin[]): Bin[] {
  const station = warehouse.packingStation;
  const slots = bins.map((b) => b.position);

  const slotsByDistance = [...slots].sort(
    (a, b) => bfs(warehouse, station, a).distance - bfs(warehouse, station, b).distance,
  );

  const binsByPopularity = [...bins].sort((a, b) => b.popularity - a.popularity);

  return binsByPopularity.map((bin, i) => ({
    ...bin,
    position: { ...slotsByDistance[i] },
  }));
}
