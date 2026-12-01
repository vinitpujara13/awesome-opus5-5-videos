import * as THREE from 'three';
import type {Vec3} from './anim';

export type CameraSpec = {position: Vec3; target: Vec3; fov?: number; roll?: number};

const cam = new THREE.PerspectiveCamera();
const v = new THREE.Vector3();

/**
 * Projects a world point to pixel coordinates with exactly the same camera setup
 * CameraRig applies inside the canvas, so HTML overlays can follow 3D characters.
 */
export const projectToScreen = (point: Vec3, spec: CameraSpec, width: number, height: number) => {
  const {position, target, fov = 40, roll = 0} = spec;
  cam.fov = fov;
  cam.aspect = width / height;
  cam.near = 0.1;
  cam.far = 200;
  cam.position.set(...position);
  cam.up.set(Math.sin(roll), Math.cos(roll), 0);
  cam.lookAt(...target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  v.set(...point).project(cam);
  return {x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, inFront: v.z < 1};
};
