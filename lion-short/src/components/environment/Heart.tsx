import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Vec3} from '../../lib/anim';
import {palette} from '../../lib/theme';

/** Puffy extruded heart, centred on its origin. */
export const Heart: React.FC<{position?: Vec3; scale?: number; rotation?: Vec3; opacity?: number; color?: string}> = ({
  position,
  scale = 1,
  rotation,
  opacity = 1,
  color = palette.heart,
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.15, -0.35, -0.6, -0.1, -0.6, 0.22);
    s.bezierCurveTo(-0.6, 0.5, -0.3, 0.62, 0, 0.38);
    s.bezierCurveTo(0.3, 0.62, 0.6, 0.5, 0.6, 0.22);
    s.bezierCurveTo(0.6, -0.1, 0.15, -0.35, 0, -0.5);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 6,
      curveSegments: 24,
    });
    g.center();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={position} scale={scale} rotation={rotation}>
      <meshStandardMaterial
        color={color}
        roughness={0.35}
        emissive={color}
        emissiveIntensity={0.25}
        transparent
        opacity={opacity}
        fog={false}
      />
    </mesh>
  );
};
