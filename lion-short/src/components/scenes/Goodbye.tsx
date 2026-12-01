import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {hop, keys, mixVec, ramp, type Vec3} from '../../lib/anim';
import type {CameraSpec} from '../../lib/project';
import {Cub, PapaLion} from '../characters';
import {Heart} from '../environment/Heart';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import {DOOR_SPOT, GATE_SPOT, HUG_CUB_ROT, HUG_LIFT, HUG_PAPA_ROT, HUG_SPOT, PAPA_SPOT} from './layout';
import type {SceneProps} from './types';

/** 13-15 s: cub runs inside, door closes, Papa alone waves; camera pulls back, heart floats up. */
export const Goodbye: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame - lead;

  // Cub: release from the hug, land, run through the door.
  const release = ramp(t, -4, 4, Easing.in(Easing.quad));
  const land = hop(t, 4, 0.01, 0);
  const runIn = ramp(t, 7, 30, Easing.inOut(Easing.quad));
  const mid: Vec3 = [GATE_SPOT[0], 0, GATE_SPOT[2] + 0.3];
  const cubPos = runIn < 0.55 ? mixVec(HUG_SPOT, mid, runIn / 0.55) : mixVec(mid, DOOR_SPOT, (runIn - 0.55) / 0.45);
  const turn = ramp(t, 3, 9);
  const hugging = 1 - ramp(t, -6, 2);
  const door = keys(t, [14, 22, 34, 42], [0, 1, 1, 0]);

  // Papa turns to the school and waves at the closed door.
  const papaTurn = ramp(t, 0, 14);
  const wave = ramp(t, 40, 46);

  // Heart rises from Papa (stays below the closing card).
  const heartT = t - 34;
  const heartPop = spring({frame: heartT, fps, config: {damping: 9, stiffness: 120}});
  const heartY = 3.7 + Math.max(0, heartT) * 0.02;

  // Camera: from the side hug angle, swing behind Papa and pull back.
  const pull = spring({frame: t + 4, fps, config: {damping: 200, mass: 2.5}, durationInFrames: 52});
  const camera: CameraSpec = {
    position: mixVec([7.2, 2.0, 0.2], [3.6, 3.4, 12.8], pull),
    target: mixVec([1.0, 1.7, 2.0], [0.4, 2.4, -2.0], pull),
    fov: 42,
  };

  return (
    <Stage camera={camera} fog={[16, 52]} vignette={0.4}>
      <SchoolSet doorOpen={door} />
      <PapaLion
        position={PAPA_SPOT}
        rotationY={HUG_PAPA_ROT + 0.2 * papaTurn}
        hug={0.75 * hugging}
        lean={0.12 * hugging}
        headPitch={0.08 * papaTurn}
        headTilt={0.1 * wave * Math.sin(t * 0.2)}
        wave={wave}
        waveSide="left"
        waveTime={t}
        eyesClosed={ramp(t, -12, -8) * (1 - ramp(t, -2, 2))}
        expression="content"
      />
      {t < 31 && (
        <Cub
          position={cubPos}
          rotationY={HUG_CUB_ROT + turn * (Math.PI - HUG_CUB_ROT)}
          lift={HUG_LIFT * (1 - release)}
          squash={t >= 4 ? land.squash : 1}
          walkPhase={t * 0.95}
          walkAmount={runIn > 0 ? 1 : 0}
          armSwing={1.6}
          hug={hugging}
          eyesClosed={ramp(t, -12, -8) * (1 - ramp(t, -2, 2))}
          tailWag={Math.sin(t * 0.4) * 0.7}
        />
      )}
      {heartT > 0 && (
        <Heart
          position={[PAPA_SPOT[0] + Math.sin(heartT * 0.12) * 0.2, heartY, PAPA_SPOT[2]]}
          rotation={[0, Math.sin(heartT * 0.1) * 0.3 + 0.25, Math.sin(heartT * 0.15) * 0.15]}
          scale={0.5 * heartPop}
          opacity={interpolate(heartT, [0, 4], [0, 1], {extrapolateRight: 'clamp'})}
        />
      )}
    </Stage>
  );
};
