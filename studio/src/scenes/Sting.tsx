// "Ready, steady, kahani!" sting, 1920×1080, 4.0 s (120 frames at 30 fps).
//
// 0.0–1.2 s  The Sky Train glides in over a day sky and eases to a stop; the
//            clouds parallax with it and the carriages settle.
// 0.7–1.0 s  The story carriage's upper door slides open.
// 0.9–1.4 s  Sapnoo pops up behind the closed half-door (safely inside) and
//            rests his paws on the sill.
// 1.0–2.7 s  "Ready, steady, kahani!" — trunk wiggles on each syllable; on
//            "kahani!" he lifts his trunk and trumpets and a small sparkle
//            burst drifts out of the trunk.
// 2.8–4.0 s  Calm settle: trunk lowers, a blink, gentle breathing.
import React from 'react';
import {AbsoluteFill, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {Audio} from '@remotion/media';
import {getStaticFiles} from '@remotion/studio';
import {INK, SKIES, type SkyKind} from '../lib/palette';
import {EASE, blinks, bump, syllableTalk, tween} from '../lib/anim';
import {loadTitleFont} from '../lib/fonts';
import {Sky} from '../set/Sky';
import {CloudFloor, Puff, SkyPuffs} from '../set/Clouds';
import {BANNER_CARS, CHIMNEY_TOP, COUPLER, STORY, SkyRail, StoryCarriage, TrainPiece, storyDoorScreen} from '../set/SkyTrain';
import {SparkleBurst} from '../set/Sparkle';
import {TitleLine, type TimedWord} from '../set/TitleLine';
import {Sapnoo, sapnooTrunkTip, type SapnooPose} from '../rig/Sapnoo';
import {type RigPlacement} from '../rig/types';

loadTitleFont();

export type StingProps = {
  sky: SkyKind;
  showLine: boolean;
  words: TimedWord[];
  /** file in public/, played only if it exists when the video is bundled */
  audioSrc: string;
  /** where the WAV starts, in seconds (the full sting mix from make_sting.py starts at 0) */
  audioStartSec: number;
  audioVolume: number;
  /** resolved by calculateMetadata; do not set by hand */
  hasAudio?: boolean;
};

export const calculateStingMetadata: CalculateMetadataFunction<StingProps> = ({props}) => {
  const hasAudio = getStaticFiles().some((f) => f.name === props.audioSrc);
  return {props: {...props, hasAudio}};
};

// --- staging constants (px, 1920×1080) ---------------------------------------
const W = 1920;
const H = 1080;
const S = 2.5; // train: brand units → px
const RAIL = 960;
const DOOR_X = 860; // door centre at rest
const STORY_X = DOOR_X - (STORY.w / 2) * S; // story carriage rear edge at rest
const SAP_SCALE = 0.3; // Sapnoo: 4 px outline = 13.3 rig units (mascot: 14)
const SILL_LOCAL_Y = 930; // the rig's y that rests on the sill
const STROKE = 4;

// train arrival: on-screen travel plus world (camera) travel for parallax
const ARRIVE_END = 36;
const SCREEN_TRAVEL = 420;
const WORLD_TRAVEL = 880;

const arrive = (f: number) => tween(f, [0, ARRIVE_END], [0, 1], EASE.arrive);
const camXAt = (f: number) => WORLD_TRAVEL * arrive(f);
const trainShiftAt = (f: number) => -SCREEN_TRAVEL * (1 - arrive(f));

/** small follow-through after the stop: rear cars nudge forward, then settle */
const settle = (f: number, i: number) => {
  const d = f - ARRIVE_END - i * 2;
  if (d <= 0) return 0;
  return 7 * Math.exp(-d / 7) * Math.sin(d / 3.2);
};
const bob = (f: number, i: number) => 2.4 * Math.sin(f * 0.55 + i * 1.7) * (1 - arrive(f));

export const Sting: React.FC<StingProps> = ({sky, showLine, words, audioSrc, audioStartSec, audioVolume, hasAudio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const camX = camXAt(frame);
  const shift = trainShiftAt(frame);
  const palette = SKIES[sky];

  // train layout: [rear carriage][rear carriage][story carriage][engine]
  const storyX = STORY_X + shift + settle(frame, 1);
  const engineX = STORY_X + shift + (STORY.w + COUPLER) * S + settle(frame, 0);
  const rear1X = STORY_X + shift - (170 + COUPLER) * S + settle(frame, 2);
  // rear → front: red/marigold, green/marigold, story (marigold/red), engine
  const rear2X = rear1X - (170 + COUPLER) * S + settle(frame, 3);

  // --- Sapnoo acting ---------------------------------------------------------
  const popStart = 27;
  const popAt = (f: number) => spring({frame: f - popStart, fps, config: {damping: 11, stiffness: 150, mass: 0.75}});
  const pop = popAt(frame);
  const vel = pop - popAt(frame - 1);
  const velLag = popAt(frame - 2) - popAt(frame - 3);

  const trunkUp =
    frame < 88
      ? tween(frame, [57, 67], [0, 1], EASE.pop)
      : tween(frame, [88, 106], [1, 0.08], EASE.calm);
  const crouch = -0.4 * bump(frame, 51, 60);
  const trumpetStretch = 0.45 * bump(frame, 58, 73);
  const breathe = frame > 84 ? 0.12 * Math.sin(((frame - 84) / fps) * Math.PI * 1.1) : 0;

  const talk = syllableTalk(frame, [
    // syllables timed to sting_en.wav (make_sting.py prints the word onsets)
    [31, 37, 0.9], // Rea-
    [37, 42, 0.75], // -dy,
    [48, 53, 0.9], // stea-
    [53, 57, 0.75], // -dy,
    [58, 62, 0.7], // ka-
    [62, 67, 0.8], // -ha-
    [67, 80, 1], // -ni!
  ]);

  const pose: SapnooPose = {
    bounce: Math.max(-1, Math.min(1, vel * 5.5)) + crouch + trumpetStretch + breathe,
    earFlap:
      Math.max(-1, Math.min(1, -velLag * 7)) +
      0.75 * bump(frame, 59, 93) +
      0.25 * bump(frame, 40, 52),
    trunkUp,
    talk,
    blink: blinks(frame, [47, 101]),
    lookX: tween(frame, [86, 100], [0, 0.22], EASE.calm),
    headTilt: -4 * bump(frame, 28, 44) + 4 * bump(frame, 43, 59) + 2 * bump(frame, 84, 110),
    armL: tween(frame, [33, 41], [14, -68], EASE.pop),
    armR: tween(frame, [34, 42], [14, -68], EASE.pop),
    scarfSway: 0.45 * Math.sin(frame * 0.16) + Math.max(-0.6, Math.min(0.6, vel * 3)),
  };

  const door = storyDoorScreen(storyX, RAIL, S);
  const sillY = door.ledge;
  const rise = (1 - pop) * 270;
  const placement: RigPlacement = {
    x: door.centerX,
    y: sillY + (1415 - SILL_LOCAL_Y) * SAP_SCALE + rise,
    scale: SAP_SCALE,
    strokePx: STROKE,
  };

  // sparkle burst from the trunk tip at the top of the trumpet
  const burstFrame = 64;
  const tip = sapnooTrunkTip(placement, {...pose, trunkUp: 1, talk: 0});

  // chimney puffs live in world space and trail behind the moving train
  const chimneyAt = (f: number) => ({
    x: STORY_X + trainShiftAt(f) + (STORY.w + COUPLER) * S + settle(f, 0) + CHIMNEY_TOP.x * S + camXAt(f),
    y: RAIL + CHIMNEY_TOP.y * S,
  });
  const puffs: React.ReactNode[] = [];
  for (let k = -40; k <= frame; k++) {
    const every = k < ARRIVE_END ? 7 : 13;
    if (((k % every) + every) % every !== 0) continue;
    const age = frame - k;
    const life = 46;
    if (age > life) continue;
    const c = chimneyAt(Math.max(0, k));
    const g = age / life;
    const x = c.x - camX - age * 1.1;
    const y = c.y - 12 - 70 * EASE.arrive(g);
    const r = (k < ARRIVE_END ? 22 : 16) * (0.6 + 0.9 * EASE.arrive(g));
    const op = 0.9 * (1 - EASE.sine(g));
    puffs.push(<Puff key={k} x={x} y={y} r={r} color="#FFFFFF" opacity={op} />);
  }

  const sapnooInside = <Sapnoo {...placement} {...pose} part="noArms" shadow={false} />;
  const sapnooArms = <Sapnoo {...placement} {...pose} part="arms" shadow={false} />;

  return (
    <AbsoluteFill style={{backgroundColor: palette.top}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <Sky kind={sky} width={W} height={H} t={t} />
        <SkyPuffs kind={sky} width={W} band={[330, 720]} camX={camX} t={t} count={7} />
        <SkyRail y={RAIL + 2} width={W} color={palette.rail} scroll={camX} />

        <TrainPiece car={BANNER_CARS[2]} x={rear2X} rail={RAIL + bob(frame, 3)} S={S} strokePx={STROKE} />
        <TrainPiece car={BANNER_CARS[0]} x={rear1X} rail={RAIL + bob(frame, 2)} S={S} strokePx={STROKE} />
        <g transform={`translate(0 ${bob(frame, 1).toFixed(2)})`}>
          <StoryCarriage
            x={storyX}
            rail={RAIL}
            S={S}
            strokePx={STROKE}
            doorOpen={tween(frame, [20, 31], [0, 1], EASE.calm)}
            inside={sapnooInside}
            front={sapnooArms}
          />
        </g>
        <TrainPiece car={BANNER_CARS[3]} x={engineX} rail={RAIL + bob(frame, 0)} S={S} strokePx={STROKE} />
        <g>{puffs}</g>

        <CloudFloor kind={sky} width={W} height={H} top={1048} gap={34} size={0.72} camX={camX} t={t} />

        <TootLines x={tip.x} y={tip.y} frame={frame} start={60} />
        <SparkleBurst x={tip.x} y={tip.y - 10} age={frame - burstFrame} radius={250} size={30} life={38} strokePx={3} />
      </svg>

      {showLine ? <TitleLine words={words} frame={frame} fps={fps} centerY={170} fontSize={118} /> : null}

      {hasAudio ? (
        <Sequence from={Math.round(audioStartSec * fps)} layout="none" name="Sting voice">
          <Audio src={staticFile(audioSrc)} volume={audioVolume} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

/** Three soft "toot" lines fanning out above the trunk tip while trumpeting. */
const TootLines: React.FC<{x: number; y: number; frame: number; start: number}> = ({x, y, frame, start}) => {
  const a = frame - start;
  if (a < 0 || a > 24) return null;
  const grow = tween(a, [0, 10], [0, 1], EASE.arrive);
  const fade = tween(a, [14, 24], [1, 0], EASE.sine);
  return (
    <g opacity={fade} stroke={INK} strokeWidth={6} strokeLinecap="round">
      {[-128, -90, -52].map((deg) => {
        const r = (deg * Math.PI) / 180;
        const r1 = 44 + 26 * grow;
        const r2 = r1 + 30 * grow;
        return (
          <line
            key={deg}
            x1={x + Math.cos(r) * r1}
            y1={y + Math.sin(r) * r1}
            x2={x + Math.cos(r) * r2}
            y2={y + Math.sin(r) * r2}
          />
        );
      })}
    </g>
  );
};
