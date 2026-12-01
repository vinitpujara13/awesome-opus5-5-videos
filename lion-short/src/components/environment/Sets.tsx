import React from 'react';
import {RoundedBox} from '@react-three/drei';
import {palette} from '../../lib/theme';
import type {Vec3} from '../../lib/anim';
import {Bush, Cloud, Ground, Lamp, rand, Sun, Tree} from './Nature';
import {School, SchoolGate} from './School';

/** Small pastel house for the background. */
export const House: React.FC<{position: Vec3; color: string; rotationY?: number; scale?: number}> = ({
  position,
  color,
  rotationY = 0,
  scale = 1,
}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <RoundedBox args={[2.4, 2, 2.2]} radius={0.15} smoothness={3} position={[0, 1, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.7} />
    </RoundedBox>
    <mesh position={[0, 2 + 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.9 / 1.732, 2.5, 1.4 / 1.5]} castShadow>
      <cylinderGeometry args={[1, 1, 1, 3]} />
      <meshStandardMaterial color={palette.roof} flatShading roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.2, 1.11]}>
      <circleGeometry args={[0.32, 24]} />
      <meshStandardMaterial color={palette.window} emissive="#e3f4ff" emissiveIntensity={0.3} />
    </mesh>
  </group>
);

const Hills: React.FC<{z: number}> = ({z}) => (
  <group>
    {[
      [-14, z, 9, palette.grassDark],
      [2, z - 8, 12, palette.grass],
      [18, z - 2, 10, palette.grassDark],
    ].map(([x, zz, r, c], i) => (
      <mesh key={i} position={[x as number, -r * 0.55, zz as number]} scale={[r as number, r as number, (r as number) * 0.6]}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color={c as string} roughness={1} />
      </mesh>
    ))}
  </group>
);

/** Scene 1: a sunny tree-lined lane heading towards camera. */
export const StreetSet: React.FC = () => {
  const trees: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const z = 8 - i * 3.6;
    [-1, 1].forEach((dir) => {
      const seed = i * 2 + (dir > 0 ? 1 : 0);
      trees.push(
        <Tree
          key={`${i}${dir}`}
          seed={seed}
          variant={seed % 3 === 0 ? 1 : 0}
          scale={0.95 + rand(seed) * 0.45}
          position={[dir * (3.4 + rand(seed + 7) * 1.6), 0, z + rand(seed + 2) * 1.2]}
        />,
      );
    });
  }
  return (
    <group>
      <Ground />
      {/* lane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow>
        <planeGeometry args={[4, 90]} />
        <meshStandardMaterial color={palette.road} roughness={0.9} />
      </mesh>
      {Array.from({length: 18}).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 8 - i * 3.2]} receiveShadow>
          <planeGeometry args={[0.18, 1.3]} />
          <meshStandardMaterial color={palette.roadLine} />
        </mesh>
      ))}
      {[-1, 1].map((dir) => (
        <RoundedBox key={dir} args={[0.3, 0.14, 90]} radius={0.06} position={[dir * 2.1, 0.05, -20]} receiveShadow>
          <meshStandardMaterial color={palette.curb} roughness={0.8} />
        </RoundedBox>
      ))}
      {trees}
      {[0, 1, 2, 3].map((i) => (
        <Lamp key={i} position={[(i % 2 ? 1 : -1) * 2.55, 0, 4 - i * 7]} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bush key={i} seed={i} position={[(i % 2 ? 1 : -1) * 2.7, 0, 6 - i * 5]} scale={0.8} />
      ))}
      <House position={[-8, 0, -14]} color={palette.house[0]} rotationY={0.5} />
      <House position={[8.5, 0, -20]} color={palette.house[1]} rotationY={-0.5} />
      <House position={[-7.5, 0, -30]} color={palette.house[2]} rotationY={0.4} />
      <Hills z={-55} />
      <Sun position={[-5, 15, -60]} size={2.6} />
      <Cloud position={[5, 13, -50]} scale={1.8} />
      <Cloud position={[-10, 17, -58]} scale={1.5} />
    </group>
  );
};

/** Scenes 2-5: school, gate and the walkway in front of it. */
export const SchoolSet: React.FC<{doorOpen?: number}> = ({doorOpen = 0}) => (
  <group>
    <Ground />
    {/* walkway from street through the gate to the door */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
      <planeGeometry args={[2, 14]} />
      <meshStandardMaterial color={palette.road} roughness={0.9} />
    </mesh>
    {/* street crossing the frame */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 4.5]} receiveShadow>
      <planeGeometry args={[60, 3]} />
      <meshStandardMaterial color={palette.road} roughness={0.9} />
    </mesh>
    {Array.from({length: 7}).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-0.7 + (i % 2) * 1.4, 0.02, -1 - Math.floor(i / 2) * 1.0]}>
        <circleGeometry args={[0.28, 20]} />
        <meshStandardMaterial color={palette.roadLine} />
      </mesh>
    ))}
    <School position={[0, 0, -8]} doorOpen={doorOpen} />
    <SchoolGate z={-3.5} />
    <Bush position={[-2.6, 0, -4.4]} seed={1} />
    <Bush position={[2.4, 0, -4.4]} seed={2} />
    <Bush position={[-3.6, 0, -2.6]} seed={3} scale={0.8} />
    <Bush position={[3.4, 0, -2.4]} seed={0} scale={0.9} />
    <Tree position={[-5.2, 0, -6]} seed={3} scale={1.4} />
    <Tree position={[5.4, 0, -6.6]} seed={6} scale={1.5} variant={1} />
    <Tree position={[-7.5, 0, -11]} seed={8} scale={1.6} />
    <Tree position={[7.8, 0, -12]} seed={9} scale={1.7} />
    <Tree position={[-4.2, 0, 1.5]} seed={11} scale={1.2} variant={1} />
    <Tree position={[5.2, 0, -1.2]} seed={12} scale={1.25} />
    <Tree position={[-6.5, 0, 7]} seed={14} scale={1.3} />
    <Tree position={[6.8, 0, 7.5]} seed={15} scale={1.3} variant={1} />
    <House position={[-12, 0, -16]} color={palette.house[0]} rotationY={0.4} />
    <House position={[12, 0, -18]} color={palette.house[2]} rotationY={-0.4} />
    <Hills z={-45} />
    <Sun position={[7, 17, -50]} size={2.6} />
    <Cloud position={[-6, 14, -42]} scale={1.6} />
    <Cloud position={[9, 11, -40]} scale={1.3} />
  </group>
);
