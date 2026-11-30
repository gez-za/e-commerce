"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/** Neutral studio lighting built from light formers (no external HDR files). */
export function StudioLights({ shadowOpacity = 0.42 }: { shadowOpacity?: number }) {
  return (
    <>
      <Environment resolution={192} frames={1}>
        <Lightformer
          form="rect"
          intensity={5}
          position={[0, 4, 4]}
          rotation={[-Math.PI / 3, 0, 0]}
          scale={[7, 3, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={3}
          position={[-5, 2, -2]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[5, 5, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={3.5}
          position={[5, 3, -3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[5, 5, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="circle"
          intensity={2}
          position={[0, -5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 8, 1]}
          color="#ffffff"
        />
      </Environment>

      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 6, 4]} intensity={2.1} />
      <directionalLight position={[-4, 3, 2]} intensity={0.55} />
      <directionalLight position={[-1, 3, -6]} intensity={0.8} />

      <ContactShadows
        position={[0, -0.02, 0]}
        opacity={shadowOpacity}
        scale={3.6}
        blur={2.6}
        far={1.1}
        resolution={512}
        color="#111111"
      />
    </>
  );
}
