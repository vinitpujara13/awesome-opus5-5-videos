import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ease, mixVec, ramp} from '../../lib/anim';
import type {CameraSpec} from '../../lib/project';
import {Cub, CUB_DESIGN, lionHeadTop, PapaLion, type LionPose} from '../characters';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import {SpeechBubble} from '../overlay/SpeechBubble';
import type {SceneProps} from './types';

/** 3-6 s: arrive at school. Cub stops, looks up, ears droop: "It's so big…" */
export const Arrive: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const t = frame - lead;

  const walkZ = ease(t, [-12, 30], [4.6, 1.0], Easing.out(Easing.quad));
  const walking = 1 - ramp(t, 20, 32);
  const phase = interpolate(t, [-12, 32], [0, 13], {extrapolateRight: 'clamp'});
  const lookUp = ramp(t, 26, 40);
  const turn = ramp(t, 60, 74, Easing.inOut(Easing.back(1.3)));
  const nervous = ramp(t, 34, 56);

  const cam = ramp(t, -12, 90, Easing.inOut(Easing.sin));
  const camera: CameraSpec = {
    position: mixVec([1.6, 1.5, 9.5], [1.3, 1.3, 5.6], cam),
    target: mixVec([0.1, 2.9, -7], [0.25, 1.7, 0.2], ramp(t, 10, 90, Easing.inOut(Easing.sin))),
    fov: 44,
  };

  const cub: LionPose = {
    position: [0.62, 0, walkZ + 0.1],
    rotationY: Math.PI + turn * (Math.PI - 0.5),
    walkPhase: phase * 1.25,
    walkAmount: walking,
    headPitch: 0.65 * lookUp * (1 - turn) - 0.12 * turn,
    headTilt: 0.18 * turn,
    earDroop: nervous,
    shrink: 1 - 0.12 * nervous,
    expression: t > 34 ? 'nervous' : 'happy',
    tailWag: Math.sin(t * 0.1) * 0.35 * (1 - nervous),
  };

  return (
    <>
      <Stage camera={camera} fog={[14, 50]} vignette={0.35}>
        <SchoolSet />
        <PapaLion
          position={[-0.78, 0, walkZ - 0.1]}
          rotationY={Math.PI}
          walkPhase={phase * 0.85}
          walkAmount={walking}
          headPitch={0.15 * lookUp - 0.25 * turn}
          headYaw={-0.55 * turn}
        />
        <Cub {...cub} />
      </Stage>
      <SpeechBubble text="It’s so big…" anchor={lionHeadTop(CUB_DESIGN, cub)} camera={camera} t={t} from={38} to={88} offsetX={170} />
    </>
  );
};
