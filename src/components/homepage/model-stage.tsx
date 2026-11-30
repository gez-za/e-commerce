"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const ProductViewer = dynamic(() => import("@/components/three/product-viewer"), {
  ssr: false,
  loading: () => null,
});

type Props = {
  modelUrl?: string | null;
  imageUrl?: string | null;
  imageAlt?: string;
  /** product photo displayed behind the canvas until the model is ready */
  priority?: boolean;
  autoRotate?: boolean;
  interactive?: boolean;
  cameraPosition?: [number, number, number];
  className?: string;
  label?: string;
};

/**
 * Renders a static product photo with an interactive 3D model layered on top.
 * The photo fades out once the model is ready; if WebGL or the model is
 * unavailable the photo simply stays visible.
 */
export function ModelStage({
  modelUrl,
  imageUrl,
  imageAlt = "",
  priority = false,
  autoRotate = false,
  interactive = true,
  cameraPosition,
  className,
  label,
}: Props) {
  const [modelReady, setModelReady] = useState(false);
  const hasVisual = Boolean(modelUrl || imageUrl);

  return (
    <div className={cn("relative overflow-hidden bg-white", className)}>
      {!hasVisual && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
          <span className="font-display text-[64px] leading-none text-black md:text-[96px]">N</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.4em] text-grey">
            Collection 01
          </span>
        </div>
      )}
      {imageUrl && (
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className={cn(
            "object-cover transition-opacity duration-700",
            modelReady ? "opacity-0" : "opacity-100",
          )}
        />
      )}
      {modelUrl && (
        <ProductViewer
          modelUrl={modelUrl}
          autoRotate={autoRotate}
          interactive={interactive}
          cameraPosition={cameraPosition}
          onReady={() => setModelReady(true)}
          label={label}
        />
      )}
      {modelUrl && !modelReady && (
        <p className="pointer-events-none absolute bottom-4 left-4 z-10 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
          Chargement du modèle 3D
        </p>
      )}
    </div>
  );
}
