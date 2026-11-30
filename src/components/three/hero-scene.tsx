"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { ShoeModel } from "./shoe-model";
import { StudioLights } from "./studio";
import { ThreeBoundary } from "./three-boundary";
import { prefersReducedMotion } from "./webgl";

export type HeroSceneProps = {
  /** model that rises out of the box */
  featuredUrl: string;
  /** surrounding models, gently floating and spinning */
  otherUrls: string[];
  /** true once every model has loaded: reveals the scene and starts the intro */
  ready: boolean;
  onModelReady: (url: string) => void;
  label?: string;
};

const BOX_OPEN_ANGLE = 2.1;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Framing adapts to the stage ratio so nothing clips on mobile. */
function CameraRig() {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const z = aspect < 0.85 ? 5.7 : aspect < 1.1 ? 4.9 : 4.4;
    camera.position.set(0.18, 1.18, z);
    camera.lookAt(0, 0.7, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

function ModelPayload({
  url,
  onDone,
}: {
  url: string;
  onDone: (url: string) => void;
}) {
  return (
    <Suspense fallback={null}>
      <ThreeBoundary onError={() => onDone(url)}>
        <ShoeModel url={url} onReady={() => onDone(url)} />
      </ThreeBoundary>
    </Suspense>
  );
}

/** Shoe orbiting the stage: slow spin + soft vertical bob. */
function FloatingShoe({
  url,
  position,
  scale,
  spin,
  phase,
  active,
  onDone,
}: {
  url: string;
  position: [number, number, number];
  scale: number;
  spin: number;
  phase: number;
  active: boolean;
  onDone: (url: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const reduced = useRef(prefersReducedMotion()).current;

  useFrame((state) => {
    const group = groupRef.current;
    if (!group || !active) return;
    if (reduced) {
      group.rotation.y = phase;
      return;
    }
    const t = state.clock.elapsedTime;
    group.rotation.y = phase + t * spin;
    group.position.y = position[1] + Math.sin(t * 0.8 + phase) * 0.07;
  });

  return (
    <group ref={groupRef} position={position} scale={scale} visible={active}>
      <ModelPayload url={url} onDone={onDone} />
    </group>
  );
}

/** Cardboard box (black, accent interior) whose flaps open for the featured shoe. */
function UnboxRig({
  url,
  ready,
  onDone,
}: {
  url: string;
  ready: boolean;
  onDone: (url: string) => void;
}) {
  const shoeRef = useRef<THREE.Group>(null);
  const frontFlap = useRef<THREE.Group>(null);
  const backFlap = useRef<THREE.Group>(null);
  const leftFlap = useRef<THREE.Group>(null);
  const rightFlap = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);
  const reduced = useRef(prefersReducedMotion()).current;

  useFrame((state) => {
    if (!ready) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const t = reduced ? 999 : state.clock.elapsedTime - startRef.current;

    // flaps swing open, staggered
    const open = (delay: number) => BOX_OPEN_ANGLE * easeOutCubic(clamp01((t - delay) / 0.7));
    if (frontFlap.current) frontFlap.current.rotation.x = open(0.05);
    if (backFlap.current) backFlap.current.rotation.x = -open(0.28);
    if (leftFlap.current) leftFlap.current.rotation.z = open(0.14);
    if (rightFlap.current) rightFlap.current.rotation.z = -open(0.2);

    const shoe = shoeRef.current;
    if (!shoe) return;
    if (reduced) {
      shoe.position.y = 0.82;
      shoe.rotation.y = 0.6;
      return;
    }

    // rise out of the box with a slight overshoot, then bob
    const rise = easeOutBack(clamp01((t - 0.4) / 1.5));
    shoe.position.y =
      t < 1.9 ? 0.02 + 0.8 * rise : 0.82 + Math.sin((t - 1.9) * 1.4) * 0.045;

    // one full spin on the way up, then a slow turn
    const spin = easeOutCubic(clamp01((t - 0.4) / 1.8));
    shoe.rotation.y =
      t > 2.2 ? Math.PI * 2 + (t - 2.2) * 0.35 : Math.PI * 2 * spin;
  });

  const black = <meshStandardMaterial color="#111111" roughness={0.62} metalness={0} />;

  return (
    <group visible={ready}>
      {/* box body */}
      <mesh position={[0, -0.035, 0]}>
        <boxGeometry args={[1.42, 0.07, 0.86]} />
        {black}
      </mesh>
      {/* accent interior floor */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.3, 0.74]} />
        <meshStandardMaterial color="#bc5a2e" roughness={0.8} metalness={0} />
      </mesh>
      {/* walls */}
      <mesh position={[0, 0.26, 0.405]}>
        <boxGeometry args={[1.42, 0.52, 0.05]} />
        {black}
      </mesh>
      <mesh position={[0, 0.26, -0.405]}>
        <boxGeometry args={[1.42, 0.52, 0.05]} />
        {black}
      </mesh>
      <mesh position={[-0.685, 0.26, 0]}>
        <boxGeometry args={[0.05, 0.52, 0.76]} />
        {black}
      </mesh>
      <mesh position={[0.685, 0.26, 0]}>
        <boxGeometry args={[0.05, 0.52, 0.76]} />
        {black}
      </mesh>
      {/* accent stripe on the front */}
      <mesh position={[0, 0.3, 0.432]}>
        <boxGeometry args={[0.5, 0.07, 0.012]} />
        <meshStandardMaterial color="#bc5a2e" roughness={0.6} metalness={0} />
      </mesh>
      {/* flaps */}
      <group ref={frontFlap} position={[0, 0.52, 0.38]}>
        <mesh position={[0, 0, -0.21]}>
          <boxGeometry args={[1.42, 0.04, 0.42]} />
          {black}
        </mesh>
      </group>
      <group ref={backFlap} position={[0, 0.52, -0.38]}>
        <mesh position={[0, 0, 0.21]}>
          <boxGeometry args={[1.42, 0.04, 0.42]} />
          {black}
        </mesh>
      </group>
      <group ref={leftFlap} position={[-0.66, 0.52, 0]}>
        <mesh position={[0.19, 0, 0]}>
          <boxGeometry args={[0.38, 0.04, 0.76]} />
          {black}
        </mesh>
      </group>
      <group ref={rightFlap} position={[0.66, 0.52, 0]}>
        <mesh position={[-0.19, 0, 0]}>
          <boxGeometry args={[0.38, 0.04, 0.76]} />
          {black}
        </mesh>
      </group>

      {/* featured shoe, rising out of the box */}
      <group ref={shoeRef} position={[0, 0.02, 0]}>
        <ModelPayload url={url} onDone={onDone} />
      </group>
    </group>
  );
}

const FLOAT_LAYOUT: Array<{
  position: [number, number, number];
  scale: number;
  spin: number;
  phase: number;
}> = [
  { position: [-1.18, 1.1, -0.5], scale: 0.52, spin: 0.32, phase: 0.6 },
  { position: [1.0, 0.4, -0.35], scale: 0.48, spin: -0.28, phase: 2.4 },
  { position: [-0.2, 1.62, -1.1], scale: 0.4, spin: 0.24, phase: 4.2 },
];

/**
 * Hero scene: a black box opens and the featured sneaker rises out of it,
 * while up to three other models float and spin around it.
 */
export default function HeroScene({
  featuredUrl,
  otherUrls,
  ready,
  onModelReady,
  label = "Scène 3D de plusieurs sneakers NGOÀ",
}: HeroSceneProps) {
  return (
    <div className="absolute inset-0" role="img" aria-label={label}>
      <Canvas
        dpr={[1, 2]}
        shadows={false}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0.18, 1.18, 4.4], fov: 30, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          gl.setClearAlpha(0);
        }}
      >
        <CameraRig />
        <Suspense fallback={null}>
          <StudioLights />
        </Suspense>

        <UnboxRig key={featuredUrl} url={featuredUrl} ready={ready} onDone={onModelReady} />

        {otherUrls.map((url, index) => {
          const layout = FLOAT_LAYOUT[index % FLOAT_LAYOUT.length];
          return (
            <FloatingShoe
              key={url}
              url={url}
              position={layout.position}
              scale={layout.scale}
              spin={layout.spin}
              phase={layout.phase}
              active={ready}
              onDone={onModelReady}
            />
          );
        })}
      </Canvas>
    </div>
  );
}
