// Episode scene template, 1920×1080 at 30 fps. The Sky Train glides along its
// rail behind; Sapnoo stands on the cloud floor in the left third, idling and
// (optionally) saying a short line so the rig's talk can be checked.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {SKIES, type SkyKind} from '../lib/palette';
import {Sapnoo} from '../rig/Sapnoo';
import {SkyWorld, sapnooIdle, trainXAt, type WorldLayout} from './SkyWorld';

export type EpisodeProps = {
  sky: SkyKind;
  durationInSeconds: number;
  /** frame where Sapnoo says a test line (−1 for none) */
  talkAtFrame: number;
};

export const calculateEpisodeMetadata: CalculateMetadataFunction<EpisodeProps> = ({props}) => ({
  durationInFrames: Math.max(1, Math.round(props.durationInSeconds * 30)),
});

const LAYOUT: WorldLayout = {
  width: 1920,
  height: 1080,
  puffBand: [80, 380],
  puffCount: 7,
  rail: 590,
  trainS: 1.5,
  trainSpeed: 110,
  trainStartX: 1180,
  floorTop: 680,
  floorGap: 62,
  floorSize: 0.85,
  floorLayers: 5,
};

export const Episode: React.FC<EpisodeProps> = ({sky, talkAtFrame}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sapX = 600;
  // look toward the engine when it is near, otherwise back to camera
  const engineCentre = trainXAt(LAYOUT, t) + 100 * LAYOUT.trainS;
  const lookX = Math.max(-0.6, Math.min(0.6, (engineCentre - sapX) / 900));
  const pose = sapnooIdle(frame, fps, {lookX, talkFrom: talkAtFrame >= 0 ? talkAtFrame : undefined});

  return (
    <AbsoluteFill style={{backgroundColor: SKIES[sky].top}}>
      <SkyWorld kind={sky} layout={LAYOUT} t={t} frame={frame} fps={fps}>
        <Sapnoo x={sapX} y={1000} scale={0.36} strokePx={4} {...pose} />
      </SkyWorld>
    </AbsoluteFill>
  );
};
