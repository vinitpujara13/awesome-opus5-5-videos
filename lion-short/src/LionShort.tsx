import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {Arrive, Goodbye, Hug, Nuzzle, Walk, Wave, type SceneProps} from './components/scenes';
import {NarrationCard} from './components/overlay/NarrationCard';
import {Music} from './components/overlay/Music';
import {BEATS, CLOSING_CARD, OPENING_CARD, TOTAL_FRAMES} from './lib/timing';

const SCENES: [keyof typeof BEATS, React.FC<SceneProps>][] = [
  ['walk', Walk],
  ['arrive', Arrive],
  ['nuzzle', Nuzzle],
  ['wave', Wave],
  ['hug', Hug],
  ['goodbye', Goodbye],
];

const FadeIn: React.FC<{children: React.ReactNode; frames: number}> = ({children, frames}) => {
  const frame = useCurrentFrame();
  const opacity = frames > 0 ? interpolate(frame, [0, frames], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

/**
 * Text system: dialogue lives inside each scene as speech bubbles anchored to the
 * speaker's projected head; narration is only the opening and closing cards (top third).
 */
export const LionShort: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#ffe6cf'}}>
      {SCENES.map(([key, Scene]) => {
        const {start, len, fade} = BEATS[key];
        return (
          <Sequence key={key} from={start - fade} durationInFrames={len + fade} name={`Beat: ${key}`}>
            <FadeIn frames={fade}>
              <Scene lead={fade} />
            </FadeIn>
          </Sequence>
        );
      })}

      <Sequence from={OPENING_CARD.from} durationInFrames={OPENING_CARD.to - OPENING_CARD.from} name="Opening card">
        <NarrationCard text={"His first day\nof school 🎒"} />
      </Sequence>
      <Sequence from={CLOSING_CARD.from} durationInFrames={TOTAL_FRAMES - CLOSING_CARD.from} name="Closing card">
        <NarrationCard text={"Every dad,\nevery first day ❤️"} fadeOut={false} />
      </Sequence>

      <Music />
    </AbsoluteFill>
  );
};
