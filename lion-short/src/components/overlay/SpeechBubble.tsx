import React from 'react';
import {AbsoluteFill, interpolate, spring, useVideoConfig} from 'remotion';
import {fontFamily} from '../../lib/font';
import type {Vec3} from '../../lib/anim';
import {projectToScreen, type CameraSpec} from '../../lib/project';

const INK = '#3a2418';
const FONT_SIZE = 78;
const PAD_X = 50;
const PAD_Y = 26;
const TAIL = 110; // vertical distance from bubble bottom to the tail tip
const MARGIN = 40;

export type SpeechBubbleProps = {
  text: string;
  /** World-space point above the speaker's head (see lionHeadTop). */
  anchor: Vec3;
  camera: CameraSpec;
  /** Local frame (scene time) and the bubble's visible window. */
  t: number;
  from: number;
  to: number;
  /** Nudge the bubble sideways (px) to keep it clear of faces / signage; the tail still points at the speaker. */
  offsetX?: number;
};

/**
 * Rounded white speech bubble whose tail points at the speaker's head.
 * The head position is projected from 3D every frame so the bubble tracks the character.
 */
export const SpeechBubble: React.FC<SpeechBubbleProps> = ({text, anchor, camera, t, from, to, offsetX = 0}) => {
  const {width, height, fps} = useVideoConfig();
  if (t < from || t > to) return null;

  const head = projectToScreen(anchor, camera, width, height);
  const pop = spring({frame: t - from, fps, config: {damping: 10, stiffness: 170, mass: 0.6}});
  const fade = interpolate(t, [to - 8, to], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Bubble size estimate (Fredoka is ~0.52em per glyph at 700 weight).
  const w = text.length * FONT_SIZE * 0.52 + PAD_X * 2;
  const h = FONT_SIZE * 1.15 + PAD_Y * 2;

  const tipX = head.x;
  const tipY = Math.max(head.y - 12, h + TAIL * 0.4 + MARGIN);
  const cx = Math.min(Math.max(head.x + offsetX, MARGIN + w / 2), width - MARGIN - w / 2);
  const bottom = tipY - TAIL;
  const top = bottom - h;

  // Tail base sits inside the bubble, leaning towards the tip.
  const baseX = Math.min(Math.max(tipX, cx - w / 2 + 70), cx + w / 2 - 70);
  const tail = `M ${baseX - 34} ${bottom - 20} Q ${baseX - 10} ${bottom + TAIL * 0.45} ${tipX} ${tipY} Q ${baseX + 16} ${bottom + TAIL * 0.35} ${baseX + 34} ${bottom - 20} Z`;

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, pop * 1.6) * fade,
        transform: `scale(${0.4 + 0.6 * pop})`,
        transformOrigin: `${tipX}px ${tipY}px`,
      }}
    >
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        <path d={tail} fill="#ffffff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: cx - w / 2,
          top,
          width: w,
          height: h,
          borderRadius: h / 2,
          background: '#ffffff',
          border: `9px solid ${INK}`,
          boxSizing: 'border-box',
          boxShadow: '0 12px 0 rgba(58,36,24,0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily,
          fontWeight: 700,
          fontSize: FONT_SIZE,
          color: INK,
          whiteSpace: 'nowrap',
          lineHeight: 1,
        }}
      >
        {text}
      </div>
      {/* covers the bubble outline where the tail joins */}
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        <path
          d={`M ${baseX - 25} ${bottom - 22} Q ${baseX - 8} ${bottom + 12} ${baseX} ${bottom + 14} Q ${baseX + 10} ${bottom + 10} ${baseX + 25} ${bottom - 22} Z`}
          fill="#ffffff"
        />
      </svg>
    </AbsoluteFill>
  );
};
