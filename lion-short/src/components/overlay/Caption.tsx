import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fontFamily} from '../../lib/font';

/** Big rounded bottom caption, white with a dark outline. Pops in, fades out. Use inside a <Sequence>. */
export const Caption: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 11, stiffness: 160, mass: 0.6}});
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 400}}>
      <div
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 92,
          lineHeight: 1.05,
          color: '#ffffff',
          textAlign: 'center',
          padding: '0 70px',
          WebkitTextStroke: '16px #3a2418',
          paintOrder: 'stroke fill',
          textShadow: '0 10px 0 rgba(58,36,24,0.35)',
          transform: `scale(${0.6 + 0.4 * pop}) translateY(${(1 - pop) * 40}px)`,
          opacity: Math.min(pop * 1.5, 1) * out,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
