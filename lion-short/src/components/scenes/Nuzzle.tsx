import React from 'react';
import {useCurrentFrame} from 'remotion';
import {mixVec, ramp} from '../../lib/anim';
import type {CameraSpec} from '../../lib/project';
import {Cub, lionHeadTop, PAPA_DESIGN, PapaLion, type LionPose} from '../characters';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import {SpeechBubble} from '../overlay/SpeechBubble';
import type {SceneProps} from './types';

/** 6-9 s: Papa kneels and nuzzles the cub: "You'll be brave." Close-up, heavy fog + vignette. */
export const Nuzzle: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const t = frame - lead;

  const kneel = ramp(t, -8, 18);
  const nuzzle = ramp(t, 16, 26) * (1 - ramp(t, 70, 84));
  const rub = Math.sin((t - 16) * 0.2) * nuzzle;
  const comfort = ramp(t, 28, 62);
  const closed = ramp(t, 20, 26) * (1 - ramp(t, 74, 80));

  const cam = ramp(t, -12, 90);
  const camera: CameraSpec = {
    position: mixVec([0.0, 1.9, 7.0], [-0.15, 1.7, 5.9], cam),
    target: mixVec([-0.2, 1.95, 0], [-0.2, 1.8, 0], cam),
    fov: 42,
    roll: 0.02 * Math.sin(t * 0.05),
  };

  const papa: LionPose = {
    position: [-0.72, 0, 0],
    rotationY: Math.PI / 2 - 0.5,
    kneel,
    lean: 0.32 * kneel,
    headPitch: -0.3 * kneel,
    headTilt: 0.1 * rub - 0.08 * kneel,
    headYaw: 0.05 * rub,
    eyesClosed: closed,
    expression: 'content',
  };

  return (
    <>
      <Stage camera={camera} fog={[7, 19]} vignette={1}>
        <SchoolSet />
        <PapaLion {...papa} />
        <Cub
          position={[0.32, 0, 0.12]}
          rotationY={-Math.PI / 2 + 0.5}
          headPitch={0.38 * ramp(t, 4, 18)}
          headTilt={-0.12 * rub}
          earDroop={0.85 * (1 - comfort)}
          shrink={0.88 + 0.12 * comfort}
          eyesClosed={closed}
          expression={t < 22 ? 'nervous' : 'content'}
          tailWag={Math.sin(t * 0.2) * 0.5 * comfort}
        />
      </Stage>
      <SpeechBubble text="You’ll be brave." anchor={lionHeadTop(PAPA_DESIGN, papa)} camera={camera} t={t} from={26} to={86} offsetX={-60} />
    </>
  );
};
