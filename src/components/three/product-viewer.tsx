"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useState } from "react";
import { ShoeModel } from "./shoe-model";
import { StudioLights } from "./studio";
import { ThreeBoundary } from "./three-boundary";
import { isWebGLAvailable } from "./webgl";
import { cn } from "@/lib/utils";

export type ProductViewerProps = {
  modelUrl: string;
  className?: string;
  autoRotate?: boolean;
  interactive?: boolean;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  minDistance?: number;
  maxDistance?: number;
  dpr?: [number, number];
  onReady?: () => void;
  label?: string;
};

/**
 * Interactive 3D product viewer.
 * Renders nothing when WebGL is unavailable or the model fails to load,
 * letting the static product image (behind the canvas) show through.
 */
export default function ProductViewer({
  modelUrl,
  className,
  autoRotate = false,
  interactive = true,
  cameraPosition = [0.1, 0.5, 2.6],
  cameraTarget = [0, 0.15, 0],
  minDistance = 1.7,
  maxDistance = 4.4,
  dpr = [1, 2],
  onReady,
  label = "Visualisation 3D du produit",
}: ProductViewerProps) {
  const [supported] = useState(() => isWebGLAvailable());
  const [failed, setFailed] = useState(false);
  const [interacting, setInteracting] = useState(false);

  if (!supported || failed) return null;

  return (
    <div className={cn("absolute inset-0", className)} role="img" aria-label={label}>
      <ThreeBoundary onError={() => setFailed(true)}>
        <Canvas
          dpr={dpr}
          shadows={false}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          camera={{ position: cameraPosition, fov: 30, near: 0.1, far: 60 }}
          onCreated={({ gl }) => {
            gl.setClearAlpha(0);
          }}
        >
          <Suspense fallback={null}>
            <StudioLights />
            <ShoeModel url={modelUrl} onReady={onReady} />
          </Suspense>
          {interactive && (
            <OrbitControls
              makeDefault
              enablePan={false}
              enableZoom
              enableDamping
              dampingFactor={0.08}
              rotateSpeed={0.75}
              minDistance={minDistance}
              maxDistance={maxDistance}
              minPolarAngle={0.3}
              maxPolarAngle={1.62}
              target={cameraTarget}
              autoRotate={autoRotate && !interacting}
              autoRotateSpeed={0.85}
              onStart={() => setInteracting(true)}
              onEnd={() => setInteracting(false)}
            />
          )}
        </Canvas>
      </ThreeBoundary>
    </div>
  );
}
