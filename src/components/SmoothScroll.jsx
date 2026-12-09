"use client";

import { useEffect, useRef } from "react";

// Navbar height offset for scrollTo (py-4 = 16px top+bottom + ~32px content ≈ 64px)
const NAV_OFFSET = -68;

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null);
  const rafRef   = useRef(null);

  useEffect(() => {
    // Skip for prefers-reduced-motion — use native scrolling
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let Lenis;
    let instance;

    async function init() {
      const mod = await import("lenis");
      Lenis = mod.default ?? mod.Lenis;

      // Guard StrictMode double-invoke: only create if not already present
      if (lenisRef.current) return;

      instance = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false, // native touch scrolling on mobile
      });

      lenisRef.current = instance;

      // RAF loop
      function raf(time) {
        instance.raf(time);
        rafRef.current = requestAnimationFrame(raf);
      }
      rafRef.current = requestAnimationFrame(raf);

      // Stop during intro, resume when it's done
      if (document.documentElement.classList.contains("intro-pending")) {
        instance.stop();
      }
      function onIntroDone() {
        lenisRef.current?.start();
      }
      document.addEventListener("intro:done", onIntroDone, { once: true });

      // Intercept navbar hash links for smooth-scroll with offset
      function handleNavClick(e) {
        const a = e.target.closest("a[href^='#']");
        if (!a) return;
        const hash = a.getAttribute("href");
        if (!hash || hash === "#") return;
        const target = document.querySelector(hash);
        if (!target) return;
        e.preventDefault();
        // Update URL hash without triggering native jump
        history.pushState(null, "", hash);
        lenisRef.current?.scrollTo(target, { offset: NAV_OFFSET });
      }
      document.addEventListener("click", handleNavClick);

      // Store cleanup refs
      instance._cleanupNavClick    = () => document.removeEventListener("click", handleNavClick);
      instance._cleanupIntroDone   = () => document.removeEventListener("intro:done", onIntroDone);
    }

    init();

    return () => {
      cancelAnimationFrame(rafRef.current);
      if (lenisRef.current) {
        lenisRef.current._cleanupNavClick?.();
        lenisRef.current._cleanupIntroDone?.();
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, []);

  return <>{children}</>;
}
