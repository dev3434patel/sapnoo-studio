// Short template, 1080×1920 at 30 fps, driven by props that tools/build_short.py writes
// from an episode-pipeline script: one entry per spoken line, with its WAV and a loudness
// envelope that drives the speaker's mouth (or Sapnoo's trunk).
//
// Staging: the Sky Train glides behind; the cast stands on the cloud floor in the centre
// band. Faces stay inside the centre 80%; captions sit above the cast; the bottom 20% and
// right 15% stay clear for YouTube's buttons (show bible, safe frame).
// The last second eases every pose back to the first frame's pose so the Short loops.
import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {Audio} from '@remotion/media';
import {SKIES, type SkyKind} from '../lib/palette';
import {EASE, blinks, bump, tween} from '../lib/anim';
import {loadTitleFont} from '../lib/fonts';
import {Sapnoo} from '../rig/Sapnoo';
import {Taara} from '../rig/Taara';
import {Nani} from '../rig/Nani';
import {Pip} from '../rig/Pip';
import {SparkleBurst} from '../set/Sparkle';
import {SkyWorld, type WorldLayout} from './SkyWorld';
import {Caption} from '../set/Caption';

loadTitleFont();

export type Who = 'Sapnoo' | 'Taara' | 'Nani' | 'Pip';
/** a small piece of acting a line can carry, timed to the line's start (trumpet: Sapnoo, flap: Pip) */
export type Action = 'none' | 'hop' | 'wave' | 'flap' | 'trumpet' | 'surprise' | 'nod' | 'sparkle';

export type ShortLine = {
  who: Who;
  text: string;
  startSec: number;
  durSec: number;
  /** file in public/, e.g. shorts/S-0001/en/03_Taara.wav */
  audio?: string;
  /** loudness envelope, 0…1 at 30 values a second, for the mouth */
  env?: number[];
  action?: Action;
  /** camera for this beat, from the script's visual: wide, medium (default) or close on the speaker */
  shot?: 'wide' | 'medium' | 'close';
};

export type ShortProps = {
  sky: SkyKind;
  durationInSeconds: number;
  cast: Who[];
  lines: ShortLine[];
  /** burned-in captions (episode pipeline: Shorts carry burned captions) */
  captions: boolean;
  /** optional music-and-effects bed in public/ */
  bed?: string;
  bedVolume?: number;
  /** kept for the old preview props */
  talkAtFrame?: number;
};

export const calculateShortMetadata: CalculateMetadataFunction<ShortProps> = ({props}) => ({
  // Shorts are 60 s or less
  durationInFrames: Math.max(1, Math.round(Math.min(60, props.durationInSeconds) * 30)),
});

const LAYOUT: WorldLayout = {
  width: 1080,
  height: 1920,
  puffBand: [200, 560],
  puffCount: 6,
  rail: 760,
  trainS: 1.4,
  trainSpeed: 95,
  trainStartX: 600,
  floorTop: 900,
  floorGap: 92,
  floorSize: 0.95,
  floorLayers: 7,
};

// Ground line and slots (x) for up to four characters, left to right; the right 15% stays clear.
const GROUND = 1520;
const SLOTS: Record<number, number[]> = {
  1: [460],
  2: [290, 640],
  3: [200, 500, 800],
  4: [150, 370, 610, 830],
};
const SCALE: Record<Who, number> = {Nani: 0.52, Taara: 0.46, Sapnoo: 0.4, Pip: 0.28};
const ORDER: Who[] = ['Nani', 'Taara', 'Sapnoo', 'Pip'];

/** the line that started most recently (holds its shot through the gap after it) */
const lastStarted = (lines: ShortLine[], t: number) => [...lines].reverse().find((l) => t >= l.startSec);

const envAt = (line: ShortLine, t: number) => {
  const local = t - line.startSec;
  if (local < 0 || local > line.durSec) return 0;
  if (!line.env || !line.env.length) return 0.5 + 0.5 * Math.sin(local * 22) * Math.sin(local * 7);
  const i = local * 30;
  const a = line.env[Math.min(line.env.length - 1, Math.floor(i))] ?? 0;
  const b = line.env[Math.min(line.env.length - 1, Math.floor(i) + 1)] ?? 0;
  return a + (b - a) * (i - Math.floor(i));
};

