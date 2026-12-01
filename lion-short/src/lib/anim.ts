import {Easing, interpolate} from 'remotion';

const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type Vec3 = [number, number, number];

/** Clamped interpolation with a smooth ease by default. */
export const ease = (
  t: number,
  input: [number, number],
  output: [number, number],
  easing: (n: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(t, input, output, {...clampOpts, easing});

/** 0 -> 1 over [a, b], eased. */
export const ramp = (t: number, a: number, b: number, easing?: (n: number) => number) =>
  ease(t, [a, b], [0, 1], easing);

/** Multi-keyframe clamped interpolation. */
export const keys = (t: number, input: number[], output: number[], easing = Easing.inOut(Easing.sin)) =>
  interpolate(t, input, output, {...clampOpts, easing});

export const mixVec = (a: Vec3, b: Vec3, p: number): Vec3 => [
  a[0] + (b[0] - a[0]) * p,
  a[1] + (b[1] - a[1]) * p,
  a[2] + (b[2] - a[2]) * p,
];

/** 0..1 eyelid closure. Blinks every ~2-3 s, offset by seed so characters don't sync. */
export const blinkAmount = (frame: number, seed = 0) => {
  const period = 68 + ((seed * 17) % 20); // 68-87 frames ~ 2.3-2.9 s
  const t = (frame + seed * 31 + 20) % period;
  const dur = 7;
  if (t > dur) return 0;
  return Math.sin((t / dur) * Math.PI);
};

/** Subtle idle breathing scale factor. */
export const breathe = (frame: number, seed = 0, amount = 0.025) =>
  1 + Math.sin((frame / 30) * Math.PI * 2 * 0.45 + seed) * amount;

/**
 * A single hop. Returns height offset and a squash/stretch factor
 * (<1 squashed, >1 stretched) including anticipation and landing.
 */
export const hop = (t: number, start: number, duration: number, height: number) => {
  const anticipation = 5;
  const landing = 6;
  const end = start + duration;
  if (t < start - anticipation || t > end + landing) return {y: 0, squash: 1, progress: t < start ? 0 : 1};
  if (t < start) {
    const p = (t - (start - anticipation)) / anticipation;
    return {y: 0, squash: 1 - 0.2 * Math.sin(p * Math.PI * 0.5), progress: 0};
  }
  if (t <= end) {
    const p = (t - start) / duration;
    const stretch = 1 + 0.16 * Math.pow(Math.cos(p * Math.PI), 2);
    return {y: 4 * height * p * (1 - p), squash: stretch, progress: p};
  }
  const p = (t - end) / landing;
  return {y: 0, squash: 1 - 0.22 * Math.sin(p * Math.PI) * (1 - p * 0.3), progress: 1};
};
