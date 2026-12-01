import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {useCurrentFrame} from 'remotion';
import {blinkAmount, breathe, type Vec3} from '../../lib/anim';
import type {LionColors} from '../../lib/theme';
import {arcGeo, Ball, Capsule, ToyMat} from './parts';

export type Expression = 'happy' | 'nervous' | 'content' | 'neutral';

/**
 * Everything that animates a lion. All values are optional so a scene only sets
 * what it needs. Angles in radians.
 */
export type LionPose = {
  position?: Vec3;
  /** Facing direction around Y. 0 = facing +z (towards a default camera). */
  rotationY?: number;
  /** Extra height (jumps, hops). */
  lift?: number;
  /** Squash & stretch: <1 squashes, >1 stretches. Volume preserving. */
  squash?: number;
  /** Uniform size multiplier on top of the character scale (e.g. 0.9 = nervous shrink). */
  shrink?: number;
  /** Walk cycle phase (radians, keep increasing) and amount (0 = still, 1 = full stride). */
  walkPhase?: number;
  walkAmount?: number;
  /** Forward lean from the hips. */
  lean?: number;
  headPitch?: number; // + looks up
  headYaw?: number; // + turns to its left (+x when facing +z)
  headTilt?: number; // roll
  /** 0 = perky ears, 1 = fully drooped. */
  earDroop?: number;
  /** 0..1 raise of the right paw for waving; waveTime drives the wiggle. */
  wave?: number;
  waveTime?: number;
  /** Which paw waves: 'right' (+x side) or 'left'. */
  waveSide?: 'right' | 'left';
  /** 0..1 both arms forward / around for a hug. */
  hug?: number;
  expression?: Expression;
  /** Force eyes closed (0..1) on top of the automatic blink. */
  eyesClosed?: number;
  tailWag?: number;
  /** 0..1 kneel / sit down: hips drop, legs fold forward. */
  kneel?: number;
  /** Arm swing multiplier while walking (1 = normal, >1 = happy big swings). */
  armSwing?: number;
  /** Desync blink / breathing between characters. */
  seed?: number;
  /** Frame used for idle loops; defaults to the sequence frame. */
  frame?: number;
};

export type LionDesign = {
  colors: LionColors;
  /** Overall size: 1 = Papa. */
  size: number;
  mane: boolean;
  /** Eye radius multiplier. */
  eyeScale: number;
  /** Head size multiplier relative to body. */
  headScale: number;
  backpack?: boolean;
};

export type LionProps = LionPose & {design: LionDesign};

const EYE_COLOR = '#1d1410';
const HIP_Y = 0.6;

const Tail: React.FC<{colors: LionColors; wag: number}> = ({colors, wag}) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.05, -0.3),
      new THREE.Vector3(0, 0.15, -0.58),
      new THREE.Vector3(0, 0.5, -0.68),
      new THREE.Vector3(0, 0.78, -0.6),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.065, 10, false);
  }, []);
  return (
    <group position={[0, 0.12, -0.5]} rotation={[0, wag, wag * 0.4]}>
      <mesh geometry={geo} castShadow>
        <ToyMat color={colors.fur} />
      </mesh>
      <Ball position={[0, 0.82, -0.58]} scale={[0.16, 0.2, 0.16]} color={colors.tuft} />
    </group>
  );
};

