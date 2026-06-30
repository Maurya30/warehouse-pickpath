import { useCallback, useEffect, useRef, useState } from 'react';
import type { Point } from '../warehouse/types';

const STEPS_PER_SECOND = 8;

interface PlayButtonProps {
  path: Point[];
  routeKey: string;
  onPositionChange: (position: Point | null) => void;
  compact?: boolean;
}

export function PlayButton({ path, routeKey, onPositionChange, compact = false }: PlayButtonProps) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const pathRef = useRef(path);
  pathRef.current = path;

  const stop = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    setPlaying(false);
    onPositionChange(null);
  }, [onPositionChange]);

  const play = useCallback(() => {
    const currentPath = pathRef.current;
    if (currentPath.length < 2) return;

    stop();
    setPlaying(true);
    onPositionChange(currentPath[0]);
    startTimeRef.current = performance.now();

    const animate = (now: number) => {
      const activePath = pathRef.current;
      const elapsed = (now - startTimeRef.current) / 1000;
      const stepIndex = Math.min(
        Math.floor(elapsed * STEPS_PER_SECOND),
        activePath.length - 1,
      );

      onPositionChange(activePath[stepIndex]);

      if (stepIndex < activePath.length - 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setPlaying(false);
        setTimeout(() => onPositionChange(null), 600);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
  }, [onPositionChange, stop]);

  useEffect(() => {
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  useEffect(() => {
    stop();
  }, [routeKey, stop]);

  const disabled = path.length < 2;

  return (
    <button
      type="button"
      onClick={playing ? stop : play}
      disabled={disabled}
      className={`flex items-center justify-center gap-1.5 font-semibold transition ${
        compact
          ? 'shrink-0 rounded px-2.5 py-1 text-xs'
          : 'w-full gap-2 rounded-lg px-4 py-3 text-sm'
      } ${
        disabled
          ? 'cursor-not-allowed bg-slate-100 text-slate-400'
          : playing
            ? 'bg-red-500 text-white hover:bg-red-600'
            : 'bg-emerald-600 text-white hover:bg-emerald-700'
      }`}
    >
      {playing ? (
        <>
          <span className="inline-block h-2 w-2 rounded-sm bg-white" />
          Stop
        </>
      ) : (
        <>
          <span className={compact ? 'text-xs' : 'text-base'}>▶</span>
          Play route
        </>
      )}
    </button>
  );
}
