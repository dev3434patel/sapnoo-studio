// Sky backdrops: day #BFE3F7→#FFF6E5, dusk #7C6BC4→#FFB38A (horizon warm,
// as on the brand banner), night #1D2147 with stars #FFE9A8.
import React, {useId} from 'react';
import {random} from 'remotion';
import {SKIES, STAR, type SkyKind} from '../lib/palette';
import {safeId} from '../rig/types';
import {Sparkle} from './Sparkle';

export const Sky: React.FC<{
  kind: SkyKind;
  width: number;
  height: number;
  /** seconds, for the slow star twinkle */
  t?: number;
}> = ({kind, width, height, t = 0}) => {
  const id = `sky-${safeId(useId())}`;
  const p = SKIES[kind];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} />
          <stop offset="1" stopColor={p.bottom} />
        </linearGradient>
      </defs>
      <rect width={width} height={height} fill={`url(#${id})`} />
      {p.stars ? <Stars width={width} height={height * 0.72} t={t} /> : null}
    </g>
  );
};

/** Calm stars: opacity breathes over 3–5 s per star (never a flash). */
const Stars: React.FC<{width: number; height: number; t: number}> = ({width, height, t}) => {
  const count = Math.round((width * height) / 26000);
  const items = Array.from({length: count}, (_, i) => {
    const x = random(`star-x-${i}`) * width;
    const y = random(`star-y-${i}`) * height;
    const period = 3 + random(`star-p-${i}`) * 2;
    const phase = random(`star-ph-${i}`) * Math.PI * 2;
    const base = 0.45 + random(`star-o-${i}`) * 0.4;
    const op = base + 0.15 * Math.sin((t / period) * Math.PI * 2 + phase);
    const big = random(`star-b-${i}`) < 0.22;
    return big ? (
      <Sparkle key={i} x={x} y={y} r={8 + random(`star-r-${i}`) * 10} fill={STAR} opacity={op} />
    ) : (
      <circle key={i} cx={x} cy={y} r={2 + random(`star-r-${i}`) * 2.5} fill={STAR} opacity={op} />
    );
  });
  return <g>{items}</g>;
};
