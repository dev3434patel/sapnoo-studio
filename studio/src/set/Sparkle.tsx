// Brand sparkle (build.py `sparkle()`): a soft four-point star.
import React from 'react';
import {random} from 'remotion';
import {CREAM, EAR, GLOW, INK, STAR} from '../lib/palette';
import {tween, EASE} from '../lib/anim';

export const sparklePath = (x: number, y: number, r: number) => {
  const k = r * 0.28;
  const f = (v: number) => v.toFixed(1);
  return (
    `M${f(x)} ${f(y - r)} Q${f(x + k)} ${f(y - k)} ${f(x + r)} ${f(y)} ` +
    `Q${f(x + k)} ${f(y + k)} ${f(x)} ${f(y + r)} Q${f(x - k)} ${f(y + k)} ${f(x - r)} ${f(y)} ` +
    `Q${f(x - k)} ${f(y - k)} ${f(x)} ${f(y - r)} Z`
  );
};

export const Sparkle: React.FC<{
  x: number;
  y: number;
  r: number;
  fill?: string;
  opacity?: number;
  stroke?: string;
  strokeWidth?: number;
  rotate?: number;
}> = ({x, y, r, fill = STAR, opacity = 1, stroke, strokeWidth = 0, rotate = 0}) => (
  <path
    d={sparklePath(x, y, r)}
    fill={fill}
    opacity={opacity}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinejoin="round"
    transform={rotate ? `rotate(${rotate.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})` : undefined}
  />
);

const DAY_COLORS = [GLOW, STAR, EAR, CREAM, GLOW, STAR];

/**
 * A small, calm sparkle burst: sparkles drift outward on an upward fan, grow,
 * then shrink and fade. No flashes and no full-frame brightness change.
 */
export const SparkleBurst: React.FC<{
  x: number;
  y: number;
  /** frames since the burst started */
  age: number;
  count?: number;
  radius?: number;
  size?: number;
  life?: number;
  seed?: string;
  /** ink outline in px (keeps pale sparkles readable on a day sky) */
  strokePx?: number;
  colors?: string[];
}> = ({x, y, age, count = 10, radius = 230, size = 30, life = 34, seed = 'burst', strokePx = 3, colors = DAY_COLORS}) => {
  if (age < 0 || age > life) return null;
  const items = Array.from({length: count}, (_, i) => {
    // fan from 200° to 340° (up-left → up-right), a couple lower ones sideways
    const a0 = 195 + (150 * i) / (count - 1);
    const ang = ((a0 + (random(`${seed}-a-${i}`) - 0.5) * 14) * Math.PI) / 180;
    const dist = radius * (0.55 + 0.45 * random(`${seed}-d-${i}`));
    const delay = Math.floor(random(`${seed}-t-${i}`) * 5);
    const a = age - delay;
    if (a < 0) return null;
    // start a little way out from the tip so sparkles never pile up
    const travel = tween(a, [0, life - delay], [0.22, 1], EASE.arrive);
    const grow = tween(a, [0, 7], [0.2, 1], EASE.pop);
    const fade = tween(a, [life * 0.55, life - delay], [1, 0], EASE.sine);
    const r = size * (0.55 + 0.6 * random(`${seed}-s-${i}`)) * grow * (0.6 + 0.4 * fade);
    const px = x + Math.cos(ang) * dist * travel;
    const py = y + Math.sin(ang) * dist * travel - 18 * travel;
    return (
      <Sparkle
        key={i}
        x={px}
        y={py}
        r={r}
        fill={colors[i % colors.length]}
        opacity={fade}
        stroke={INK}
        strokeWidth={strokePx}
        rotate={(random(`${seed}-r-${i}`) - 0.5) * 30 + travel * 20}
      />
    );
  });
  return <g>{items}</g>;
};
