import type { Point } from '../warehouse/types';
import { toPixel } from '../utils/gridCoords';

interface PickerRobotProps {
  position: Point;
}

/** Small forklift-style picker marker for route animation. */
export function PickerRobot({ position }: PickerRobotProps) {
  const { cx, cy } = toPixel(position);

  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <rect
        x={-10}
        y={-8}
        width={20}
        height={14}
        rx={4}
        className="fill-emerald-500 stroke-white"
        strokeWidth={2}
      />
      <circle cx={-4} cy={-3} r={2} className="fill-white" />
      <circle cx={4} cy={-3} r={2} className="fill-white" />
      <rect x={-12} y={4} width={6} height={4} rx={1} className="fill-emerald-700" />
      <rect x={6} y={4} width={6} height={4} rx={1} className="fill-emerald-700" />
      <rect x={-3} y={-12} width={6} height={5} rx={1} className="fill-amber-400 stroke-amber-600" strokeWidth={1} />
    </g>
  );
}