export const Short: React.FC<ShortProps> = ({sky, cast, lines, captions, bed, bedVolume = 0.35}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  // loop: the last 20 frames blend every pose back to frame 0
  const loopW = tween(frame, [durationInFrames - 20, durationInFrames - 1], [1, 0], EASE.calm);

  const onStage = ORDER.filter((w) => cast.includes(w));
  const xs = SLOTS[Math.max(1, Math.min(4, onStage.length))];
  const slotOf = (w: Who) => xs[onStage.indexOf(w)] ?? 540;

  const active = lines.find((l) => t >= l.startSec && t < l.startSec + l.durSec);
  const speakerX = active ? slotOf(active.who) : 540;

  const pieces: React.ReactNode[] = [];
  const sparkles: React.ReactNode[] = [];
  onStage.forEach((who, i) => {
    const x = slotOf(who);
    const mine = lines.filter((l) => l.who === who);
    const talk = Math.min(1, mine.reduce((acc, l) => acc + envAt(l, t), 0)) * loopW;
    // acting from each line's action, over its first second
    let hop = 0, wave = 0, flap = 0, trumpet = 0, surprise = 0, nod = 0;
    // trumpet is always Sapnoo's and flap always Pip's, whoever speaks the line
    const actor = (l: ShortLine) =>
      l.action === 'trumpet' && cast.includes('Sapnoo') ? 'Sapnoo' : l.action === 'flap' && cast.includes('Pip') ? 'Pip' : l.who;
    for (const l of lines.filter((x) => actor(x) === who)) {
      const f0 = Math.round(l.startSec * fps);
      const a = l.action ?? 'none';
      if (a === 'hop') hop += bump(frame, f0, f0 + 14);
      if (a === 'wave') wave += bump(frame, f0, f0 + 36);
      if (a === 'flap') flap += Math.abs(Math.sin((frame - f0) * 0.9)) * bump(frame, f0, f0 + 30);
      if (a === 'trumpet') trumpet += tween(frame, [f0, f0 + 8], [0, 1], EASE.pop) * tween(frame, [f0 + 24, f0 + 40], [1, 0], EASE.calm);
      if (a === 'surprise') surprise += bump(frame, f0, f0 + 18);
      if (a === 'nod') nod += Math.sin((frame - f0) * 0.5) * bump(frame, f0, f0 + 24);
      if (a === 'sparkle' || a === 'trumpet') {
        sparkles.push(<SparkleBurst key={`${who}-${f0}`} x={x} y={GROUND - 560} age={frame - f0 - 6} radius={200} size={24} life={34} strokePx={3} />);
      }
    }
    const idle = 0.18 * Math.sin(t * Math.PI * 0.8 + i * 1.3);
    const lookX = who === active?.who ? 0 : Math.max(-0.7, Math.min(0.7, (speakerX - x) / 400));
    const blink = blinks((frame + i * 37) % 150, [40, 128]);
    const lift = -hop * 60;
    const common = {
      blink,
      talk,
      lookX: lookX * loopW,
      bounce: (idle + hop * 0.8 - surprise * 0.3) * loopW,
      headTilt: (3 * Math.sin(t * 0.7 + i) + nod * 4 - surprise * 5) * loopW,
    };
    const y = GROUND + lift * loopW;
    const s = SCALE[who];
    if (who === 'Sapnoo') {
      pieces.push(
        <Sapnoo key={who} x={x} y={y} scale={s} strokePx={4} {...common}
          trunkUp={trumpet * loopW} earFlap={(0.4 * surprise + 0.3 * trumpet - 0.1 * Math.sin(t * 1.3)) * loopW}
          armL={(14 + 50 * wave) * loopW} armR={(14 + 60 * wave + 20 * hop) * loopW} scarfSway={0.5 * Math.sin(t * 1.6)} />,
      );
    } else if (who === 'Pip') {
      pieces.push(<Pip key={who} x={x} y={y} scale={s} strokePx={4} {...common} wing={Math.min(1, flap + 0.6 * surprise) * loopW} />);
    } else {
      const Rig = who === 'Taara' ? Taara : Nani;
      pieces.push(
        <Rig key={who} x={x} y={y} scale={s} strokePx={4} {...common}
          armL={(10 + 40 * surprise) * loopW}
          armR={(10 + 120 * wave + 40 * surprise) * loopW} />,
      );
    }
  });

  // camera: each beat's shot eases in over 12 frames, framed on that beat's speaker
  const camAt = (l: ShortLine | undefined) => {
    const z = !l || l.shot === 'wide' ? 1 : l.shot === 'close' ? 1.55 : 1.2;
    const cx = l ? slotOf(l.who) : 540;
    const cy = l ? GROUND - (l.who === 'Pip' ? 220 : 430) : 1200;
    return {z, cx, cy};
  };
  const idx = lines.findIndex((l) => l === lastStarted(lines, t));
  const first = camAt(lines[0]);
  const cur = idx >= 0 ? camAt(lines[idx]) : first;
  const prev = idx > 0 ? camAt(lines[idx - 1]) : first;
  const f0 = idx >= 0 ? Math.round(lines[idx].startSec * fps) : 0;
  const k = tween(frame, [f0, f0 + 12], [0, 1], EASE.calm);
  // the loop: in the last 20 frames the camera returns to the first shot
  const blend = (key: 'z' | 'cx' | 'cy') => {
    const v = prev[key] + (cur[key] - prev[key]) * k;
    return v * loopW + first[key] * (1 - loopW);
  };
  const z = blend('z');
  const cx = blend('cx');
  const cy = blend('cy');
  // keep the frame filled: clamp the zoom centre so no edge shows
  const ox = Math.min(0, Math.max(1080 - 1080 * z, 540 - cx * z));
  const oy = Math.min(0, Math.max(1920 - 1920 * z, 960 - cy * z));

  return (
    <AbsoluteFill style={{backgroundColor: SKIES[sky].top}}>
      <AbsoluteFill style={{transform: `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px) scale(${z.toFixed(4)})`, transformOrigin: '0 0'}}>
        <SkyWorld kind={sky} layout={LAYOUT} t={t} frame={frame} fps={fps}>
          {pieces}
          {sparkles}
        </SkyWorld>
      </AbsoluteFill>
      {captions && active ? <Caption key={active.startSec} text={active.text} frame={frame - Math.round(active.startSec * fps)} centerY={300} maxWidth={860} /> : null}
      {lines.map((l) =>
        l.audio ? (
          <Sequence key={`${l.audio}`} from={Math.round(l.startSec * fps)} layout="none" name={`${l.who}: ${l.text.slice(0, 24)}`}>
            <Audio src={staticFile(l.audio)} />
          </Sequence>
        ) : null,
      )}
      {bed ? <Audio src={staticFile(bed)} volume={bedVolume} /> : null}
    </AbsoluteFill>
  );
};
