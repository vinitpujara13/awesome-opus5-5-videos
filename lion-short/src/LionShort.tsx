import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {Scene1Street, Scene2School, Scene3Nuzzle, Scene4Wave, Scene5Hug, type SceneProps} from './components/scenes';
import {Caption} from './components/overlay/Caption';
import {EndCard} from './components/overlay/EndCard';
import {Music} from './components/overlay/Music';
import {CROSSFADE, SCENE_LEN, TOTAL_FRAMES} from './lib/timing';

const SCENES: React.FC<SceneProps>[] = [Scene1Street, Scene2School, Scene3Nuzzle, Scene4Wave, Scene5Hug];

/** Captions: [start frame, duration, text] - max 5 words each. */
const CAPTIONS: [number, number, string][] = [
  [8, 76, 'First day of school!'],
  [98, 78, 'Uh oh… it’s so big.'],
  [188, 78, 'You’ve got this, kiddo.'],
  [278, 78, 'Bye, Papa!'],
  [366, 34, 'One more hug!'],
];

const FadeIn: React.FC<{children: React.ReactNode; enabled: boolean}> = ({children, enabled}) => {
  const frame = useCurrentFrame();
  const opacity = enabled ? interpolate(frame, [0, CROSSFADE], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

export const LionShort: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#ffe6cf'}}>
      {SCENES.map((Scene, i) => {
        const start = i * SCENE_LEN;
        const lead = i === 0 ? 0 : CROSSFADE;
        const from = start - lead;
        const end = i === SCENES.length - 1 ? TOTAL_FRAMES : start + SCENE_LEN;
        return (
          <Sequence key={i} from={from} durationInFrames={end - from} name={`Scene ${i + 1}`}>
            <FadeIn enabled={i > 0}>
              <Scene lead={lead} />
            </FadeIn>
          </Sequence>
        );
      })}

      {CAPTIONS.map(([from, dur, text]) => (
        <Sequence key={text} from={from} durationInFrames={dur} name={`Caption: ${text}`} layout="none">
          <Caption text={text} />
        </Sequence>
      ))}

      <Sequence from={402} durationInFrames={TOTAL_FRAMES - 402} name="End card">
        <EndCard text="Dads never really let go ❤️" />
      </Sequence>

      <Music />
    </AbsoluteFill>
  );
};
