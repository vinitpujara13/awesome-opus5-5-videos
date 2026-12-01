import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {palette} from '../../lib/theme';
import type {Vec3} from '../../lib/anim';
import {CameraRig} from './CameraRig';

export type StageProps = {
  camera: {position: Vec3; target: Vec3; fov?: number; roll?: number};
  fog?: [number, number];
  fogColor?: string;
  /** 0..1 strength of the dark/warm vignette (shallow-focus feel). */
  vignette?: number;
  skyTop?: string;
  skyBottom?: string;
  sunDir?: Vec3;
  children: React.ReactNode;
};

/** Shared sky + lights + fog + camera for every scene. */
export const Stage: React.FC<StageProps> = ({
  camera,
  fog = [16, 48],
  fogColor = palette.fog,
  vignette = 0.35,
  skyTop = palette.skyTop,
  skyBottom = palette.skyBottom,
  sunDir = [6, 11, 7],
  children,
}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 62%, ${fogColor} 100%)`}}>
      <ThreeCanvas width={width} height={height} shadows flat gl={{antialias: true, alpha: true}} dpr={1}>
        <CameraRig {...camera} />
        <fog attach="fog" args={[fogColor, fog[0], fog[1]]} />
        <hemisphereLight args={['#fff3df', '#b9dcae', 1.35]} />
        <ambientLight intensity={0.35} color="#ffe9d6" />
        <directionalLight
          position={sunDir}
          intensity={2.1}
          color="#ffe0b8"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-camera-near={1}
          shadow-camera-far={40}
        />
        {/* Cool rim/fill from the opposite side keeps shadows soft and colourful */}
        <directionalLight position={[-6, 4, -4]} intensity={0.5} color="#cfe6ff" />
        {children}
      </ThreeCanvas>
      {vignette > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 45%, rgba(92,52,38,${0.55 * vignette}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
