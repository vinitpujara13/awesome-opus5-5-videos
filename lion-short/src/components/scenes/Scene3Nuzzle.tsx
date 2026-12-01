import React from 'react';
import {useCurrentFrame} from 'remotion';
import {mixVec, ramp} from '../../lib/anim';
import {Cub, PapaLion} from '../characters';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import type {SceneProps} from './types';

/** 6-9 s: Papa leans down and nuzzles the cub. Close-up, heavy fog + vignette. */
export const Scene3Nuzzle: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const t = frame - lead;

  const leanIn = ramp(t, -6, 22) * (1 - ramp(t, 74, 92) * 0.5);
  const nuzzle = ramp(t, 20, 30) * (1 - ramp(t, 68, 80));
  const rub = Math.sin((t - 20) * 0.2) * nuzzle;
  const comfort = ramp(t, 28, 58);
  const closed = ramp(t, 24, 30) * (1 - ramp(t, 72, 78));

  const cam = ramp(t, -12, 90);
  const camPos = mixVec([0.0, 1.85, 7.0], [-0.2, 1.6, 5.7], cam);
  const camTarget = mixVec([-0.25, 1.85, 0], [-0.25, 1.7, 0], cam);

  return (
    <Stage camera={{position: camPos, target: camTarget, fov: 40, roll: 0.02 * Math.sin(t * 0.05)}} fog={[7, 19]} vignette={1}>
      <SchoolSet />
      <PapaLion
        position={[-0.68, 0, 0]}
        rotationY={Math.PI / 2 - 0.5}
        lean={0.42 * leanIn}
        headPitch={-0.35 * leanIn}
        headTilt={0.1 * rub - 0.08 * leanIn}
        headYaw={0.05 * rub}
        eyesClosed={closed}
        expression="content"
      />
      <Cub
        position={[0.38, 0, 0.12]}
        rotationY={-Math.PI / 2 + 0.5}
        headPitch={0.42 * ramp(t, 6, 22)}
        headTilt={-0.12 * rub}
        earDroop={0.85 * (1 - comfort)}
        shrink={0.88 + 0.12 * comfort}
        eyesClosed={closed}
        expression={t < 26 ? 'nervous' : 'content'}
        tailWag={Math.sin(t * 0.2) * 0.5 * comfort}
      />
    </Stage>
  );
};
