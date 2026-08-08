"use client";

import { useEffect, useRef } from "react";

const SECTION_SELECTOR = "[data-snap-section]";
// Ignore tiny trackpad jitter so a light touch doesn't trigger a jump.
const WHEEL_THRESHOLD = 12;
// Blocks further wheel-driven jumps until the smooth scroll settles, so one
// trackpad gesture (which fires many wheel events) advances a single section.
const TRANSITION_LOCK_MS = 800;

/**
 * Makes a single wheel gesture jump exactly one section, CSS scroll-snap
 * alone doesn't reliably do this (small/discrete wheel deltas often get
 * rubber-banded back to the current snap point instead of advancing).
 * Keyboard and touch scrolling are left to the native CSS snap behavior
 * (see the `snap-start` sections in page.tsx). Skipped for
 * prefers-reduced-motion.
 */
export function ScrollSnapSections() {
  const locked = useRef(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    function handleWheel(event: WheelEvent) {
      if (locked.current) {
        event.preventDefault();
        return;
      }
      if (Math.abs(event.deltaY) < WHEEL_THRESHOLD) return;

      const sections = Array.from(
        document.querySelectorAll<HTMLElement>(SECTION_SELECTOR),
      );
      if (sections.length === 0) return;

      const viewportCenter = window.scrollY + window.innerHeight / 2;
      let currentIndex = 0;
      let closestDistance = Infinity;
      sections.forEach((section, index) => {
        const sectionCenter = section.offsetTop + section.offsetHeight / 2;
        const distance = Math.abs(sectionCenter - viewportCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          currentIndex = index;
        }
      });

      const nextIndex = currentIndex + (event.deltaY > 0 ? 1 : -1);
      // Out of range: let the browser handle it natively (reveals the
      // footer past the last section, or does nothing above the first).
      if (nextIndex < 0 || nextIndex >= sections.length) return;

      event.preventDefault();
      locked.current = true;
      sections[nextIndex].scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        locked.current = false;
      }, TRANSITION_LOCK_MS);
    }

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, []);

  return null;
}
