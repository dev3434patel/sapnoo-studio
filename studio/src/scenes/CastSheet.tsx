// Cast line-up for checking the rigs on model: Nani, Taara, Sapnoo, Pip, at rest and talking.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CREAM, INK} from '../lib/palette';
import {Nani} from '../rig/Nani';
import {Taara} from '../rig/Taara';
import {Sapnoo} from '../rig/Sapnoo';
import {Pip} from '../rig/Pip';

export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: CREAM}}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <line x1={0} y1={980} x2={1920} y2={980} stroke={INK} strokeWidth={2} opacity={0.15} />
      <Nani x={260} y={980} scale={0.62} strokePx={4} />
      <Taara x={620} y={980} scale={0.47} strokePx={4} talk={0.7} armR={60} />
      <Sapnoo x={1000} y={980} scale={0.42} strokePx={4} />
      <Pip x={1300} y={980} scale={0.3} strokePx={4} wing={0.6} talk={0.8} />
      <Nani x={1560} y={980} scale={0.62} strokePx={4} talk={0.6} lookX={0.6} blink={1} />
      <Pip x={1820} y={980} scale={0.3} strokePx={4} lookX={-0.8} />
    </svg>
  </AbsoluteFill>
);
