// Nani: Taara's grandmother, engine driver and storyteller. Slow, warm acting.
// Palette (show bible): skin #7A4E35 · hair #D9D9E3 (bun) · saree #2F8F5B · border #F2B33D ·
// glasses #1E1A2B. Head:body 1:3.
// Rig units: head 330 tall (y 60–390), body 990 (390–1380), feet at (500, 1380).
import React from 'react';
import {INK, TONGUE} from '../lib/palette';
import {type Pt, type RigPlacement, matrixAttr, placementMatrix} from './types';
import {type BasePose, Eye, Limb, Mouth, armPath, bounceTransform} from './common';

export const NANI_SKIN = '#7A4E35';
export const NANI_SKIN_D = '#653E28';
export const NANI_HAIR = '#D9D9E3';
export const NANI_SAREE = '#2F8F5B';
export const NANI_SAREE_D = '#257349';
export const NANI_BORDER = '#F2B33D';
export const NANI_GLASSES = '#1E1A2B';
const BLOUSE = '#F2B33D';
const CHEEK = '#B0675A';

export type NaniPose = BasePose;
export type NaniProps = RigPlacement & NaniPose;
export const NANI_ANCHOR: Pt = {x: 500, y: 1380};

export const Nani: React.FC<NaniProps> = (p) => {
  const sw = (p.strokePx ?? 4) / p.scale;
  const look = Math.max(-1, Math.min(1, p.lookX ?? 0));
  const fx = look * 26;
  const tilt = p.headTilt ?? 0;
  const m = placementMatrix(p, NANI_ANCHOR);
  const armL = armPath(395, 470, 380, p.armL ?? 6, -1, 0.12);
  const armR = armPath(605, 470, 380, p.armR ?? 6, 1, 0.12);

  return (
    <g transform={matrixAttr(m)}>
      <ellipse cx={500} cy={1385} rx={210} ry={26} fill={INK} opacity={0.12} />
      <g transform={bounceTransform((p.bounce ?? 0) * 0.6, 500, 1380)}>
        {/* feet */}
        {[440, 560].map((x) => (
          <ellipse key={x} cx={x} cy={1368} rx={56} ry={22} fill={NANI_SKIN} stroke={INK} strokeWidth={sw} />
        ))}
        {/* arms (blouse sleeves at the shoulder) */}
        <Limb d={armL.d} width={60} fill={NANI_SKIN} sw={sw} />
        <Limb d={armR.d} width={60} fill={NANI_SKIN} sw={sw} />
        <circle cx={armL.hand.x} cy={armL.hand.y} r={38} fill={NANI_SKIN} stroke={INK} strokeWidth={sw} />
        <circle cx={armR.hand.x} cy={armR.hand.y} r={38} fill={NANI_SKIN} stroke={INK} strokeWidth={sw} />
        {/* blouse */}
        <path d="M380 420 Q500 395 620 420 L640 600 L360 600 Z" fill={BLOUSE} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        {/* saree: long skirt with a golden border, and the pallu over the left shoulder */}
        <path
          d="M370 600 L630 600 Q700 980 720 1350 Q500 1375 280 1350 Q300 980 370 600 Z"
          fill={NANI_SAREE}
          stroke={INK}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <path d="M286 1290 Q500 1316 714 1290 L720 1350 Q500 1375 280 1350 Z" fill={NANI_BORDER} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        {[740, 880, 1020, 1160].map((y, i) => (
          <path key={y} d={`M${470 + i * 8} ${y} Q${500 + i * 8} ${y + 60} ${480 + i * 8} ${y + 120}`} fill="none" stroke={NANI_SAREE_D} strokeWidth={sw} strokeLinecap="round" />
        ))}
        <path
          d="M620 420 Q560 520 400 700 Q370 900 330 1000 L300 940 Q340 760 380 640 Q440 520 560 410 Z"
          fill={NANI_SAREE}
          stroke={INK}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <path d="M620 420 Q560 520 400 700" fill="none" stroke={NANI_BORDER} strokeWidth={22} strokeLinecap="round" />
        {/* neck */}
        <rect x={468} y={370} width={64} height={50} fill={NANI_SKIN_D} />
        {/* head */}
        <g transform={`rotate(${tilt.toFixed(1)} 500 390)`}>
          {/* bun */}
          <circle cx={500} cy={78} r={62} fill={NANI_HAIR} stroke={INK} strokeWidth={sw} />
          <ellipse cx={500} cy={220} rx={168} ry={160} fill={NANI_HAIR} stroke={INK} strokeWidth={sw} />
          <path
            d="M350 230 Q350 390 500 390 Q650 390 650 230 Q610 170 500 170 Q390 170 350 230 Z"
            fill={NANI_SKIN}
            stroke={INK}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* centre parting */}
          <path d="M340 232 Q420 150 500 168 Q580 150 660 232 Q590 196 500 196 Q410 196 340 232 Z" fill={NANI_HAIR} />
          <path d="M500 76 L500 196" stroke="#B8B8C8" strokeWidth={sw * 0.6} />
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={500 + s * 152} cy={280} rx={22} ry={32} fill={NANI_SKIN} stroke={INK} strokeWidth={sw} />
          ))}
          <g transform={`translate(${fx.toFixed(1)} 0)`}>
            <Eye x={448} y={272} rx={18} ry={22} blink={p.blink ?? 0} sw={sw} />
            <Eye x={552} y={272} rx={18} ry={22} blink={p.blink ?? 0} sw={sw} />
            {/* round glasses */}
            <g fill="none" stroke={NANI_GLASSES} strokeWidth={sw * 0.9}>
              <circle cx={448} cy={272} r={44} />
              <circle cx={552} cy={272} r={44} />
              <path d="M492 268 Q500 260 508 268 M404 266 L360 256 M596 266 L640 256" strokeLinecap="round" />
            </g>
            <path d="M416 214 Q448 204 476 214 M524 214 Q552 204 584 214" fill="none" stroke="#B8B8C8" strokeWidth={sw * 0.8} strokeLinecap="round" />
            <ellipse cx={420} cy={326} rx={26} ry={13} fill={CHEEK} opacity={0.6} />
            <ellipse cx={580} cy={326} rx={26} ry={13} fill={CHEEK} opacity={0.6} />
            <path d="M492 310 Q500 322 508 310" fill="none" stroke={NANI_SKIN_D} strokeWidth={sw * 0.7} strokeLinecap="round" />
            <Mouth x={500} y={340} w={62} talk={p.talk ?? 0} sw={sw} tongue={TONGUE} />
          </g>
        </g>
      </g>
    </g>
  );
};