const Eye: React.FC<{
  x: number;
  y: number;
  z: number;
  r: number;
  close: number;
  furColor: string;
  lineColor: string;
  happyClosed: boolean;
}> = ({x, y, z, r, close, furColor, lineColor, happyClosed}) => {
  const lidR = r * 1.12;
  const closed = close > 0.82;
  return (
    <group position={[x, y, z]}>
      {!closed && (
        <>
          <Ball scale={r} color={EYE_COLOR} gloss shadow={false} />
          <mesh position={[r * 0.32, r * 0.38, r * 0.8]} scale={r * 0.3}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-r * 0.3, -r * 0.3, r * 0.88]} scale={r * 0.13}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </>
      )}
      {close > 0.02 && !closed && (
        <Ball position={[0, lidR * (1 - close), 0.005]} scale={[lidR, lidR * close, lidR]} color={furColor} shadow={false} />
      )}
      {closed && (
        <mesh
          geometry={arcGeo(r * 0.7, r * 0.13)}
          position={[0, -r * 0.25, r * 0.55]}
          rotation={[0, 0, happyClosed ? 0 : Math.PI]}
        >
          <meshStandardMaterial color={lineColor} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
};

/** Base lion: PapaLion and Cub are thin wrappers that pass a design. */
export const Lion: React.FC<LionProps> = ({
  design,
  position = [0, 0, 0],
  rotationY = 0,
  lift = 0,
  squash = 1,
  shrink = 1,
  walkPhase = 0,
  walkAmount = 0,
  lean = 0,
  headPitch = 0,
  headYaw = 0,
  headTilt = 0,
  earDroop = 0,
  wave = 0,
  waveTime = 0,
  waveSide = 'right',
  hug = 0,
  expression = 'happy',
  eyesClosed = 0,
  tailWag,
  kneel = 0,
  armSwing: armSwingMul = 1,
  seed = 0,
  frame: frameOverride,
}) => {
  const seqFrame = useCurrentFrame();
  const frame = frameOverride ?? seqFrame;
  const {colors, size, mane, eyeScale, headScale: hs, backpack} = design;

  // Idle loops
  const breath = breathe(frame, seed);
  const blink = blinkAmount(frame, seed);
  const close = Math.max(blink, eyesClosed);
  const wag = tailWag ?? Math.sin(frame * 0.12 + seed) * 0.35;

  // Walk cycle
  const s = Math.sin(walkPhase);
  const legSwing = s * 0.6 * walkAmount;
  const legFold = -1.35 * kneel;
  const hipY = HIP_Y - 0.34 * kneel;
  const armSwing = s * 0.45 * walkAmount * armSwingMul;
  const bob = Math.abs(Math.cos(walkPhase)) * 0.07 * walkAmount;
  const sway = s * 0.06 * walkAmount;

  // Squash & stretch (volume preserving), pivot at the feet.
  const side = 1 / Math.sqrt(squash);
  const k = size * shrink;

  // Arms
  const restZ = 0.2;
  const waveWiggle = Math.sin(waveTime * 0.55) * 0.45 * wave;
  const wr = waveSide === 'right' ? wave : 0;
  const wl = waveSide === 'left' ? wave : 0;
  const rightArmRot: Vec3 = [
    -armSwing - hug * 1.25 - wr * 0.25,
    0,
    restZ + wr * 1.95 + (wr ? waveWiggle : 0) - hug * 0.5,
  ];
  const leftArmRot: Vec3 = [armSwing - hug * 1.25 - wl * 0.25, 0, -restZ - wl * 1.95 - (wl ? waveWiggle : 0) + hug * 0.5];

  const droop = earDroop * 1.15;
  const r = 0.12 * eyeScale * hs;
  const f = (v: number) => v * hs; // face coordinate scaler

  return (
    <group position={[position[0], position[1] + lift, position[2]]} rotation={[0, rotationY, 0]}>
      <group scale={[k * side, k * squash, k * side]}>
        {/* Legs */}
        {[-1, 1].map((dir) => (
          <group key={dir} position={[dir * 0.33, hipY, 0]} rotation={[dir * legSwing + legFold, 0, 0]}>
            <Capsule position={[0, -0.3, 0]} radius={0.21} length={0.2} color={colors.fur} />
            <Ball position={[0, -0.54, 0.1]} scale={[0.2, 0.1, 0.22]} color={colors.belly} />
          </group>
        ))}

        {/* Upper body pivots at the hips */}
        <group position={[0, hipY + bob, 0]} rotation={[lean, 0, sway]}>
          {/* Torso + belly */}
          <group position={[0, 0.6, 0]} scale={[breath, 1 / breath, breath]}>
            <Ball scale={[0.72, 0.8, 0.66]} color={colors.fur} />
            <Ball position={[0, -0.08, 0.36]} scale={[0.5, 0.58, 0.36]} color={colors.belly} />
          </group>

          <Tail colors={colors} wag={wag} />

          {/* Arms */}
          <group position={[0.58, 0.98, 0.05]} rotation={rightArmRot}>
            <Capsule position={[0, -0.3, 0]} radius={0.16} length={0.32} color={colors.fur} />
            <Ball position={[0, -0.6, 0.02]} scale={0.19} color={colors.belly} />
          </group>
          <group position={[-0.58, 0.98, 0.05]} rotation={leftArmRot}>
            <Capsule position={[0, -0.3, 0]} radius={0.16} length={0.32} color={colors.fur} />
            <Ball position={[0, -0.6, 0.02]} scale={0.19} color={colors.belly} />
          </group>

          {/* Backpack */}
          {backpack && (
            <group>
              <RoundedBox args={[0.82, 0.86, 0.42]} radius={0.15} smoothness={4} position={[0, 0.66, -0.6]} castShadow>
                <ToyMat color="#f0605d" />
              </RoundedBox>
              <RoundedBox args={[0.56, 0.36, 0.14]} radius={0.06} smoothness={3} position={[0, 0.5, -0.83]} castShadow>
                <ToyMat color="#ff8a7a" />
              </RoundedBox>
              <RoundedBox args={[0.84, 0.24, 0.46]} radius={0.1} smoothness={3} position={[0, 1.04, -0.6]} castShadow>
                <ToyMat color="#d94b4b" />
              </RoundedBox>
              {[-1, 1].map((dir) => (
                <mesh key={dir} position={[dir * 0.34, 0.74, -0.04]} rotation={[0, Math.PI / 2, 0]} scale={[0.66, 0.58, 1]} castShadow>
                  <torusGeometry args={[1, 0.09, 10, 40]} />
                  <ToyMat color="#d94b4b" />
                </mesh>
              ))}
            </group>
          )}

          {/* Head */}
          <group position={[0, 1.3, 0.05]} rotation={[-headPitch, headYaw, headTilt]}>
            <group position={[0, 0.55 * hs, 0]}>
              {/* Mane */}
              {mane && (
                <group position={[0, -0.02, -0.08]}>
                  <Ball position={[0, 0, -0.2]} scale={[0.92, 0.9, 0.4]} color={colors.maneDark} />
                  {Array.from({length: 18}).map((_, i) => {
                    const a = (i / 18) * Math.PI * 2;
                    return (
                      <Ball
                        key={i}
                        low
                        position={[Math.cos(a) * 0.8, Math.sin(a) * 0.76, -0.02]}
                        scale={0.27 + (i % 2) * 0.03}
                        color={i % 2 ? colors.mane : colors.maneDark}
                      />
                    );
                  })}
                  {Array.from({length: 12}).map((_, i) => {
                    const a = (i / 12) * Math.PI * 2 + 0.26;
                    return (
                      <Ball
                        key={`o${i}`}
                        low
                        position={[Math.cos(a) * 0.98, Math.sin(a) * 0.92, -0.2]}
                        scale={0.24}
                        color={colors.maneDark}
                      />
                    );
                  })}
                </group>
              )}

              {/* Skull */}
              <Ball scale={[0.7 * hs, 0.64 * hs, 0.64 * hs]} color={colors.fur} />

              {/* Ears */}
              {[-1, 1].map((dir) => (
                <group
                  key={dir}
                  position={[dir * f(0.44), f(0.44), f(mane ? 0.12 : 0.04)]}
                  rotation={[droop * 0.35, 0, -dir * (0.3 + droop)]}
                >
                  <Ball position={[0, f(0.1), 0]} scale={[f(0.21), f(0.2), f(0.11)]} color={colors.fur} />
                  <Ball position={[0, f(0.1), f(0.06)]} scale={[f(0.11), f(0.11), f(0.06)]} color={colors.earInner} shadow={false} />
                </group>
              ))}

              {/* Eyes */}
              {[-1, 1].map((dir) => (
                <Eye
                  key={dir}
                  x={dir * f(0.25)}
                  y={f(0.08)}
                  z={f(0.53)}
                  r={r}
                  close={close}
                  furColor={colors.fur}
                  lineColor={EYE_COLOR}
                  happyClosed={expression === 'content' || expression === 'happy'}
                />
              ))}

              {/* Worried brows */}
              {expression === 'nervous' &&
                [-1, 1].map((dir) => (
                  <group key={dir} position={[dir * f(0.25), f(0.08) + r + f(0.08), f(0.58)]} rotation={[0, 0, -dir * 0.45]}>
                    <Capsule rotation={[0, 0, Math.PI / 2]} radius={f(0.022)} length={f(0.11)} color={colors.nose} />
                  </group>
                ))}

              {/* Muzzle, nose, mouth */}
              {[-1, 1].map((dir) => (
                <Ball key={dir} position={[dir * f(0.11), f(-0.18), f(0.52)]} scale={f(0.17)} color={colors.belly} />
              ))}
              <Ball position={[0, f(-0.31), f(0.48)]} scale={f(0.12)} color={colors.belly} />
              <Ball position={[0, f(-0.07), f(0.67)]} scale={[f(0.1), f(0.07), f(0.07)]} color={colors.nose} gloss shadow={false} />
              {expression === 'nervous' ? (
                <Ball position={[0, f(-0.33), f(0.6)]} scale={[f(0.045), f(0.03), f(0.02)]} color="#5a2d22" shadow={false} />
              ) : (
                <mesh
                  geometry={arcGeo(f(0.07), f(0.016))}
                  position={[0, f(-0.3), f(0.62)]}
                  rotation={[0.2, 0, Math.PI]}
                >
                  <meshStandardMaterial color="#5a2d22" roughness={0.5} />
                </mesh>
              )}

              {/* Blush */}
              {[-1, 1].map((dir) => (
                <Ball
                  key={dir}
                  position={[dir * f(0.42), f(-0.12), f(0.45)]}
                  scale={[f(0.1), f(0.06), f(0.04)]}
                  color={colors.blush}
                  opacity={expression === 'nervous' ? 0.45 : 0.8}
                  shadow={false}
                />
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

/**
 * World-space point just above the top of a lion's head (mane included).
 * Used to anchor speech bubbles; mirrors the rig's hip -> neck -> head chain.
 */
export const lionHeadTop = (design: LionDesign, pose: LionPose): Vec3 => {
  const {position = [0, 0, 0], rotationY = 0, lift = 0, squash = 1, shrink = 1, lean = 0, kneel = 0} = pose;
  const hs = design.headScale;
  const k = design.size * shrink;
  const hipY = HIP_Y - 0.34 * kneel;
  const neckUp = 1.3 + 0.55 * hs; // hip -> head centre
  const localY = hipY + Math.cos(lean) * neckUp;
  const localZ = 0.05 + Math.sin(lean) * neckUp;
  const top = design.mane ? 1.05 : 0.84 * hs; // head centre -> top of mane / ears
  const y = (localY + top) * k * squash;
  const z = localZ * k / Math.sqrt(squash);
  return [position[0] + Math.sin(rotationY) * z, position[1] + lift + y, position[2] + Math.cos(rotationY) * z];
};
