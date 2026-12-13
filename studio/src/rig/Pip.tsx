// Pip, the mynah bird who copies every sound. Small and fast, heavy squash and stretch.
// Palette (show bible): body #2B2B35 · beak, eye patch, legs #F7C531.
// Rig units: 1000 box, feet at (500, 980). At scale 0.2 he is ~150 px tall on a 1080p frame.
import React from 'react';
import {INK} from '../lib/palette';
import {type Pt, type RigPlacement, matrixAttr, placementMatrix} from './types';
import {type BasePose, Eye, bounceTransform} from './common';

export const PIP_BODY = '#2B2B35';
export const PIP_BODY_L = '#44445A';
export const PIP_YELLOW = '#F7C531';
const PIP_WING_TIP = '#5A5A70';

export type PipPose = BasePose & {
  /** 0 folded … 1 wings fully up (a flap is a fast 0→1→0) */
  wing?: number;
};
export type PipProps = RigPlacement & PipPose;

export const PIP_ANCHOR: Pt = {x: 500, y: 980};

export const Pip: React.FC<PipProps> = (p) => {
  const sw = (p.strokePx ?? 4) / p.scale;
  const blink = p.blink ?? 0;
  const talk = Math.max(0, Math.min(1, p.talk ?? 0));
  const look = Math.max(-1, Math.min(1, p.lookX ?? 0));
  const wing = Math.max(0, Math.min(1, p.wing ?? 0));
  const tilt = p.headTilt ?? 0;
  const fx = look * 40;
  const m = placementMatrix(p, PIP_ANCHOR);
  const wingL = -wing * 95 - (p.armL ?? 0);
  const wingR = wing * 95 + (p.armR ?? 0);

  const wingShape = (side: -1 | 1, deg: number) => {
    const sx = 500 + side * 150;
    const sy = 600;
    return (
      <g transform={`rotate(${deg.toFixed(1)} ${sx} ${sy})`}>
        <path
          d={`M${sx} ${sy - 40} C${sx + side * 130} ${sy - 20} ${sx + side * 150} ${sy + 150} ${sx + side * 60} ${sy + 230} C${sx + side * 20} ${sy + 160} ${sx - side * 20} ${sy + 60} ${sx} ${sy - 40} Z`}
          fill={PIP_BODY_L}
          stroke={INK}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <path
          d={`M${sx + side * 70} ${sy + 150} L${sx + side * 60} ${sy + 230} L${sx + side * 30} ${sy + 170}`}
          fill={PIP_WING_TIP}
          stroke={INK}
          strokeWidth={sw * 0.6}
          strokeLinejoin="round"
        />
      </g>
    );
  };

  return (
    <g transform={matrixAttr(m)}>
      <ellipse cx={500} cy={985} rx={150} ry={22} fill={INK} opacity={0.12} />
      <g transform={bounceTransform((p.bounce ?? 0) * 2, 500, 980)}>
        {/* legs */}
        {[455, 545].map((lx) => (
          <g key={lx} stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d={`M${lx} 840 L${lx} 970`} stroke={PIP_YELLOW} strokeWidth={26} />
            <path d={`M${lx - 40} 978 L${lx + 40} 978 M${lx} 978 L${lx} 960`} stroke={PIP_YELLOW} strokeWidth={20} />
          </g>
        ))}
        {/* tail */}
        <path
          d="M360 720 C260 760 200 820 170 880 C240 870 300 840 380 790 Z"
          fill={PIP_BODY}
          stroke={INK}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        {/* body: one round shape, head merged in, like a little egg */}
        <path
          d="M500 330 C690 330 740 520 720 650 C700 800 610 870 500 870 C390 870 300 800 280 650 C260 520 310 330 500 330 Z"
          fill={PIP_BODY}
          stroke={INK}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <ellipse cx={500} cy={700} rx={120} ry={110} fill={PIP_BODY_L} opacity={0.7} />
        {wingShape(-1, wingL)}
        {wingShape(1, wingR)}
        {/* head features */}
        <g transform={`rotate(${tilt.toFixed(1)} 500 560)`}>
          {/* crest */}
          <path
            d="M480 335 C470 270 500 230 540 220 C520 260 530 300 520 335 Z"
            fill={PIP_BODY}
            stroke={INK}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* yellow eye patches */}
          {[-1, 1].map((s) => (
            <path
              key={s}
              d={`M${500 + s * 70 + fx} 430 C${500 + s * 150 + fx} 420 ${500 + s * 160 + fx} 500 ${500 + s * 110 + fx} 520 C${500 + s * 80 + fx} 500 ${500 + s * 60 + fx} 470 ${500 + s * 70 + fx} 430 Z`}
              fill={PIP_YELLOW}
              stroke={INK}
              strokeWidth={sw * 0.6}
              strokeLinejoin="round"
            />
          ))}
          <Eye x={430 + fx} y={455} rx={28} ry={36} blink={blink} sw={sw} />
          <Eye x={570 + fx} y={455} rx={28} ry={36} blink={blink} sw={sw} />
          {/* beak: upper and lower halves, the lower drops when talking */}
          <g transform={`translate(${fx * 1.1} 0)`} stroke={INK} strokeWidth={sw} strokeLinejoin="round">
            <path d={`M462 548 L500 ${585 + talk * 95} L538 548 Z`} fill="#E0A81E" />
            <path d={`M455 520 Q500 470 545 520 L500 ${600 - talk * 30} Z`} fill={PIP_YELLOW} />
            <circle cx={485} cy={510} r={5} fill={INK} stroke="none" />
          </g>
        </g>
      </g>
    </g>
  );
};
