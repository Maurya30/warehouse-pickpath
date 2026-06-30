export type CellType = 'floor' | 'shelf';

export interface Point {
  x: number;
  y: number;
}

export interface Bin {
  id: string;
  sku: string;
  name: string;
  position: Point;
  popularity: number;
}

export interface Warehouse {
  width: number;
  height: number;
  grid: CellType[][];
  packingStation: Point;
  bins: Bin[];
}

export interface RouteResult {
  strategy: 'naive' | 'nearest-neighbor' | 'two-opt';
  stopOrder: Bin[];
  totalSteps: number;
  fullPath: Point[];
}
