import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {hop, mixVec, ramp, type Vec3} from '../../lib/anim';
import type {CameraSpec} from '../../lib/project';
import {Cub, PapaLion} from '../characters';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import {GATE_SPOT, HUG_CUB_ROT, HUG_LIFT, HUG_PAPA_ROT, HUG_SPOT, PAPA_SPOT} from './layout';
import type {SceneProps} from './types';

const RUN_END: Vec3 = [HUG_SPOT[0] + 0.1, 0, HUG_SPOT[2] - 0.9];

/** 11-13 s: cub suddenly runs back and jumps into Papa's arms. Side-on camera, no text. */
export const Hug: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const t = frame - lead;

  const run = ramp(t, -6, 13, Easing.inOut(Easing.quad));
  const jump = hop(t, 15, 10, 0.5);
  const jumpP = ramp(t, 15, 25, Easing.inOut(Easing.quad));
  const inAir = t >= 15;

  const runDir = Math.atan2(RUN_END[0] - GATE_SPOT[0], RUN_END[2] - GATE_SPOT[2]);
  const cubPos = inAir ? mixVec(RUN_END, HUG_SPOT, jumpP) : mixVec(GATE_SPOT, RUN_END, run);
  const snuggle = Math.sin((t - 26) * 0.18) * ramp(t, 26, 32);

  const papaHug = ramp(t, 8, 22);
  const closed = ramp(t, 27, 31);

  const cam = ramp(t, -6, 28, Easing.inOut(Easing.sin));
  const camera: CameraSpec = {
    position: mixVec([8.2, 2.3, -0.8], [7.2, 2.0, 0.2], cam),
    target: mixVec([0.5, 1.4, 0.0], [1.0, 1.7, 2.0], cam),
    fov: 40,
  };

  return (
    <Stage camera={camera} fog={[14, 50]} vignette={0.4}>
      <SchoolSet />
      <PapaLion
        position={PAPA_SPOT}
        rotationY={HUG_PAPA_ROT}
        lean={0.12 * papaHug}
        headPitch={-0.12 * papaHug}
        headTilt={0.12 * papaHug + 0.04 * snuggle}
        hug={papaHug * 0.75}
        eyesClosed={closed}
        expression="content"
      />
      <Cub
        position={[cubPos[0], 0, cubPos[2] + snuggle * 0.02]}
        rotationY={inAir ? HUG_CUB_ROT : runDir}
        lift={inAir ? HUG_LIFT * jumpP + jump.y : 0}
        squash={jump.squash}
        walkPhase={t * 0.95}
        walkAmount={inAir ? 0 : 1 - ramp(t, 10, 14)}
        armSwing={1.6}
        hug={ramp(t, 18, 26)}
        headTilt={-0.15 * ramp(t, 24, 30)}
        headYaw={0.3 * ramp(t, 24, 30)}
        eyesClosed={closed}
        tailWag={Math.sin(t * 0.4) * 0.7}
      />
    </Stage>
  );
};
