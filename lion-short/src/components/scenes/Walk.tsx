import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {keys, mixVec} from '../../lib/anim';
import type {CameraSpec} from '../../lib/project';
import {Cub, PapaLion} from '../characters';
import {Stage} from '../environment/Stage';
import {StreetSet} from '../environment/Sets';
import type {SceneProps} from './types';

/** 0-3 s: morning street, walking side by side towards camera; cub swings its arms. Slow dolly-in. */
export const Walk: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame - lead;

  const z = interpolate(t, [0, 102], [-7.2, -1.0]);
  const dolly = spring({frame: t, fps, config: {damping: 200, mass: 3}, durationInFrames: 100});
  // Characters are framed in the lower two thirds: the opening card owns the top third.
  const camera: CameraSpec = {
    position: mixVec([0.2, 2.9, 10.5], [0.05, 2.2, 6.6], dolly),
    target: [0, 2.75, z],
    fov: 44,
  };
  const glance = keys(t, [28, 40, 62, 74], [0, 1, 1, 0]);

  return (
    <Stage camera={camera} fog={[18, 60]} vignette={0.3}>
      <StreetSet />
      <PapaLion
        position={[-0.62, 0, z]}
        walkPhase={t * 0.34}
        walkAmount={1}
        headYaw={glance * 0.45}
        headPitch={-glance * 0.2}
        headTilt={glance * 0.12}
      />
      <Cub
        position={[0.78, 0, z + 0.25]}
        lift={Math.abs(Math.sin(t * 0.25)) * 0.12}
        walkPhase={t * 0.5}
        walkAmount={1}
        armSwing={2.4}
        headYaw={-glance * 0.55}
        headPitch={glance * 0.4}
        headTilt={-glance * 0.15 + Math.sin(t * 0.25) * 0.08}
        tailWag={Math.sin(t * 0.3) * 0.6}
      />
    </Stage>
  );
};
