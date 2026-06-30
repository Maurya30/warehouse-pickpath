import type { Bin } from '../warehouse/types';

const ANIMATION_MS = 600;

export function interpolateBins(from: Bin[], to: Bin[], t: number): Bin[] {
  return to.map((target) => {
    const source = from.find((b) => b.id === target.id)!;
    return {
      ...target,
      position: {
        x: source.position.x + (target.position.x - source.position.x) * t,
        y: source.position.y + (target.position.y - source.position.y) * t,
      },
    };
  });
}

export function animateBinPositions(
  from: Bin[],
  to: Bin[],
  onFrame: (bins: Bin[]) => void,
  onComplete: () => void,
): () => void {
  const start = performance.now();
  let frameId = 0;

  const step = (now: number) => {
    const t = Math.min((now - start) / ANIMATION_MS, 1);
    onFrame(interpolateBins(from, to, t));
    if (t < 1) {
      frameId = requestAnimationFrame(step);
    } else {
      onComplete();
    }
  };

  frameId = requestAnimationFrame(step);

  return () => cancelAnimationFrame(frameId);
}
