import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {Sting, calculateStingMetadata} from './scenes/Sting';
import {Short, calculateShortMetadata} from './scenes/Short';
import {Episode, calculateEpisodeMetadata} from './scenes/Episode';
import {ModelSheet} from './scenes/ModelSheet';
import {CastSheet} from './scenes/CastSheet';

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Sapnoo">
      <Composition
        id="Sting"
        component={Sting}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
        calculateMetadata={calculateStingMetadata}
        defaultProps={{
          sky: 'day' as const,
          showLine: true,
          words: [
            {text: 'Ready,', at: 1.03},
            {text: 'steady,', at: 1.59},
            {text: 'kahani!', at: 1.92},
          ],
          audioSrc: 'audio/sting_en.wav',
          audioStartSec: 0,
          audioVolume: 1,
        }}
      />
      <Composition
        id="Short"
        component={Short}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={calculateShortMetadata}
        defaultProps={{
          sky: 'day' as const,
          durationInSeconds: 8,
          cast: ['Taara', 'Sapnoo', 'Pip'] as Array<'Sapnoo' | 'Taara' | 'Nani' | 'Pip'>,
          captions: true,
          lines: [
            {who: 'Pip' as const, text: 'Choo choo! Choo choo!', startSec: 0.2, durSec: 1.6, action: 'flap' as const},
            {who: 'Taara' as const, text: 'Pip, that is the train!', startSec: 2.2, durSec: 1.8, action: 'wave' as const},
            {who: 'Sapnoo' as const, text: 'Ready, steady, kahani!', startSec: 4.4, durSec: 2.0, action: 'trumpet' as const},
          ],
        }}
      />
      <Composition
        id="Episode"
        component={Episode}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        calculateMetadata={calculateEpisodeMetadata}
        defaultProps={{sky: 'day' as const, durationInSeconds: 10, talkAtFrame: 60}}
      />
      <Still id="SapnooModelSheet" component={ModelSheet} width={1920} height={1080} />
      <Still id="CastSheet" component={CastSheet} width={1920} height={1080} />
    </Folder>
  );
};
