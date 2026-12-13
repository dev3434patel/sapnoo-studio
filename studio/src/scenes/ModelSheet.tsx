// Sapnoo model sheet: one pose per rig control, for checking the rig against
// the mascot and for briefing storyboard artists. Rendered as a still.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CREAM, INK} from '../lib/palette';
import {TITLE_FONT, loadTitleFont} from '../lib/fonts';
import {Sapnoo, type SapnooPose} from '../rig/Sapnoo';

loadTitleFont();

const POSES: Array<{label: string; pose: SapnooPose}> = [
  {label: 'rest', pose: {}},
  {label: 'blink 1', pose: {blink: 1}},
  {label: 'talk 1', pose: {talk: 1}},
  {label: 'trunkUp 1 (trumpet)', pose: {trunkUp: 1, earFlap: 0.7}},
  {label: 'trunkUp 0.4', pose: {trunkUp: 0.4}},
  {label: 'earFlap 1', pose: {earFlap: 1}},
  {label: 'bounce −1 / 1', pose: {bounce: -1}},
  {label: 'lookX −0.6', pose: {lookX: -0.6}},
  {label: 'lookX 0.6', pose: {lookX: 0.6, headTilt: 4}},
  {label: 'arms −68 (sill)', pose: {armL: -68, armR: -68}},
];

export const ModelSheet: React.FC = () => {
  const cols = 5;
  const cellW = 1920 / cols;
  return (
    <AbsoluteFill style={{backgroundColor: CREAM}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {POSES.map((p, i) => {
          const cx = cellW * (i % cols) + cellW / 2;
          const row = Math.floor(i / cols);
          const y = 470 + row * 520;
          return (
            <g key={p.label}>
              <Sapnoo x={cx} y={y} scale={0.29} strokePx={4} {...p.pose} />
              {p.label.startsWith('bounce') ? (
                <g opacity={0.35}>
                  <Sapnoo x={cx} y={y} scale={0.29} strokePx={4} bounce={1} shadow={false} />
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
      {POSES.map((p, i) => (
        <div
          key={p.label}
          style={{
            position: 'absolute',
            left: cellW * (i % cols),
            width: cellW,
            top: 476 + Math.floor(i / cols) * 520,
            textAlign: 'center',
            fontFamily: TITLE_FONT,
            fontWeight: 800,
            fontSize: 30,
            color: INK,
          }}
        >
          {p.label}
        </div>
      ))}
    </AbsoluteFill>
  );
};
