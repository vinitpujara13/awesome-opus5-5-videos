import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ease, mixVec, ramp} from '../../lib/anim';
import {Cub, PapaLion} from '../characters';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import type {SceneProps} from './types';

/** 3-6 s: arrive at school. Cub stops, looks up, ears droop, shrinks (nervous). */
export const Scene2School: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const t = frame - lead;

  const walkZ = ease(t, [-12, 38], [5.0, 1.0], Easing.out(Easing.quad));
  const walking = 1 - ramp(t, 28, 40);
  const phase = interpolate(t, [-12, 40], [0, 15], {extrapolateRight: 'clamp'});

  const lookUp = ramp(t, 34, 48);
  const turn = ramp(t, 52, 66, Easing.inOut(Easing.back(1.4)));
  const nervous = ramp(t, 46, 66);

  const cam = ramp(t, -12, 90, Easing.inOut(Easing.sin));
  const camPos = mixVec([1.6, 1.6, 9.5], [1.2, 1.25, 4.6], cam);
  const camTarget = mixVec([0, 2.9, -7], [0.3, 1.0, 0.6], ramp(t, 20, 90, Easing.inOut(Easing.sin)));

  return (
    <Stage camera={{position: camPos, target: camTarget, fov: 44}} fog={[14, 50]} vignette={0.35}>
      <SchoolSet />
      <PapaLion
        position={[-0.78, 0, walkZ - 0.1]}
        rotationY={Math.PI}
        walkPhase={phase * 0.85}
        walkAmount={walking}
        headPitch={0.15 * lookUp - 0.25 * turn}
        headYaw={-0.55 * turn}
        expression="happy"
      />
      <Cub
        position={[0.62, 0, walkZ + 0.1]}
        rotationY={Math.PI + turn * (Math.PI - 0.45)}
        walkPhase={phase * 1.25}
        walkAmount={walking}
        headPitch={0.6 * lookUp * (1 - turn) - 0.12 * turn}
        headTilt={0.18 * turn}
        earDroop={nervous}
        shrink={1 - 0.12 * nervous}
        squash={1 - 0.04 * Math.sin(ramp(t, 52, 66) * Math.PI)}
        expression={t > 50 ? 'nervous' : 'happy'}
        tailWag={Math.sin(t * 0.1) * 0.35 * (1 - nervous)}
      />
    </Stage>
  );
};
