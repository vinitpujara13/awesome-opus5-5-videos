import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fontFamily} from '../../lib/font';

const EMOJI = /\p{Extended_Pictographic}/u;

/**
 * Narration card in the top third of the frame (opening / closing only).
 * Use inside a <Sequence>; fades out over its last 10 frames.
 */
export const NarrationCard: React.FC<{text: string; fadeOut?: boolean}> = ({text, fadeOut = true}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 13, stiffness: 140}});
  const out = fadeOut
    ? interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : 1;
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 170}}>
      <div
        style={{
          opacity: Math.min(1, pop * 1.5) * out,
          transform: `translateY(${(1 - pop) * -50}px) scale(${0.85 + 0.15 * pop})`,
          background: 'rgba(255, 248, 238, 0.94)',
          border: '8px solid #3a2418',
          borderRadius: 70,
          padding: '30px 60px 36px',
          maxWidth: 900,
          boxShadow: '0 14px 0 rgba(58,36,24,0.22)',
          fontFamily,
          fontWeight: 700,
          fontSize: 80,
          lineHeight: 1.12,
          color: '#3a2418',
          textAlign: 'center',
        }}
      >
        {text.split('\n').map((line, li) => (
          <div key={li} style={{whiteSpace: 'nowrap'}}>
            {line.split(' ').map((w, i) => (
              <React.Fragment key={i}>
                {i > 0 ? ' ' : ''}
                <span style={{fontFamily: EMOJI.test(w) ? '"Noto Color Emoji", sans-serif' : fontFamily}}>{w}</span>
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
