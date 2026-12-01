import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';
import {palette} from '../../lib/theme';
import {fontFamily, waitUntilDone} from '../../lib/font';
import type {Vec3} from '../../lib/anim';
import {Ball} from '../characters/parts';

/** Canvas texture for the "SCHOOL" sign, drawn once the rounded font is loaded. */
const useSignTexture = (text: string) => {
  const [handle] = useState(() => delayRender('school sign font'));
  const [ready, setReady] = useState(false);
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    waitUntilDone()
      .then(() => document.fonts.load(`700 150px ${fontFamily}`))
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);
  // The canvas only redraws when Remotion's frame changes, so draw once more after
  // the texture exists before letting the frame be captured.
  useEffect(() => {
    if (!ready) return;
    advance(performance.now());
    continueRender(handle);
  }, [ready, advance, handle]);
  return useMemo(() => {
    if (!ready) return null;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = `700 170px ${fontFamily}, "Arial Rounded MT Bold", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.signText;
    ctx.fillText(text, c.width / 2, c.height / 2 + 12);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [ready, text]);
};

const RoundWindow: React.FC<{position: Vec3; r?: number}> = ({position, r = 0.52}) => (
  <group position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[r, r, 0.06, 40]} />
      <meshStandardMaterial color={palette.window} roughness={0.2} emissive="#d8f0ff" emissiveIntensity={0.25} />
    </mesh>
    <mesh position={[0, 0, 0.04]} castShadow>
      <torusGeometry args={[r, 0.1, 14, 40]} />
      <meshStandardMaterial color="#ffffff" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0, 0.05]}>
      <boxGeometry args={[r * 2, 0.06, 0.04]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[0, 0, 0.05]}>
      <boxGeometry args={[0.06, r * 2, 0.04]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    {/* glint */}
    <Ball position={[-r * 0.45, r * 0.45, 0.05]} scale={[0.09, 0.09, 0.02]} color="#ffffff" shadow={false} />
  </group>
);

const Clock: React.FC<{position: Vec3}> = ({position}) => {
  const frame = useCurrentFrame();
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.08, 40]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <torusGeometry args={[0.45, 0.07, 12, 40]} />
        <meshStandardMaterial color={palette.roofDark} />
      </mesh>
      <mesh position={[0, 0.12, 0.07]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.05, 0.26, 0.02]} />
        <meshStandardMaterial color="#5b4a6b" />
      </mesh>
      <mesh position={[0, 0, 0.07]} rotation={[0, 0, -frame * 0.01 - 1.2]}>
        <boxGeometry args={[0.04, 0.6, 0.02]} />
        <meshStandardMaterial color="#5b4a6b" />
      </mesh>
    </group>
  );
};

export type SchoolProps = {
  position?: Vec3;
  /** 0 = door closed, 1 = fully open. */
  doorOpen?: number;
};

/** Cute school: rounded box + triangle roof, round windows, clock, "SCHOOL" sign. Front faces +z. */
export const School: React.FC<SchoolProps> = ({position = [0, 0, -8], doorOpen = 0}) => {
  const sign = useSignTexture('SCHOOL');
  const W = 6;
  const H = 3.4;
  const D = 3;
  const front = D / 2;
  const roofH = 2.2;
  const roofW = 7;
  return (
    <group position={position}>
      {/* walls */}
      <RoundedBox args={[W, H, D]} radius={0.25} smoothness={4} position={[0, H / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={palette.wall} roughness={0.7} />
      </RoundedBox>
      {/* base trim */}
      <RoundedBox args={[W + 0.2, 0.35, D + 0.2]} radius={0.12} smoothness={3} position={[0, 0.17, 0]} receiveShadow castShadow>
        <meshStandardMaterial color={palette.wallTrim} roughness={0.7} />
      </RoundedBox>
      {/* triangle roof (3-sided prism) */}
      <mesh
        position={[0, H + (roofH / 1.5) * 0.5, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[roofW / 1.732, D + 0.7, roofH / 1.5]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[1, 1, 1, 3]} />
        <meshStandardMaterial color={palette.roof} roughness={0.55} flatShading />
      </mesh>
      {/* gable inset */}
      <mesh
        position={[0, H + (roofH / 1.5) * 0.5 - 0.05, front + 0.31]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[(roofW - 1.3) / 1.732, 0.1, (roofH - 0.55) / 1.5]}
      >
        <cylinderGeometry args={[1, 1, 1, 3]} />
        <meshStandardMaterial color={palette.wallTrim} roughness={0.7} flatShading />
      </mesh>
      

      {/* windows */}
      <RoundWindow position={[-1.95, 1.9, front + 0.02]} />
      <RoundWindow position={[1.95, 1.9, front + 0.02]} />

      <group position={[0, 2.8, front + 0.03]} scale={0.85}>
        <Clock position={[0, 0, 0]} />
      </group>

      {/* sign: up on the roof gable so the gate arch never covers it */}
      <group position={[0, H + 0.6, front + 0.45]}>
        <RoundedBox args={[2.7, 0.78, 0.14]} radius={0.06} smoothness={3} castShadow>
          <meshStandardMaterial color={palette.roofDark} roughness={0.6} />
        </RoundedBox>
        {sign && (
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[2.5, 0.625]} />
            <meshStandardMaterial map={sign} roughness={0.6} />
          </mesh>
        )}
      </group>

      {/* doorway (dark interior) + swinging door */}
      <mesh position={[0, 0.95, front + 0.012]}>
        <planeGeometry args={[1.3, 1.9]} />
        <meshStandardMaterial color="#5b4a6b" roughness={1} />
      </mesh>
      <mesh position={[0, 1.9, front + 0.013]}>
        <circleGeometry args={[0.65, 32, 0, Math.PI]} />
        <meshStandardMaterial color="#5b4a6b" roughness={1} />
      </mesh>
      <group position={[-0.65, 0, front + 0.04]} rotation={[0, -doorOpen * 1.7, 0]}>
        <RoundedBox args={[1.3, 2.4, 0.1]} radius={0.05} smoothness={3} position={[0.65, 1.2, 0]} castShadow>
          <meshStandardMaterial color={palette.door} roughness={0.5} />
        </RoundedBox>
        <RoundWindow position={[0.65, 1.75, 0.06]} r={0.22} />
        <Ball position={[1.12, 1.05, 0.1]} scale={0.08} color="#ffd36e" gloss />
      </group>
      <RoundedBox args={[1.9, 0.14, 0.9]} radius={0.05} smoothness={3} position={[0, 0.07, front + 0.45]} receiveShadow castShadow>
        <meshStandardMaterial color={palette.wallTrim} />
      </RoundedBox>

      {/* little flag on the roof */}
      <group position={[2.3, H + 0.7, 0]}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <Flag />
      </group>
    </group>
  );
};

const Flag: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <mesh position={[0.35, 1.6, 0]} rotation={[0, Math.sin(frame * 0.15) * 0.25, 0]} castShadow>
      <boxGeometry args={[0.7, 0.42, 0.03]} />
      <meshStandardMaterial color="#8fd3c7" />
    </mesh>
  );
};

/** Gate + picket fence in front of the school. */
export const SchoolGate: React.FC<{z?: number}> = ({z = -3.5}) => {
  const pickets: number[] = [];
  for (let x = 1.65; x < 9; x += 0.42) pickets.push(x);
  return (
    <group position={[0, 0, z]}>
      {[-1, 1].map((dir) => (
        <group key={dir} position={[dir * 1.25, 0, 0]}>
          <RoundedBox args={[0.42, 1.25, 0.42]} radius={0.08} smoothness={3} position={[0, 0.625, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={palette.wallTrim} roughness={0.6} />
          </RoundedBox>
          <Ball position={[0, 1.38, 0]} scale={0.2} color={palette.roof} />
        </group>
      ))}
      <mesh position={[0, 1.25, 0]} scale={[1, 0.62, 1]} castShadow>
        <torusGeometry args={[1.25, 0.08, 12, 40, Math.PI]} />
        <meshStandardMaterial color={palette.roof} roughness={0.5} />
      </mesh>
      {[-1, 1].map((dir) => (
        <group key={dir}>
          {pickets.map((x) => (
            <mesh key={x} position={[dir * x, 0.5, 0]} castShadow receiveShadow>
              <capsuleGeometry args={[0.09, 0.8, 4, 10]} />
              <meshStandardMaterial color={palette.fence} roughness={0.6} />
            </mesh>
          ))}
          {[0.35, 0.7].map((y) => (
            <mesh key={y} position={[dir * 5.2, y, -0.05]} castShadow>
              <boxGeometry args={[7.2, 0.09, 0.06]} />
              <meshStandardMaterial color={palette.fence} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
