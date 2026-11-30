"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import * as THREE from "three";
import { ShoeModel } from "@/components/three/shoe-model";
import { StudioLights } from "@/components/three/studio";
import { ThreeBoundary } from "@/components/three/three-boundary";
import { isWebGLAvailable, prefersReducedMotion } from "@/components/three/webgl";
import { cn, resolveImageUrl } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const BEATS = [
  {
    index: "01",
    title: "Matières",
    text: "Cuir pleine fleur et textiles techniques, sélectionnés pour traverser les saisons sans faiblir.",
  },
  {
    index: "02",
    title: "Confort",
    text: "Semelle à mémoire de forme, amorti du premier au dernier kilomètre, sur bitume comme en salle.",
  },
  {
    index: "03",
    title: "Série limitée",
    text: "Chaque coloris est produit en série courte, numérotée, et ne revient pas.",
  },
];

function ScrollRig({ modelUrl, progressRef }: { modelUrl: string; progressRef: { current: number } }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ camera }) => {
    const p = progressRef.current;
    if (groupRef.current) {
      groupRef.current.rotation.y = 0.5 + p * Math.PI * 2.1;
    }
    const aspect = (camera as THREE.PerspectiveCamera).aspect ?? 1;
    const portrait = aspect < 0.95;
    const dist = (3.1 - p * 0.6) * (portrait ? 1.35 : 1);
    camera.position.set(0.12, 0.42 + p * 0.12, dist);
    camera.lookAt(0, 0.15, 0);
  });

  return (
    <group ref={groupRef}>
      <ShoeModel url={modelUrl} />
    </group>
  );
}

type Props = {
  modelUrl: string | null;
  imageUrl?: string | null;
  imageAlt?: string;
};

export function Story3D({ modelUrl, imageUrl, imageAlt }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const [near, setNear] = useState(false);
  // WebGL detection deferred to an effect: isWebGLAvailable() differs between
  // server (false) and browser (true), which would break hydration if used as
  // initial state.
  const [webgl, setWebgl] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setWebgl(isWebGLAvailable()));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Mount the canvas only when the section approaches the viewport.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [near]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const beats = beatRefs.current.filter(Boolean) as HTMLDivElement[];

    if (prefersReducedMotion()) {
      beats.forEach((el) => gsap.set(el, { opacity: 1, y: 0, position: "static" }));
      if (barRef.current) gsap.set(barRef.current, { scaleX: 1 });
      const frame = window.requestAnimationFrame(() => setReducedMotion(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const apply = (p: number) => {
      progressRef.current = p;

      if (barRef.current) gsap.set(barRef.current, { scaleX: Math.max(0.001, p) });
      if (counterRef.current) {
        const active = Math.min(BEATS.length - 1, Math.floor(p * BEATS.length));
        const label = BEATS[active]?.index ?? "01";
        if (counterRef.current.textContent !== label) counterRef.current.textContent = label;
      }

      beats.forEach((el, i) => {
        const center = (i + 0.5) / BEATS.length;
        const delta = p - center;
        const opacity = Math.max(0, Math.min(1, 1 - Math.abs(delta) / 0.17));
        gsap.set(el, {
          opacity,
          y: delta * -70,
          pointerEvents: opacity > 0.5 ? "auto" : "none",
        });
      });
    };

    beats.forEach((el, i) => gsap.set(el, { opacity: i === 0 ? 1 : 0, y: 0 }));

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(trigger.progress);

    return () => {
      trigger.kill();
      beats.forEach((el) => gsap.set(el, { clearProps: "all" }));
    };
  }, [near]);

  const fallbackSrc = resolveImageUrl(imageUrl ?? null, "product-images");

  return (
    <section
      ref={sectionRef}
      className={cn("relative bg-black text-white", reducedMotion ? "py-24" : "h-[300vh]")}
      aria-label="Découverte du produit en 3D"
    >
      <div
        className={cn(
          "overflow-hidden",
          reducedMotion ? "relative h-auto" : "sticky top-0 h-screen",
        )}
      >
        <div
          className={cn(
            "mx-auto flex h-full max-w-[1600px] flex-col px-5 md:px-10",
            reducedMotion ? "gap-10 py-6" : "pt-24 pb-16",
          )}
        >
          <div className="relative z-10 max-w-xl">
            <p className="eyebrow text-accent">Le laboratoire</p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[1]">
              Voyez chaque détail.
            </h2>
          </div>

          <div
            className={cn(
              "relative z-10 grid gap-8 md:grid-cols-[minmax(0,440px)_1fr] md:items-end",
              reducedMotion ? "" : "mt-auto",
            )}
          >
            <div
              className={cn(
                "grid gap-10",
                reducedMotion ? "" : "relative min-h-[230px] md:min-h-[270px]",
              )}
            >
              {BEATS.map((beat, i) => (
                <div
                  key={beat.index}
                  ref={(el) => {
                    beatRefs.current[i] = el;
                  }}
                  className={reducedMotion ? "" : "absolute inset-x-0 bottom-0"}
                >
                  <p className="text-[11px] font-semibold tracking-[0.3em] text-accent">
                    {beat.index}
                  </p>
                  <h3 className="mt-2 font-display text-[28px] leading-none md:text-[34px]">
                    {beat.title}
                  </h3>
                  <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-grey-dark-bg">
                    {beat.text}
                  </p>
                </div>
              ))}
            </div>

            {!reducedMotion && (
              <div className="hidden md:block">
                <div className="ml-auto w-full max-w-xs">
                  <div className="h-px w-full bg-line-dark">
                    <span
                      ref={barRef}
                      className="block h-px w-full origin-left scale-x-0 bg-accent"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-[56%] lg:inset-y-0 lg:right-0 lg:left-auto lg:h-full lg:w-[58%]">
          {modelUrl && webgl && !failed && near && (
            <ThreeBoundary onError={() => setFailed(true)}>
              <Canvas
                dpr={[1, 1.75]}
                gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
                camera={{ position: [0.12, 0.42, 3.1], fov: 30, near: 0.1, far: 60 }}
                onCreated={({ gl }) => gl.setClearAlpha(0)}
              >
                <Suspense fallback={null}>
                  <StudioLights shadowOpacity={0.35} />
                  <ScrollRig modelUrl={modelUrl} progressRef={progressRef} />
                </Suspense>
              </Canvas>
            </ThreeBoundary>
          )}
          {(!modelUrl || !webgl || failed) && fallbackSrc && (
            <div className="absolute inset-0 opacity-40 mix-blend-luminosity">
              <Image
                src={fallbackSrc}
                alt={imageAlt ?? "Détail du produit"}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
