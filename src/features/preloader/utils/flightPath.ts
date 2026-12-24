export type PathSample = {
  x: number;
  y: number;
  scale: number;
  rotation: number;
};

type Point2D = { x: number; y: number };

const CONTROL_POINTS: Point2D[] = [
  { x: -42, y: -20 },
  { x: -10, y: 20 },
  { x: 26, y: -12 },
  { x: 0, y: 0 },
  { x: -48, y: 18 },
];

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/**
 * Samples a smooth orbital curve looping around the center and gliding across
 * dead-center to reveal the *.- logo before exiting off-screen.
 */
export function sampleBatOrbitPath(progress: number): PathSample {
  const t = Math.max(0, Math.min(1, progress));
  const segments = CONTROL_POINTS.length - 1;
  const scaled = t * segments;
  const idx = Math.min(segments - 1, Math.floor(scaled));
  const localT = scaled - idx;

  const p0 = CONTROL_POINTS[Math.max(0, idx - 1)];
  const p1 = CONTROL_POINTS[idx];
  const p2 = CONTROL_POINTS[Math.min(segments, idx + 1)];
  const p3 = CONTROL_POINTS[Math.min(segments, idx + 2)];

  const x = catmullRom(p0.x, p1.x, p2.x, p3.x, localT);
  const y = catmullRom(p0.y, p1.y, p2.y, p3.y, localT);

  // Scale smoothly from distant (0.28x) to foreground (1.15x) as it sweeps across center
  const scale = 0.28 + Math.pow(t, 1.15) * 0.87;
  // Subtle banking angle following vertical arc
  const rotation = Math.sin(t * Math.PI * 2) * 14 - 4;

  return { x, y, scale, rotation };
}
