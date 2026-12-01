import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {hop, mixVec, ramp} from '../../lib/anim';
import {Cub, PapaLion} from '../characters';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import type {SceneProps} from './types';

export const PAPA_SPOT: [number, number, number] = [0.95, 0, 2.6];
export const GATE_SPOT: [number, number, number] = [0, 0, -2.9];
const CUB_START: [number, number, number] = [-0.25, 0, 1.6];

const HOPS = [2, 17, 32];
const HOP_LEN = 11;

/** 9-12 s: cub hops to the gate, turns, waves. Papa waves back. Over-the-shoulder camera. */
export const Scene4Wave: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const t = frame - lead;

  // Three hops; travel distance follows hop progress.
  const hops = HOPS.map((s) => hop(t, s, HOP_LEN, 0.45));
  const travelled = hops.reduce((acc, h) => acc + h.progress, 0) / HOPS.length;
  const active = hops.find((h, i) => t >= HOPS[i] - 5 && t <= HOPS[i] + HOP_LEN + 6) ?? {y: 0, squash: 1};
  const cubPos = mixVec(CUB_START, GATE_SPOT, travelled);

  const turn = ramp(t, 50, 62, Easing.inOut(Easing.back(1.3)));
  const cubWave = ramp(t, 58, 64);
  const papaWave = ramp(t, 63, 71);

  const cam = ramp(t, -12, 90);
  const camPos = mixVec([-1.0, 3.5, 10.0], [-0.6, 3.0, 8.8], cam);
  const camTarget = mixVec([-0.1, 1.2, -1.2], [0.0, 1.0, -2.6], cam);

  return (
    <Stage camera={{position: camPos, target: camTarget, fov: 34}} fog={[12, 45]} vignette={0.35}>
      <SchoolSet />
      <PapaLion
        position={PAPA_SPOT}
        rotationY={Math.PI}
        headPitch={-0.1}
        headTilt={0.1 * papaWave}
        wave={papaWave}
        waveTime={t}
        expression="happy"
      />
      <Cub
        position={cubPos}
        lift={active.y}
        squash={active.squash}
        rotationY={Math.PI + turn * Math.PI}
        headTilt={0.2 * cubWave * Math.sin(t * 0.15)}
        wave={cubWave}
        waveTime={t * 1.3}
        earDroop={0.15 * (1 - ramp(t, 0, 20))}
        expression="happy"
        tailWag={Math.sin(t * 0.35) * 0.6}
      />
    </Stage>
  );
};
