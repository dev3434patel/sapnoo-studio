// Shared set for scene templates: sky, drifting puffs, the Sky Train gliding
// along its dotted rail, and a cloud floor for characters to stand on.
import React from 'react';
import {SKIES, type SkyKind} from '../lib/palette';
import {blinks, bump, syllableTalk} from '../lib/anim';
import {CloudFloor, Puff, SkyPuffs} from '../set/Clouds';
import {BANNER_CARS, CHIMNEY_TOP, COUPLER, ENGINE_W, SkyRail, SkyTrain} from '../set/SkyTrain';
import {Sky} from '../set/Sky';
import type {SapnooPose} from '../rig/Sapnoo';

const mod = (v: number, m: number) => ((v % m) + m) % m;

export type WorldLayout = {
  width: number;
  height: number;
  puffBand: [number, number];
  puffCount: number;
  rail: number;
  trainS: number;
  /** px per second */
  trainSpeed: number;
  /** engine rear x at t = 0 */
  trainStartX: number;
  floorTop: number;
  floorGap: number;
  floorSize: number;
  floorLayers: number;
};

const CARS_UNITS = (170 + COUPLER) * 3; // rear of the last car → engine rear
const TRAIN_UNITS = CARS_UNITS + ENGINE_W + 30; // whole train incl. lamp

/** Engine rear x (px) at time t: glides right, then re-enters from the left. */
export const trainXAt = (L: WorldLayout, t: number) => {
  const len = TRAIN_UNITS * L.trainS;
  const toEngine = CARS_UNITS * L.trainS;
  const loop = L.width + len + 200;
  const rear0 = L.trainStartX - toEngine;
  return mod(rear0 + len + t * L.trainSpeed, loop) - len + toEngine;
};

export const SkyWorld: React.FC<{
  kind: SkyKind;
  layout: WorldLayout;
  t: number;
  frame: number;
  fps: number;
  children?: React.ReactNode;
}> = ({kind, layout: L, t, frame, fps, children}) => {
  const p = SKIES[kind];
  const camX = t * 40; // slow world drift so the clouds parallax
  const ex = trainXAt(L, t);
  const puffs: React.ReactNode[] = [];
  for (let k = frame - 50; k <= frame; k++) {
    if (k % 14 !== 0) continue;
    const age = frame - k;
    const g = age / 50;
    const x0 = trainXAt(L, k / fps) + CHIMNEY_TOP.x * L.trainS;
    puffs.push(
      <Puff
        key={k}
        x={x0 - age * 1.2}
        y={L.rail + CHIMNEY_TOP.y * L.trainS - 8 - 50 * g}
        r={9 * L.trainS * (0.6 + 0.8 * g)}
        color="#FFFFFF"
        opacity={0.85 * (1 - g)}
      />,
    );
  }
  return (
    <svg width={L.width} height={L.height} viewBox={`0 0 ${L.width} ${L.height}`} style={{position: 'absolute', inset: 0}}>
      <Sky kind={kind} width={L.width} height={L.height} t={t} />
      <SkyPuffs kind={kind} width={L.width} band={L.puffBand} camX={camX} t={t} count={L.puffCount} />
      <SkyRail y={L.rail + 2} width={L.width} color={p.rail} scroll={camX} dot={6} gap={26} />
      <SkyTrain
        x={ex}
        rail={L.rail}
        S={L.trainS}
        cars={BANNER_CARS}
        bob={(i) => 1.6 * Math.sin(frame * 0.5 + i * 1.7)}
      />
      <g>{puffs}</g>
      <CloudFloor
        kind={kind}
        width={L.width}
        height={L.height}
        top={L.floorTop}
        gap={L.floorGap}
        size={L.floorSize}
        layers={L.floorLayers}
        camX={camX}
        t={t}
      />
      {children}
    </svg>
  );
};

/** Calm idle acting for Sapnoo: breathing, blinks, ear flicks, scarf sway. */
export const sapnooIdle = (frame: number, fps: number, opts: {lookX?: number; talkFrom?: number} = {}): SapnooPose => {
  const t = frame / fps;
  const cycle = frame % 150;
  const talkFrom = opts.talkFrom ?? -999;
  const syl = (a: number, b: number, s = 0.9): [number, number, number] => [talkFrom + a, talkFrom + b, s];
  return {
    bounce: 0.22 * Math.sin(t * Math.PI * 0.85),
    blink: blinks(cycle, [40, 128]),
    earFlap: 0.5 * bump(cycle, 70, 86) - 0.1 * Math.sin(t * 1.3),
    lookX: opts.lookX ?? 0,
    scarfSway: 0.5 * Math.sin(t * 1.6),
    talk: syllableTalk(frame, [syl(0, 6), syl(6, 11, 0.7), syl(14, 20), syl(20, 26, 0.75), syl(26, 36, 1)]),
    headTilt: 2.5 * Math.sin(t * 0.7),
    armL: 14 + 4 * Math.sin(t * 0.85),
    armR: 14 + 4 * Math.sin(t * 0.85 + 0.4),
  };
};
