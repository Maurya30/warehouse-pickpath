import type { Bin, CellType, Point, Warehouse } from './types';

const WIDTH = 20;
const HEIGHT = 12;

/** Vertical shelf blocks separated by walkable aisles. */
const SHELF_BLOCKS: { xStart: number; xEnd: number; yStart: number; yEnd: number }[] = [
  { xStart: 2, xEnd: 3, yStart: 2, yEnd: 9 },
  { xStart: 6, xEnd: 7, yStart: 2, yEnd: 9 },
  { xStart: 10, xEnd: 11, yStart: 2, yEnd: 9 },
  { xStart: 14, xEnd: 15, yStart: 2, yEnd: 9 },
];

function isInShelfBlock(x: number, y: number): boolean {
  return SHELF_BLOCKS.some(
    (b) => x >= b.xStart && x <= b.xEnd && y >= b.yStart && y <= b.yEnd,
  );
}

function buildGrid(): CellType[][] {
  const grid: CellType[][] = [];
  for (let y = 0; y < HEIGHT; y++) {
    const row: CellType[] = [];
    for (let x = 0; x < WIDTH; x++) {
      row.push(isInShelfBlock(x, y) ? 'shelf' : 'floor');
    }
    grid.push(row);
  }
  return grid;
}

const PACKING_STATION: Point = { x: 1, y: 10 };

/** Bins on walkable cells directly adjacent to shelf faces. */
const BIN_POSITIONS: {
  sku: string;
  name: string;
  position: Point;
  popularity: number;
}[] = [
  { sku: 'SKU-001', name: 'Widget A', position: { x: 1, y: 3 }, popularity: 95 },
  { sku: 'SKU-002', name: 'Widget B', position: { x: 1, y: 5 }, popularity: 72 },
  { sku: 'SKU-003', name: 'Widget C', position: { x: 1, y: 7 }, popularity: 38 },
  { sku: 'SKU-004', name: 'Gadget X', position: { x: 4, y: 3 }, popularity: 88 },
  { sku: 'SKU-005', name: 'Gadget Y', position: { x: 4, y: 5 }, popularity: 55 },
  { sku: 'SKU-006', name: 'Gadget Z', position: { x: 4, y: 7 }, popularity: 22 },
  { sku: 'SKU-007', name: 'Bolt Pack', position: { x: 5, y: 3 }, popularity: 82 },
  { sku: 'SKU-008', name: 'Nut Pack', position: { x: 5, y: 7 }, popularity: 18 },
  { sku: 'SKU-009', name: 'Cable 2m', position: { x: 8, y: 3 }, popularity: 64 },
  { sku: 'SKU-010', name: 'Cable 5m', position: { x: 8, y: 5 }, popularity: 41 },
  { sku: 'SKU-011', name: 'Adapter', position: { x: 8, y: 7 }, popularity: 76 },
  { sku: 'SKU-012', name: 'Bracket', position: { x: 9, y: 4 }, popularity: 30 },
  { sku: 'SKU-013', name: 'Mount Kit', position: { x: 12, y: 3 }, popularity: 48 },
  { sku: 'SKU-014', name: 'Sensor', position: { x: 12, y: 6 }, popularity: 58 },
  { sku: 'SKU-015', name: 'Relay', position: { x: 12, y: 8 }, popularity: 12 },
  { sku: 'SKU-016', name: 'Fuse Box', position: { x: 13, y: 5 }, popularity: 35 },
  { sku: 'SKU-017', name: 'Panel', position: { x: 16, y: 4 }, popularity: 8 },
  { sku: 'SKU-018', name: 'Housing', position: { x: 16, y: 7 }, popularity: 5 },
];

const bins: Bin[] = BIN_POSITIONS.map((b, i) => ({
  id: `bin-${i + 1}`,
  sku: b.sku,
  name: b.name,
  position: b.position,
  popularity: b.popularity,
}));

/** Preset order that zig-zags across the warehouse (intentionally suboptimal). */
export const PRESET_BIN_IDS = [
  'bin-1',
  'bin-9',
  'bin-4',
  'bin-13',
  'bin-7',
  'bin-17',
  'bin-11',
  'bin-16',
];

export const WAREHOUSE: Warehouse = {
  width: WIDTH,
  height: HEIGHT,
  grid: buildGrid(),
  packingStation: PACKING_STATION,
  bins,
};
