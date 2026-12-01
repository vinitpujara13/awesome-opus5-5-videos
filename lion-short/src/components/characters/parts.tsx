import React from 'react';
import * as THREE from 'three';
import type {Vec3} from '../../lib/anim';

// Shared geometries: every primitive is a unit shape scaled per mesh.
export const SPHERE = new THREE.SphereGeometry(1, 32, 24);
export const LOW_SPHERE = new THREE.SphereGeometry(1, 16, 12);

const capsuleCache = new Map<string, THREE.CapsuleGeometry>();
export const capsuleGeo = (radius: number, length: number) => {
  const key = `${radius}-${length}`;
  if (!capsuleCache.has(key)) capsuleCache.set(key, new THREE.CapsuleGeometry(radius, length, 8, 20));
  return capsuleCache.get(key)!;
};

const arcCache = new Map<string, THREE.TorusGeometry>();
/** Half-ring (upper half, like ∩). Rotate PI around z for a smile ∪. */
export const arcGeo = (radius: number, tube: number, arc = Math.PI) => {
  const key = `${radius}-${tube}-${arc}`;
  if (!arcCache.has(key)) arcCache.set(key, new THREE.TorusGeometry(radius, tube, 10, 24, arc));
  return arcCache.get(key)!;
};

type MatProps = {color: string; roughness?: number; gloss?: boolean; opacity?: number};

/** Soft matte "toy plastic" material. */
export const ToyMat: React.FC<MatProps> = ({color, roughness = 0.62, gloss, opacity}) =>
  gloss ? (
    <meshPhysicalMaterial color={color} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} />
  ) : (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={0}
      transparent={opacity !== undefined}
      opacity={opacity ?? 1}
    />
  );

type BallProps = {
  position?: Vec3;
  scale?: Vec3 | number;
  rotation?: Vec3;
  color: string;
  gloss?: boolean;
  opacity?: number;
  shadow?: boolean;
  low?: boolean;
  roughness?: number;
};

export const Ball: React.FC<BallProps> = ({position, scale = 1, rotation, color, gloss, opacity, shadow = true, low, roughness}) => (
  <mesh
    geometry={low ? LOW_SPHERE : SPHERE}
    position={position}
    rotation={rotation}
    scale={scale}
    castShadow={shadow}
    receiveShadow
  >
    <ToyMat color={color} gloss={gloss} opacity={opacity} roughness={roughness} />
  </mesh>
);

type CapsuleProps = {
  position?: Vec3;
  rotation?: Vec3;
  radius: number;
  length: number;
  color: string;
  scale?: Vec3 | number;
};

export const Capsule: React.FC<CapsuleProps> = ({position, rotation, radius, length, color, scale}) => (
  <mesh geometry={capsuleGeo(radius, length)} position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
    <ToyMat color={color} />
  </mesh>
);
