"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export interface ScrollState {
  progress: number;
  activeChapterIdx: number;
  pointerX: number;
  pointerY: number;
}

export const CHAPTER_IDS = [
  "chapter-01",
  "chapter-02",
  "chapter-03",
  "chapter-04",
  "chapter-05",
  "chapter-06",
  "chapter-07",
  "chapter-08",
];

export function useCinematicScroll(reducedMotion: boolean) {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollStateRef = useRef<ScrollState>({
    progress: 0,
    activeChapterIdx: 0,
    pointerX: 0,
    pointerY: 0,
  });
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      scrollStateRef.current.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      scrollStateRef.current.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });

      lenis.on("scroll", ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (containerRef.current) {
        ScrollTrigger.create({
          trigger: containerRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
          onUpdate: (self) => {
            scrollStateRef.current.progress = self.progress;
            setScrollProgress(self.progress);
          },
        });
      }

      CHAPTER_IDS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: "top 52%",
          end: "bottom 48%",
          onEnter: () => {
            scrollStateRef.current.activeChapterIdx = idx;
            setActiveChapterIdx(idx);
          },
          onEnterBack: () => {
            scrollStateRef.current.activeChapterIdx = idx;
            setActiveChapterIdx(idx);
          },
        });

        if (!reducedMotion && idx > 0) {
          const reveals = el.querySelectorAll<HTMLElement>("[data-gsap-reveal]");
          if (reveals.length > 0) {
            gsap.fromTo(
              reveals,
              { y: 24, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.75,
                stagger: 0.08,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: el,
                  start: "top 80%",
                  once: true,
                },
              }
            );
          }
        }
      });
    }, containerRef);

    return () => {
      ctx.revert();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
    };
  }, [reducedMotion]);

  return {
    containerRef,
    scrollStateRef,
    activeChapterIdx,
    scrollProgress,
  };
}
