import React from 'react';
import {useThree} from '@react-three/fiber';
import type {PerspectiveCamera} from 'three';
import type {Vec3} from '../../lib/anim';

/** Imperatively places the default camera every frame (Remotion drives the frame, R3F renders it). */
export const CameraRig: React.FC<{position: Vec3; target: Vec3; fov?: number; roll?: number}> = ({
  position,
  target,
  fov = 40,
  roll = 0,
}) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  camera.position.set(...position);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(...target);
  if (camera.fov !== fov) {
    camera.fov = fov;
  }
  camera.near = 0.1;
  camera.far = 200;
  camera.updateProjectionMatrix();
  return null;
};
