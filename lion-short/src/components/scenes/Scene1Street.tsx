import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {keys, mixVec} from '../../lib/anim';
import {Cub, PapaLion} from '../characters';
import {Stage} from '../environment/Stage';
import {StreetSet} from '../environment/Sets';
import type {SceneProps} from './types';

/** 0-3 s: morning street, walking side by side towards camera. Slow dolly-in. */
export const Scene1Street: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame - lead;

  const z = interpolate(t, [0, 102], [-7.2, -1.0]);
  const dolly = spring({frame: t, fps, config: {damping: 200, mass: 3}, durationInFrames: 100});
  const camPos = mixVec([0.2, 2.7, 10.5], [0.05, 1.85, 6.6], dolly);
  const camTarget = mixVec([0, 1.8, -3], [-0.05, 1.45, -1.2], dolly);

  // they glance at each other mid-walk
  const glance = keys(t, [28, 40, 62, 74], [0, 1, 1, 0]);

  return (
    <Stage camera={{position: camPos, target: camTarget, fov: 44}} fog={[18, 60]} vignette={0.3}>
      <StreetSet />
      <PapaLion
        position={[-0.62, 0, z]}
        walkPhase={t * 0.34}
        walkAmount={1}
        headYaw={glance * 0.45}
        headPitch={-glance * 0.2}
        headTilt={glance * 0.12}
        expression="happy"
      />
      <Cub
        position={[0.78, 0, z + 0.25]}
        lift={Math.abs(Math.sin(t * 0.25)) * 0.12}
        walkPhase={t * 0.5}
        walkAmount={1}
        headYaw={-glance * 0.55}
        headPitch={glance * 0.4}
        headTilt={-glance * 0.15}
        expression="happy"
      />
    </Stage>
  );
};
