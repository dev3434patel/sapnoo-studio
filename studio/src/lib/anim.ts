// Small animation helpers shared by rigs and scenes.
import {Easing, interpolate} from 'remotion';

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Sapnoo house curves: calm entrances, soft landings. */
export const EASE = {
  /** default on-screen move */
  calm: Easing.bezier(0.4, 0, 0.2, 1),
  /** entrances: decelerate and land softly */
  arrive: Easing.bezier(0.2, 0.55, 0.3, 1),
  /** playful pop with a small overshoot */
  pop: Easing.bezier(0.34, 1.45, 0.64, 1),
  /** ambient sine in-out */
  sine: Easing.inOut(Easing.sin),
};

/** interpolate() with both ends clamped. */
export const tween = (
  frame: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = EASE.calm,
) =>
  interpolate(frame, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Smooth 0→1→0 bump between a and b (sin² window). */
export const bump = (frame: number, a: number, b: number) => {
  if (frame <= a || frame >= b) return 0;
  const t = (frame - a) / (b - a);
  return Math.sin(Math.PI * t) ** 2;
};

/** A blink lasting 5 frames starting at `at` (0→1→0). */
export const blinkAt = (frame: number, at: number) => {
  const d = frame - at;
  if (d < 0 || d > 5) return 0;
  return [0.45, 1, 1, 0.55, 0.15, 0][d];
};

/** Sum of blinks; pass the frames where each blink starts. */
export const blinks = (frame: number, starts: number[]) =>
  Math.min(1, starts.reduce((acc, s) => acc + blinkAt(frame, s), 0));

/**
 * Procedural talk curve from syllables: [startFrame, endFrame, strength].
 * Used until a Rhubarb track exists for the line.
 */
export const syllableTalk = (
  frame: number,
  syllables: Array<[number, number, number?]>,
) =>
  Math.min(
    1,
    syllables.reduce((acc, [a, b, s = 1]) => acc + s * bump(frame, a, b), 0),
  );

// --- Rhubarb Lip Sync -------------------------------------------------------
// Rhubarb's JSON export: {"mouthCues":[{"start":0.0,"end":0.12,"value":"X"}]}
// Shapes A–H plus X (rest). Sapnoo's trunk covers his mouth, so for him a
// shape only drives how strongly the trunk wiggles and the cheeks lift.
export type RhubarbShape = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';
export type RhubarbCue = {start: number; end: number; value: RhubarbShape};

export const RHUBARB_TALK: Record<RhubarbShape, number> = {
  X: 0, // rest
  A: 0.15, // M, B, P (closed)
  B: 0.45, // most consonants
  C: 0.7, // EH, AE
  D: 1, // AA (wide open)
  E: 0.6, // AO, ER
  F: 0.4, // UW, OW, W
  G: 0.35, // F, V
  H: 0.55, // L
};

/** Shape at a time in seconds (X when outside every cue). */
export const rhubarbShapeAt = (cues: RhubarbCue[], t: number): RhubarbShape =>
  cues.find((c) => t >= c.start && t < c.end)?.value ?? 'X';

/** Talk amount (0–1) at a time, eased across cue boundaries. */
export const rhubarbTalkAt = (cues: RhubarbCue[], t: number, blendSec = 0.04) => {
  const now = RHUBARB_TALK[rhubarbShapeAt(cues, t)];
  const before = RHUBARB_TALK[rhubarbShapeAt(cues, t - blendSec)];
  return (now + before) / 2;
};
