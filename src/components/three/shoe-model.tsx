"use client";

import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";

/**
 * Loads a GLB model, centers it at the origin and scales it to a unit box
 * (max dimension = 1) so camera framing is identical for every product.
 */
export function ShoeModel({
  url,
  onReady,
  children,
}: {
  url: string;
  onReady?: () => void;
  children?: ReactNode;
}) {
  const { scene } = useGLTF(url);

  const holder = useMemo(() => {
    const model = scene.clone(true);

    const box = new THREE.Box3().setFromObject(model);
    if (!box.isEmpty()) {
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 1 / maxDim;

      // unit scale, horizontally centered, resting on y = 0
      const group = new THREE.Group();
      group.scale.setScalar(scale);
      group.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      group.add(model);
      return group;
    }

    const group = new THREE.Group();
    group.add(model);
    return group;
  }, [scene]);

  useEffect(() => {
    onReady?.();
  }, [holder, onReady]);

  return <group>{children}<primitive object={holder} /></group>;
}

/** Warm the browser cache for the hero model (call after first paint). */
export function preloadModel(url: string) {
  try {
    useGLTF.preload(url);
  } catch {
    // ignore
  }
}
