import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {hop, keys, mixVec, ramp, type Vec3} from '../../lib/anim';
import {Cub, PapaLion} from '../characters';
import {Heart} from '../environment/Heart';
import {Stage} from '../environment/Stage';
import {SchoolSet} from '../environment/Sets';
import {GATE_SPOT, PAPA_SPOT} from './Scene4Wave';
import type {SceneProps} from './types';

const PAPA_ROT = Math.PI - 0.3;
const FWD: Vec3 = [Math.sin(PAPA_ROT), 0, Math.cos(PAPA_ROT)];
const HUG_SPOT: Vec3 = [PAPA_SPOT[0] + FWD[0] * 0.9 + 0.25, 0, PAPA_SPOT[2] + FWD[2] * 0.9];
const RUN_END: Vec3 = [HUG_SPOT[0] - FWD[0] * 0.75, 0, HUG_SPOT[2] - FWD[2] * 0.75];
const DOOR: Vec3 = [0, 0, -7.0];
const HUG_LIFT = 1.0;

/** 12-15 s: cub runs back, jumps into a hug, then runs inside. Papa alone, pull-back, heart floats up. */
export const Scene5Hug: React.FC<SceneProps> = ({lead}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame - lead;

  // --- Cub timeline ---------------------------------------------------------
  const runBack = ramp(t, -10, 16, Easing.inOut(Easing.quad));
  const jump = hop(t, 19, 11, 0.55);
  const jumpP = ramp(t, 19, 30, Easing.inOut(Easing.quad));
  const release = ramp(t, 55, 62, Easing.in(Easing.quad));
  const landing = hop(t, 55, 7, 0.1);
  const runIn = ramp(t, 63, 88, Easing.inOut(Easing.quad));

  let cubPos: Vec3;
  let cubRot: number;
  let lift = 0;
  let squash = 1;
  let walk = 0;
  if (t < 19) {
    cubPos = mixVec(GATE_SPOT, RUN_END, runBack);
    cubRot = Math.atan2(RUN_END[0] - GATE_SPOT[0], RUN_END[2] - GATE_SPOT[2]);
    walk = 1 - ramp(t, 13, 18);
    squash = jump.squash;
  } else if (t < 55) {
    cubPos = mixVec(RUN_END, HUG_SPOT, jumpP);
    cubRot = 0.75;
    lift = HUG_LIFT * jumpP + jump.y;
    squash = jump.squash;
    // snuggle sway while hugging
    const sway = Math.sin((t - 30) * 0.18) * ramp(t, 30, 36);
    cubPos = [cubPos[0] + sway * 0.03, 0, cubPos[2]];
  } else if (t < 63) {
    cubPos = HUG_SPOT;
    cubRot = 0.75 + ramp(t, 58, 63) * (Math.PI - 0.75);
    lift = HUG_LIFT * (1 - release);
    squash = t > 62 ? landing.squash : 1;
  } else {
    const mid: Vec3 = [GATE_SPOT[0], 0, GATE_SPOT[2] + 0.4];
    cubPos = runIn < 0.6 ? mixVec(HUG_SPOT, mid, runIn / 0.6) : mixVec(mid, DOOR, (runIn - 0.6) / 0.4);
    cubRot = Math.PI + 0.12;
    walk = 1;
    squash = landing.squash;
  }
  const hugging = ramp(t, 22, 30) * (1 - release);
  const cubClosed = ramp(t, 30, 34) * (1 - ramp(t, 52, 56));

  // --- Papa -----------------------------------------------------------------
  const papaHug = ramp(t, 16, 28) * (1 - ramp(t, 54, 62));
  const papaWave = ramp(t, 68, 74) * 0.8;

  // --- Heart ----------------------------------------------------------------
  const heartT = t - 64;
  const heartPop = spring({frame: heartT, fps, config: {damping: 9, stiffness: 120}});
  const heartY = 3.5 + Math.max(0, heartT) * 0.028;
  const heartOpacity = interpolate(heartT, [0, 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // --- Camera ---------------------------------------------------------------
  const pull = spring({frame: t - 54, fps, config: {damping: 200, mass: 2.5}, durationInFrames: 40});
  const approach = ramp(t, -12, 30);
  const hugCam = mixVec([8.6, 2.6, 2.4], [7.4, 2.2, 3.0], approach);
  const hugTarget = mixVec([0.4, 1.3, 0.6], [1.0, 1.65, 2.1], approach);
  const camPos = mixVec(hugCam, [5.5, 4.6, 12.5], pull);
  const camTarget = mixVec(hugTarget, [0.2, 2.6, -2.2], pull);

  return (
    <Stage camera={{position: camPos, target: camTarget, fov: 42}} fog={[14, 50]} vignette={0.4}>
      <SchoolSet doorOpen={keys(t, [62, 72, 86, 90], [0, 1, 1, 0.6])} />
      <PapaLion
        position={PAPA_SPOT}
        rotationY={PAPA_ROT - 0.25 * ramp(t, 60, 72)}
        lean={0.12 * papaHug}
        headPitch={-0.1 * papaHug + 0.1 * ramp(t, 62, 74)}
        headTilt={0.15 * papaHug + 0.08 * papaWave}
        hug={papaHug * 0.75}
        wave={papaWave}
        waveTime={t}
        eyesClosed={ramp(t, 30, 34) * (1 - ramp(t, 54, 58))}
        expression="content"
      />
      <Cub
        position={cubPos}
        rotationY={cubRot}
        lift={lift}
        squash={squash}
        walkPhase={t * 0.9}
        walkAmount={walk}
        hug={hugging}
        headTilt={-0.15 * hugging}
        headYaw={0.35 * hugging}
        eyesClosed={cubClosed}
        expression="happy"
        tailWag={Math.sin(t * 0.4) * 0.7}
      />
      {heartT > 0 && (
        <Heart
          position={[PAPA_SPOT[0] + Math.sin(heartT * 0.12) * 0.25, heartY, PAPA_SPOT[2]]}
          rotation={[0, Math.sin(heartT * 0.1) * 0.35 + 0.64, Math.sin(heartT * 0.15) * 0.15]}
          scale={0.55 * heartPop}
          opacity={heartOpacity}
        />
      )}
    </Stage>
  );
};
