import type { Point } from '../warehouse/types';

export const CELL_SIZE = 36;

/** Padding so bin labels, visit badges, PACK marker, and picker robot stay inside viewBox. */
export const GRID_VIEW_PADDING = {
  top: 22,
  right: 22,
  bottom: 20,
  left: 20,
};

export function toPixel(p: Point): { cx: number; cy: number } {
  return {
    cx: p.x * CELL_SIZE + CELL_SIZE / 2,
    cy: p.y * CELL_SIZE + CELL_SIZE / 2,
  };
}

export function gridViewBox(gridWidth: number, gridHeight: number): string {
  const contentW = gridWidth * CELL_SIZE;
  const contentH = gridHeight * CELL_SIZE;
  const { top, right, bottom, left } = GRID_VIEW_PADDING;
  const x = -left;
  const y = -top;
  const w = contentW + left + right;
  const h = contentH + top + bottom;
  return `${x} ${y} ${w} ${h}`;
}
