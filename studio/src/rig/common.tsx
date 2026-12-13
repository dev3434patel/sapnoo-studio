// Shared pieces for the simpler character rigs (Taara, Nani, Pip).
import React from 'react';
import {INK, WHITE} from '../lib/palette';
import {f1} from './types';

/** Pose values every character understands. All optional; 0 is rest. */
export type BasePose = {
  /** 0 open … 1 closed */
  blink?: number;
  /** 0 … 1 mouth (or beak) open */
  talk?: number;
  /** −1 look left … 1 look right */
  lookX?: number;
  /** −1 squash … 1 stretch, anchored at the feet */
  bounce?: number;
  /** head tilt in degrees */
  headTilt?: number;
  /** arm (or wing) lift in degrees; positive lifts outward */
  armL?: number;
  armR?: number;
};

/** Squash and stretch about the ground point, volume roughly preserved. */
export const bounceTransform = (bounce: number, ax: number, ay: number) => {
  const sy = 1 + 0.06 * bounce;
  const sx = 1 - 0.04 * bounce;
  return `translate(${ax} ${ay}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-ax} ${-ay})`;
};

/** A simple cartoon eye: tall ink oval with two highlights; closes to a smile line. */
export const Eye: React.FC<{x: number; y: number; rx: number; ry: number; blink: number; sw: number}> = ({
  x,
  y,
  rx,
  ry,
  blink,
  sw,
}) => {
  if (blink > 0.85) {
    return (
      <path
        d={`M${f1(x - rx * 0.95)} ${f1(y - ry * 0.05)} Q${f1(x)} ${f1(y + ry * 0.45)} ${f1(x + rx * 0.95)} ${f1(y - ry * 0.05)}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw * 0.9}
        strokeLinecap="round"
      />
    );
  }
  const s = Math.max(0.08, 1 - blink);
  const hl = Math.max(0, 1 - blink * 1.8);
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(1 ${s.toFixed(3)}) translate(${f1(-x)} ${f1(-y)})`}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={INK} />
      <circle cx={x + rx * 0.36} cy={y - ry * 0.36} r={rx * 0.38} fill={WHITE} opacity={hl} />
      <circle cx={x - rx * 0.3} cy={y + ry * 0.36} r={rx * 0.17} fill={WHITE} opacity={hl} />
    </g>
  );
};

/** A rounded limb drawn as a thick outlined stroke (ink under, fill on top). */
export const Limb: React.FC<{d: string; width: number; fill: string; sw: number}> = ({d, width, fill, sw}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={width + sw * 2} />
    <path d={d} stroke={fill} strokeWidth={width} />
  </g>
);

/** Arm from shoulder (sx, sy) of length len, swung by deg (0 hangs down, + lifts outward). */
export const armPath = (sx: number, sy: number, len: number, deg: number, side: -1 | 1, bend = 0.18) => {
  const r = ((deg + 8) * Math.PI) / 180;
  const ex = sx + side * Math.sin(r) * len;
  const ey = sy + Math.cos(r) * len;
  const mx = (sx + ex) / 2 + side * len * bend * Math.cos(r);
  const my = (sy + ey) / 2 - len * bend * 0.2;
  return {d: `M${f1(sx)} ${f1(sy)} Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`, hand: {x: ex, y: ey}};
};

/** Mouth from a closed smile (talk 0) to an open rounded "ah" (talk 1). */
export const Mouth: React.FC<{x: number; y: number; w: number; talk: number; sw: number; tongue: string}> = ({
  x,
  y,
  w,
  talk,
  sw,
  tongue,
}) => {
  if (talk < 0.08) {
    return (
      <path
        d={`M${f1(x - w / 2)} ${f1(y)} Q${f1(x)} ${f1(y + w * 0.42)} ${f1(x + w / 2)} ${f1(y)}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw * 0.8}
        strokeLinecap="round"
      />
    );
  }
  const h = w * (0.25 + 0.55 * talk);
  const ww = w * (0.9 - 0.2 * talk);
  return (
    <g>
      <path
        d={`M${f1(x - ww / 2)} ${f1(y)} Q${f1(x)} ${f1(y - h * 0.15)} ${f1(x + ww / 2)} ${f1(y)} Q${f1(x + ww / 2)} ${f1(y + h)} ${f1(x)} ${f1(y + h)} Q${f1(x - ww / 2)} ${f1(y + h)} ${f1(x - ww / 2)} ${f1(y)} Z`}
        fill={INK}
        stroke={INK}
        strokeWidth={sw * 0.5}
        strokeLinejoin="round"
      />
      <ellipse cx={x} cy={y + h * 0.72} rx={ww * 0.28} ry={h * 0.22} fill={tongue} />
    </g>
  );
};
