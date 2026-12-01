import React from 'react';
import {useCurrentFrame} from 'remotion';
import {palette} from '../../lib/theme';
import type {Vec3} from '../../lib/anim';
import {Ball} from '../characters/parts';

/** Pseudo-random but deterministic helper. */
export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type TreeProps = {position: Vec3; scale?: number; variant?: number; seed?: number};

/** Low-poly tree: round (icosahedron stack) or pine (cones). Flat shaded. */
export const Tree: React.FC<TreeProps> = ({position, scale = 1, variant = 0, seed = 0}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.05 + seed) * 0.02;
  const leaf = palette.leaves[Math.floor(rand(seed) * palette.leaves.length)];
  const leaf2 = palette.leaves[Math.floor(rand(seed + 3) * palette.leaves.length)];
  return (
    <group position={position} scale={scale} rotation={[0, rand(seed) * 6, sway]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.13, 0.2, 1.2, 6]} />
        <meshStandardMaterial color={palette.trunk} roughness={0.8} flatShading />
      </mesh>
      {variant === 0 ? (
        <>
          <mesh position={[0, 1.75, 0]} castShadow receiveShadow>
            <icosahedronGeometry args={[0.95, 0]} />
            <meshStandardMaterial color={leaf} roughness={0.7} flatShading />
          </mesh>
          <mesh position={[0.35, 2.35, 0.1]} castShadow>
            <icosahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial color={leaf2} roughness={0.7} flatShading />
          </mesh>
        </>
      ) : (
        <>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 1.3 + i * 0.6, 0]} castShadow receiveShadow>
              <coneGeometry args={[0.95 - i * 0.22, 1.1, 7]} />
              <meshStandardMaterial color={i % 2 ? leaf2 : leaf} roughness={0.7} flatShading />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

export const Bush: React.FC<{position: Vec3; scale?: number; seed?: number}> = ({position, scale = 1, seed = 0}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial color={palette.leaves[(seed + 1) % 4]} flatShading roughness={0.7} />
    </mesh>
    <mesh position={[0.4, 0.22, 0.05]} castShadow>
      <dodecahedronGeometry args={[0.32, 0]} />
      <meshStandardMaterial color={palette.leaves[(seed + 2) % 4]} flatShading roughness={0.7} />
    </mesh>
    {/* tiny flowers */}
    <Ball position={[0.1, 0.68, 0.25]} scale={0.07} color="#ff9fb5" shadow={false} />
    <Ball position={[0.45, 0.5, 0.25]} scale={0.06} color="#fff2a8" shadow={false} />
  </group>
);

/** Warm sun with a soft halo. Unaffected by fog. */
export const Sun: React.FC<{position: Vec3; size?: number}> = ({position, size = 2.2}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.08) * 0.04;
  return (
    <group position={position}>
      <mesh scale={size}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshBasicMaterial color={palette.sun} fog={false} />
      </mesh>
      {[1.5, 2.1, 2.9].map((s, i) => (
        <mesh key={s} scale={size * s * pulse}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshBasicMaterial color="#fff1b8" transparent opacity={0.28 - i * 0.08} fog={false} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

export const Cloud: React.FC<{position: Vec3; scale?: number; drift?: number}> = ({position, scale = 1, drift = 0.01}) => {
  const frame = useCurrentFrame();
  return (
    <group position={[position[0] + frame * drift, position[1], position[2]]} scale={scale}>
      {[
        [0, 0, 0, 1],
        [1.1, -0.2, 0, 0.75],
        [-1.1, -0.25, 0, 0.7],
        [0.4, 0.45, 0, 0.7],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} scale={[s, s * 0.85, s * 0.7]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color={palette.cloud} roughness={1} fog={false} emissive="#ffffff" emissiveIntensity={0.35} />
        </mesh>
      ))}
    </group>
  );
};

/** Big grass ground that receives soft shadows. */
export const Ground: React.FC<{color?: string}> = ({color = palette.grass}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[300, 300]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>
);

/** Little round street lamp. */
export const Lamp: React.FC<{position: Vec3}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 1.2, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.08, 2.4, 10]} />
      <meshStandardMaterial color="#8a7bb8" roughness={0.5} />
    </mesh>
    <Ball position={[0, 2.5, 0]} scale={0.22} color="#fff4c4" />
  </group>
);
