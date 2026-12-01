import type {Vec3} from '../../lib/anim';

/** Shared blocking for the school scenes so beats cut together. */
export const PAPA_SPOT: Vec3 = [0.95, 0, 2.6];
export const GATE_SPOT: Vec3 = [0, 0, -2.6];
export const DOOR_SPOT: Vec3 = [0, 0, -7.0];

/** Hug blocking (side-on). */
export const HUG_PAPA_ROT = Math.PI - 0.2;
const fwd: Vec3 = [Math.sin(HUG_PAPA_ROT), 0, Math.cos(HUG_PAPA_ROT)];
export const HUG_SPOT: Vec3 = [PAPA_SPOT[0] + fwd[0] * 1.0, 0, PAPA_SPOT[2] + fwd[2] * 1.0];
export const HUG_LIFT = 0.6;
export const HUG_CUB_ROT = 0.35; // faces Papa, cheated slightly towards the side camera
