// Taara, 6: the curious girl who rides the Sky Train with her Nani.
// Palette (show bible): skin #8D5A3B · hair #1E1A2B (two puffs) · kurta-dress #F2B33D ·
// trim #1FA39A · sneakers #E4513A. Head:body 1:2.2, eyes 18% of head height.
// Rig units: head 400 tall (y 120–520), body 880 (520–1400), feet at (500, 1400).
import React from 'react';
import {INK, TONGUE} from '../lib/palette';
import {type Pt, type RigPlacement, matrixAttr, placementMatrix} from './types';
import {type BasePose, Eye, Limb, Mouth, armPath, bounceTransform} from './common';

export const TAARA_SKIN = '#8D5A3B';
export const TAARA_SKIN_D = '#76472C';
export const TAARA_HAIR = '#1E1A2B';
export const TAARA_DRESS = '#F2B33D';
export const TAARA_TRIM = '#1FA39A';
export const TAARA_SHOES = '#E4513A';
const CHEEK = '#C9766A';
const LEGGINGS = '#1FA39A';

export type TaaraPose = BasePose;
export type TaaraProps = RigPlacement & TaaraPose;
export const TAARA_ANCHOR: Pt = {x: 500, y: 1400};

export const Taara: React.FC<TaaraProps> = (p) => {
  const sw = (p.strokePx ?? 4) / p.scale;
  const look = Math.max(-1, Math.min(1, p.lookX ?? 0));
  const fx = look * 34;
  const tilt = p.headTilt ?? 0;
  const m = placementMatrix(p, TAARA_ANCHOR);
  const armL = armPath(395, 640, 300, p.armL ?? 10, -1);
  const armR = armPath(605, 640, 300, p.armR ?? 10, 1);

  return (
    <g transform={matrixAttr(m)}>
      <ellipse cx={500} cy={1405} rx={190} ry={26} fill={INK} opacity={0.12} />
      <g transform={bounceTransform(p.bounce ?? 0, 500, 1400)}>
        {/* legs and sneakers */}
        {[450, 550].map((lx) => (
          <g key={lx}>
            <Limb d={`M${lx} 1080 L${lx} 1330`} width={62} fill={LEGGINGS} sw={sw} />
            <path
              d={`M${lx - 52} 1400 Q${lx - 52} 1320 ${lx} 1320 Q${lx + 70} 1320 ${lx + 74} 1400 Z`}
              fill={TAARA_SHOES}
              stroke={INK}
              strokeWidth={sw}
              strokeLinejoin="round"
            />
            <path d={`M${lx - 46} 1385 L${lx + 68} 1385`} stroke="#FFFFFF" strokeWidth={sw * 1.2} />
          </g>
        ))}
        {/* arms behind the dress edge */}
        <Limb d={armL.d} width={56} fill={TAARA_SKIN} sw={sw} />
        <Limb d={armR.d} width={56} fill={TAARA_SKIN} sw={sw} />
        <circle cx={armL.hand.x} cy={armL.hand.y} r={36} fill={TAARA_SKIN} stroke={INK} strokeWidth={sw} />
        <circle cx={armR.hand.x} cy={armR.hand.y} r={36} fill={TAARA_SKIN} stroke={INK} strokeWidth={sw} />
        {/* kurta-dress: A-line with a teal trim at hem and neck */}
        <path
          d="M410 560 Q500 540 590 560 L640 700 L700 1110 Q500 1150 300 1110 L360 700 Z"
          fill={TAARA_DRESS}
          stroke={INK}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <path d="M312 1060 Q500 1100 688 1060 L700 1110 Q500 1150 300 1110 Z" fill={TAARA_TRIM} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M440 556 Q500 620 560 556" fill="none" stroke={TAARA_TRIM} strokeWidth={26} strokeLinecap="round" />
        {[700, 790, 880].map((y) => (
          <circle key={y} cx={500} cy={y} r={11} fill={TAARA_TRIM} />
        ))}
        {/* sleeves */}
        {[-1, 1].map((s) => (
          <path
            key={s}
            d={`M${500 + s * 90} 560 Q${500 + s * 170} 580 ${500 + s * 175} 700 L${500 + s * 120} 720 Z`}
            fill={TAARA_DRESS}
            stroke={INK}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        ))}
        {/* neck */}
        <rect x={470} y={500} width={60} height={70} fill={TAARA_SKIN_D} />
        {/* head */}
        <g transform={`rotate(${tilt.toFixed(1)} 500 520)`}>
          {/* hair puffs */}
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={500 + s * 200} cy={190} r={92} fill={TAARA_HAIR} stroke={INK} strokeWidth={sw} />
              <path d={`M${500 + s * 150} 248 L${500 + s * 165} 268`} stroke={TAARA_TRIM} strokeWidth={30} strokeLinecap="round" />
            </g>
          ))}
          <ellipse cx={500} cy={340} rx={200} ry={190} fill={TAARA_HAIR} stroke={INK} strokeWidth={sw} />
          {/* face */}
          <path
            d="M330 330 Q330 520 500 520 Q670 520 670 330 Q620 250 500 250 Q380 250 330 330 Z"
            fill={TAARA_SKIN}
            stroke={INK}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {/* fringe */}
          <path d="M318 330 Q380 220 500 228 Q620 220 682 330 Q600 286 540 300 Q510 262 470 296 Q400 286 318 330 Z" fill={TAARA_HAIR} />
          {/* ears */}
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={500 + s * 172} cy={390} rx={26} ry={36} fill={TAARA_SKIN} stroke={INK} strokeWidth={sw} />
          ))}
          <g transform={`translate(${fx.toFixed(1)} 0)`}>
            {/* eyes: 72 units tall = 18% of the 400-unit head */}
            <Eye x={440} y={380} rx={27} ry={36} blink={p.blink ?? 0} sw={sw} />
            <Eye x={560} y={380} rx={27} ry={36} blink={p.blink ?? 0} sw={sw} />
            <path d="M405 326 Q440 312 470 324 M530 324 Q560 312 595 326" fill="none" stroke={INK} strokeWidth={sw * 0.8} strokeLinecap="round" />
            <ellipse cx={405} cy={440} rx={30} ry={16} fill={CHEEK} opacity={0.7} />
            <ellipse cx={595} cy={440} rx={30} ry={16} fill={CHEEK} opacity={0.7} />
            <path d="M494 420 Q500 432 506 420" fill="none" stroke={TAARA_SKIN_D} strokeWidth={sw * 0.7} strokeLinecap="round" />
            <Mouth x={500} y={456} w={70} talk={p.talk ?? 0} sw={sw} tongue={TONGUE} />
          </g>
        </g>
      </g>
    </g>
  );
};
