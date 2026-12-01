import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {fontFamily} from '../../lib/font';

/** Closing message with a warm wash. Use inside a <Sequence>. */
export const EndCard: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: frame - 4, fps, config: {damping: 13, stiffness: 120}});
  const wash = interpolate(frame, [0, 18], [0, 1], {extrapolateRight: 'clamp'});
  const words = text.split(' ');
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{background: 'linear-gradient(180deg, rgba(255,214,190,0) 50%, rgba(255,180,160,0.6) 100%)', opacity: wash}}
      />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330}}>
        <div
          style={{
            fontFamily,
            fontWeight: 700,
            fontSize: 112,
            lineHeight: 1.08,
            color: '#ffffff',
            textAlign: 'center',
            padding: '0 80px',
            WebkitTextStroke: '18px #3a2418',
            paintOrder: 'stroke fill',
            textShadow: '0 12px 0 rgba(58,36,24,0.35)',
          }}
        >
          {words.map((w, i) => {
            const p = spring({frame: frame - 4 - i * 3, fps, config: {damping: 12, stiffness: 140}});
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  marginRight: 26,
                  transform: `translateY(${(1 - p) * 60}px) scale(${0.5 + 0.5 * p})`,
                  opacity: Math.min(p * 1.4, 1),
                  fontFamily: /\p{Extended_Pictographic}/u.test(w) ? `${fontFamily}, "Noto Color Emoji"` : fontFamily,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
        <div style={{height: 20 + 10 * pop}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
