"use client";

import { useEffect } from "react";

/**
 * Replicates the original site's scripts.min.js reveal engine:
 *
 * recheck() on load/resize/scroll:
 *  - .fade-animation in viewport → each descendant .word > .char gets .show
 *    with a 50ms stagger (global char index across the heading)
 *  - .fade-in in viewport → gets .show-block
 *
 * Viewport test (jQuery isInViewport): element top < scrollTop - 50 + windowHeight
 *
 * Also: anchor links (a[href^="#"]) animate scroll over 2000ms to target - 80px.
 */
export function RevealManager() {
  useEffect(() => {
    const OFFSET = -50;

    const inViewport = (el: Element) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      return top < window.scrollY + OFFSET + window.innerHeight;
    };

    const revealed = new WeakSet<Element>();

    const recheck = () => {
      document.querySelectorAll(".fade-animation").forEach((el) => {
        if (revealed.has(el) || !inViewport(el)) return;
        revealed.add(el);
        el.querySelectorAll(".word > .char").forEach((ch, i) => {
          window.setTimeout(() => ch.classList.add("show"), 50 * i);
        });
      });
      document.querySelectorAll(".fade-in").forEach((el) => {
        if (!inViewport(el)) return;
        el.classList.add("show-block");
      });
    };

    // match the site's `$(".fade-animation").addClass("show")` on ready
    // (parent-level show class; char-level .show still drives visibility)
    document
      .querySelectorAll(".fade-animation")
      .forEach((el) => el.classList.add("show"));

    recheck();
    window.addEventListener("scroll", recheck, { passive: true });
    window.addEventListener("resize", recheck);
    window.addEventListener("load", recheck);

    const easeInOut = (t: number) =>
      t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as Element).closest?.('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      const start = window.scrollY;
      const end =
        target.getBoundingClientRect().top + window.scrollY - 80;
      const duration = 2000;
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min((now - t0) / duration, 1);
        window.scrollTo(0, start + (end - start) * easeInOut(p));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    document.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("scroll", recheck);
      window.removeEventListener("resize", recheck);
      window.removeEventListener("load", recheck);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
