// Soft parallax clouds from the brand's puff() and cloud_bank().
import React from 'react';
import {random} from 'remotion';
import {SKIES, type SkyKind} from '../lib/palette';

const mod = (v: number, m: number) => ((v % m) + m) % m;

/** build.py puff(): a small cloud from three circles and a rounded base. */
export const Puff: React.FC<{x: number; y: number; r: number; color: string; opacity?: number}> = ({
  x,
  y,
  r,
  color,
  opacity = 1,
}) => (
  <g fill={color} opacity={opacity}>
    <circle cx={x} cy={y} r={r} />
    <circle cx={x + r * 0.9} cy={y + r * 0.25} r={r * 0.75} />
    <circle cx={x - r * 0.85} cy={y + r * 0.3} r={r * 0.65} />
    <rect x={x - r * 1.4} y={y + r * 0.2} width={r * 3.1} height={r * 0.75} rx={r * 0.37} />
  </g>
);

/** build.py cloud_bank(), made tileable so it can scroll forever. */
const bankCircles = (seed: string, tile: number, rmin: number, rmax: number, step: number) => {
  const out: Array<{x: number; dy: number; r: number}> = [];
  let x = 0;
  let i = 0;
  while (x < tile) {
    const r = rmin + random(`${seed}-r-${i}`) * (rmax - rmin);
    out.push({x, dy: (random(`${seed}-y-${i}`) - 0.5) * 0.36 * r, r});
    x += r * step;
    i++;
  }
  // stretch so the last circle meets the first one of the next tile
  const k = tile / x;
  return out.map((c) => ({...c, x: c.x * k}));
};

export const CloudBank: React.FC<{
  y: number;
  width: number;
  height: number;
  color: string;
  seed: string;
  rmin: number;
  rmax: number;
  /** horizontal scroll in px (positive moves the bank left) */
  scroll: number;
  step?: number;
  /** darker copy peeking above the bank's top edge */
  rim?: {color: string; px: number; opacity?: number};
}> = ({y, width, height, color, seed, rmin, rmax, scroll, step = 0.75, rim}) => {
  const tile = 1600;
  const circles = bankCircles(seed, tile, rmin, rmax, step);
  const off = -mod(scroll, tile);
  const copies = Math.ceil((width + rmax * 2) / tile) + 1;
  const shape = Array.from({length: copies}, (_, c) =>
    circles.map((ci, i) => <circle key={`${c}-${i}`} cx={off + c * tile + ci.x} cy={y + ci.dy} r={ci.r} />),
  );
  return (
    <g>
      {rim ? (
        <g fill={rim.color} opacity={rim.opacity ?? 1} transform={`translate(0 ${-rim.px})`}>
          {shape}
        </g>
      ) : null}
      <g fill={color}>
        {shape}
        <rect x={-10} y={y} width={width + 20} height={height - y + 10} />
      </g>
    </g>
  );
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) =>
  '#' +
  hex(a)
    .map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0'))
    .join('');

/**
 * Layered cloud floor, back → front. Three layers is the brand banner; taller
 * frames add layers that blend from the far colour to the near one, each a
 * little bigger and faster (parallax) than the one behind it.
 */
export const CloudFloor: React.FC<{
  kind: SkyKind;
  width: number;
  height: number;
  /** y of the back bank's centre line */
  top: number;
  camX: number;
  t: number;
  /** vertical spacing between banks */
  gap?: number;
  size?: number;
  layers?: number;
}> = ({kind, width, height, top, camX, t, gap = 70, size = 1, layers = 3}) => {
  const {banks, rim} = SKIES[kind];
  const [far, mid, near] = banks;
  const colorAt = (k: number) => {
    if (layers === 3) return [far, mid, near][k];
    const u = k / (layers - 1);
    return u < 0.5 ? mix(far, mid, u * 2) : mix(mid, near, (u - 0.5) * 2);
  };
  return (
    <g>
      {Array.from({length: layers}, (_, k) => {
        const grow = 1 + k * 0.12;
        return (
          <CloudBank
            key={k}
            y={top + gap * k * (1 + k * 0.06)}
            width={width}
            height={height}
            color={colorAt(k)}
            seed={`bank${k}`}
            rmin={(60 + k * 10) * size * grow}
            rmax={(110 + k * 15) * size * grow}
            scroll={camX * (0.7 + k * 0.22) + t * (6 + k * 3)}
            step={k === layers - 1 ? 0.7 : 0.75}
            rim={k > 0 ? {color: rim, px: 7 * size * grow, opacity: 0.35 + (0.5 * k) / layers} : undefined}
          />
        );
      })}
    </g>
  );
};

/** Drifting puffs on two depths. `band` limits them to a vertical range. */
export const SkyPuffs: React.FC<{
  kind: SkyKind;
  width: number;
  band: [number, number];
  camX: number;
  t: number;
  count?: number;
  size?: number;
}> = ({kind, width, band, camX, t, count = 7, size = 1}) => {
  const color = SKIES[kind].puff;
  const span = width + 600;
  return (
    <g>
      {Array.from({length: count}, (_, i) => {
        const depth = 0.18 + random(`puff-d-${i}`) * 0.35;
        const r = (26 + depth * 70) * size;
        const x0 = random(`puff-x-${i}`) * span;
        const x = mod(x0 - camX * depth - t * (5 + depth * 14), span) - 300;
        const y = band[0] + random(`puff-y-${i}`) * (band[1] - band[0]);
        return <Puff key={i} x={x} y={y} r={r} color={color} opacity={0.55 + depth} />;
      })}
    </g>
  );
};
