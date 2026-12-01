import React from 'react';
import {Composition} from 'remotion';
import {LionShort} from './LionShort';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './lib/timing';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LionShort"
      component={LionShort}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
