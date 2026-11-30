"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { isWebGLAvailable } from "@/components/three/webgl";
import { cn } from "@/lib/utils";

const HeroScene = dynamic(() => import("@/components/three/hero-scene"), {
  ssr: false,
  loading: () => null,
});

export type HeroSlide = {
  url: string;
  name: string;
  image: string | null;
};

type Props = {
  slides: HeroSlide[];
  imageAlt?: string;
  priority?: boolean;
  className?: string;
  label?: string;
};

/**
 * Hero stage showing several animated 3D models at once: the featured
 * sneaker rises out of a box while the others float around it.
 * Falls back to the static product photo when WebGL is unavailable.
 */
export function HeroStage({
  slides,
  imageAlt = "",
  priority = false,
  className,
  label = "Plusieurs modèles 3D de sneakers en vedette",
}: Props) {
  const [supported, setSupported] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const doneRef = useRef<Set<string>>(new Set());

  // defer the WebGL check so server and first client render match
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSupported(isWebGLAvailable()));
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleModelReady = useCallback(
    (url: string) => {
      doneRef.current.add(url);
      if (doneRef.current.size >= slides.length) setReady(true);
    },
    [slides.length],
  );

  const featured = slides[Math.min(active, slides.length - 1)];
  const otherUrls = slides.filter((_, index) => index !== active).map((slide) => slide.url);
  const showScene = supported && Boolean(featured);

  return (
    <div className={cn("relative overflow-hidden bg-white", className)}>
      {!featured && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center">
          <span className="font-display text-[64px] leading-none text-black md:text-[96px]">N</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.4em] text-grey">
            Collection 01
          </span>
        </div>
      )}

      {featured?.image && (
        <Image
          src={featured.image}
          alt={imageAlt || featured.name}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className={cn(
            "object-cover transition-opacity duration-700",
            ready ? "opacity-0" : "opacity-100",
          )}
        />
      )}

      {showScene && (
        <HeroScene
          featuredUrl={featured.url}
          otherUrls={otherUrls}
          ready={ready}
          onModelReady={handleModelReady}
          label={label}
        />
      )}

      {showScene && !ready && (
        <p className="pointer-events-none absolute bottom-4 left-4 z-10 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-black">
          Chargement des modèles 3D
        </p>
      )}

      {featured && slides.length > 1 && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex items-end justify-between gap-3">
          <p className="pointer-events-none max-w-[58%] truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-black/70">
            {String(active + 1).padStart(2, "0")} — {featured.name}
          </p>
          <div className="pointer-events-auto flex gap-1.5">
            {slides.map((slide, index) => (
              <button
                key={slide.url}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Modèle ${index + 1} : ${slide.name}`}
                aria-pressed={index === active}
                className={cn(
                  "h-7 min-w-7 border px-1.5 text-[10px] font-semibold tracking-[0.1em] transition-colors",
                  index === active
                    ? "border-accent bg-accent text-white"
                    : "border-line bg-white text-black hover:border-accent hover:text-accent",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
