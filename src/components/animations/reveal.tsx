"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Fade-up reveal, triggered once when the element enters the viewport. */
export function Reveal({
  children,
  className,
  y = 32,
  delay = 0,
  duration = 0.9,
  stagger = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  delay?: number;
  duration?: number;
  stagger?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const targets = stagger > 0 ? Array.from(element.children) : [element];
      if (targets.length === 0) return;
      gsap.fromTo(
        targets,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          stagger,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, element);

    return () => ctx.revert();
  }, [y, delay, duration, stagger]);

  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

/** Editorial heading revealed word by word. */
export function AnimatedHeading({
  text,
  className,
  wordClassName,
  as: Tag = "h2",
  delay = 0,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  as?: ElementType;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const words = element.querySelectorAll<HTMLElement>("[data-word]");
      if (words.length === 0) return;
      gsap.fromTo(
        words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          delay,
          stagger: 0.06,
          ease: "power4.out",
          scrollTrigger: {
            trigger: element,
            start: "top 90%",
            once: true,
          },
        },
      );
    }, element);

    return () => ctx.revert();
  }, [delay]);

  const words = text.split(" ");

  return (
    <Tag ref={ref as never} className={cn("flex flex-wrap gap-x-[0.28em] gap-y-[0.06em]", className)}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.08em]">
          <span data-word className={cn("inline-block will-change-transform", wordClassName)}>
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}
