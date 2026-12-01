import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {mixVec, ramp} from '../../lib/anim';
import type {CameraSpec} from '../../lib/project';
import {Cub, CUB_DESIGN, lionHeadTop, PapaLion, type LionPose} from '../characters';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import {SpeechBubble} from '../overlay/SpeechBubble';
import {GATE_SPOT, PAPA_SPOT} from './layout';
import type {SceneProps} from './types';

const CUB_START: [number, number, number] = [-0.25, 0, 1.6];

/** 9-11 s: cub walks to the gate, turns to face camera, waves: "Bye, Papa!" Over Papa's shoulder. */
export const Wave: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const t = frame - lead;

  const walkP = ramp(t, -12, 22, Easing.inOut(Easing.sin));
  const walking = 1 - ramp(t, 18, 24);
  const turn = ramp(t, 18, 28, Easing.inOut(Easing.back(1.3)));
  const wave = ramp(t, 24, 30);

  const cam = ramp(t, -12, 60);
  const camera: CameraSpec = {
    position: mixVec([-1.0, 3.3, 10.0], [-0.7, 2.9, 8.9], cam),
    target: mixVec([-0.1, 1.4, -1.0], [0.0, 1.3, -2.4], cam),
    fov: 34,
  };

  const cub: LionPose = {
    position: mixVec(CUB_START, GATE_SPOT, walkP),
    rotationY: Math.PI + 0.06 + turn * (Math.PI - 0.06),
    walkPhase: t * 0.55,
    walkAmount: walking,
    armSwing: 1.8,
    headTilt: 0.2 * wave * Math.sin(t * 0.15),
    wave,
    waveTime: t * 1.3,
    tailWag: Math.sin(t * 0.35) * 0.6,
  };

  return (
    <>
      <Stage camera={camera} fog={[12, 45]} vignette={0.35}>
        <SchoolSet />
        <PapaLion position={PAPA_SPOT} rotationY={Math.PI} headPitch={-0.1} wave={ramp(t, 36, 44) * 0.7} waveTime={t} />
        <Cub {...cub} />
      </Stage>
      <SpeechBubble text="Bye, Papa!" anchor={lionHeadTop(CUB_DESIGN, cub)} camera={camera} t={t} from={14} to={60} offsetX={-200} />
    </>
  );
};
