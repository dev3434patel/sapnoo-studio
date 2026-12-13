// Short scene template, 1080×1920 at 30 fps. Faces stay in the centre 80%;
// the bottom 20% and right 15% are left to clouds (YouTube's buttons sit there).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {SKIES, type SkyKind} from '../lib/palette';
import {Sapnoo} from '../rig/Sapnoo';
import {SkyWorld, sapnooIdle, trainXAt, type WorldLayout} from './SkyWorld';

export type ShortProps = {
  sky: SkyKind;
  durationInSeconds: number;
  talkAtFrame: number;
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

export const Short: React.FC<ShortProps> = ({sky, talkAtFrame}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sapX = 480;
  const engineCentre = trainXAt(LAYOUT, t) + 100 * LAYOUT.trainS;
  const lookX = Math.max(-0.6, Math.min(0.6, (engineCentre - sapX) / 700));
  const pose = sapnooIdle(frame, fps, {lookX, talkFrom: talkAtFrame >= 0 ? talkAtFrame : undefined});

  return (
    <AbsoluteFill style={{backgroundColor: SKIES[sky].top}}>
      <SkyWorld kind={sky} layout={LAYOUT} t={t} frame={frame} fps={fps}>
        <Sapnoo x={sapX} y={1500} scale={0.5} strokePx={4} {...pose} />
      </SkyWorld>
    </AbsoluteFill>
  );
};
