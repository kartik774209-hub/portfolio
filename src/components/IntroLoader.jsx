"use client";

import { useEffect, useRef, useState } from "react";

// ─── Timing constants ─────────────────────────────────────────────────────────
const DEBUG_SLOWMO          = 1;     // set 4 to slow-inspect, 1 for production
const LETTER_STAGGER        = 70  * DEBUG_SLOWMO;
const LETTER_DUR            = 600 * DEBUG_SLOWMO;
const HOLD_UNTIL            = 1000 * DEBUG_SLOWMO;
const REVEAL_DURATION       = 1300 * DEBUG_SLOWMO;
const FAILSAFE_MS           = 5000 * DEBUG_SLOWMO;
const PLAY_ONCE_PER_SESSION = false; // true = skip on later same-session visits

// Site glow colors (from globals.css body background-image)
// Used for corner glows so the intro matches the site's own ambience.
const PURPLE = "rgba(124, 58, 237,";  // top-left
const BLUE   = "rgba(59,  130, 246,"; // bottom-right

// ─── IntroLoader ─────────────────────────────────────────────────────────────
export default function IntroLoader() {
  const [active, setActive] = useState(false);
  const ranRef    = useRef(false);
  const timersRef = useRef([]);
  const animsRef  = useRef([]);

  // On mount: check whether intro should play
  useEffect(() => {
    if (!document.documentElement.classList.contains("intro-pending")) return;
    setActive(true);
  }, []);

  useEffect(() => {
    if (!active) return;
    if (ranRef.current) return;
    ranRef.current = true;

    const html    = document.documentElement;
    const overlay = document.getElementById("intro-overlay");
    const nameEl  = document.getElementById("intro-name");

    if (!overlay || !nameEl) { finish(true); return; }

    // ── Read logo text and styles from the real DOM element ───────────────
    // This ensures the flying name is ALWAYS pixel-identical to the logo,
    // even if the logo text changes later.
    const logoElEarly = document.querySelector("[data-intro-target]");
    if (logoElEarly) {
      const cs = getComputedStyle(logoElEarly);
      // Clone styles onto flying name
      nameEl.style.fontFamily    = cs.fontFamily;
      nameEl.style.fontWeight    = cs.fontWeight;
      nameEl.style.letterSpacing = cs.letterSpacing;
      nameEl.style.lineHeight    = cs.lineHeight;
      nameEl.style.color         = cs.color;
      nameEl.style.textTransform = cs.textTransform || "";

      // Rebuild letter spans from actual logo text
      // Strip trailing "." — we append our own purple dot below
      const logoText = logoElEarly.textContent.trim().replace(/\.$/, "");
      nameEl.innerHTML = "";
      for (const ch of logoText) {
        const span = document.createElement("span");
        span.setAttribute("data-letter", "");
        span.style.display = "inline-block";
        span.style.opacity = "0";
        if (ch === " ") {
          span.style.width = "0.28em";
          span.textContent = "\u00A0";
        } else {
          span.textContent = ch;
        }
        nameEl.appendChild(span);
      }

      // Append the purple dot that matches the navbar logo
      const dotSpan = document.createElement("span");
      dotSpan.setAttribute("data-letter", "");
      dotSpan.style.display = "inline-block";
      dotSpan.style.opacity = "0";
      dotSpan.style.color = "#a855f7";
      dotSpan.textContent = ".";
      nameEl.appendChild(dotSpan);
    }

    // Lock scroll
    document.body.style.overflow = "hidden";

    let finished = false;

    function clearAll() {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      animsRef.current.forEach(a => { try { a.cancel(); } catch {} });
      animsRef.current = [];
    }

    function teardown() {
      const root = document.getElementById("intro-root");
      if (root) root.style.display = "none";
      html.classList.remove("intro-pending");
      html.classList.add("intro-done");
      document.body.style.overflow = "";
      overlay.style.willChange = "auto";
      nameEl.style.willChange  = "auto";
      if (PLAY_ONCE_PER_SESSION) {
        try { sessionStorage.setItem("portfolio-intro-seen", "1"); } catch {}
      }
      // Signal Hero and other components that the intro is finished
      document.dispatchEvent(new CustomEvent("intro:done"));
    }

    function finish(instant = false) {
      if (finished) return;
      finished = true;
      clearAll();
      const root = document.getElementById("intro-root");
      if (!root || instant) { teardown(); return; }
      root.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 200, easing: "ease-out", fill: "forwards" }
      ).onfinish = teardown;
    }

    // User interrupt
    function onInterrupt() { finish(false); }
    document.addEventListener("keydown",     onInterrupt, { once: true });
    document.addEventListener("pointerdown", onInterrupt, { once: true });

    // Failsafe
    timersRef.current.push(setTimeout(() => finish(false), FAILSAFE_MS));

    // ── Phase 1: letter-by-letter entrance ────────────────────────────────
    nameEl.style.visibility = "visible";
    overlay.style.willChange = "opacity";
    nameEl.style.willChange  = "transform, opacity";

    // Corner glow elements fade in gently over 600ms (opacity only, no repaint)
    ["intro-glow-tl", "intro-glow-br", "intro-glow-tr", "intro-glow-bl"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const a = el.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 600 * DEBUG_SLOWMO, easing: "ease-out", fill: "both" }
      );
      animsRef.current.push(a);
    });

    const spans = nameEl.querySelectorAll("[data-letter]");
    spans.forEach((span, i) => {
      const t = setTimeout(() => {
        // opacity + translateY only. No blur on letters — avoids per-letter repaint.
        const anim = span.animate(
          [
            { opacity: 0, transform: "translateY(0.45em)" },
            { opacity: 1, transform: "translateY(0)"      },
          ],
          {
            duration: LETTER_DUR,
            easing: "cubic-bezier(.2,.7,.2,1)",
            fill: "both",
          }
        );
        animsRef.current.push(anim);
      }, i * LETTER_STAGGER);
      timersRef.current.push(t);
    });

    // ── Phase 2: reveal ────────────────────────────────────────────────────
    timersRef.current.push(setTimeout(async () => {

      // Overlay fades out — opacity only, no blur, no scale on large elements.
      // Corner glows are children of overlay so they dissolve as one unit.
      const overlayAnim = overlay.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: REVEAL_DURATION, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }
      );
      animsRef.current.push(overlayAnim);

      // Corner glow children: subtle scale (transform only, composited) for depth.
      // This gives a slight "blooming" feeling as the overlay lifts.
      ["intro-glow-tl", "intro-glow-br"].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.style.willChange = "transform";
        const a = el.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.12)" }],
          { duration: REVEAL_DURATION * 2, easing: "ease-out", fill: "forwards" }
        );
        animsRef.current.push(a);
      });

      // ── FLIP: fly name to logo ─────────────────────────────────────────
      let flightDone = false;

      async function doFlight() {
        try {
          await Promise.race([
            document.fonts.ready,
            new Promise(r => setTimeout(r, 600)),
          ]);
        } catch {}

        // Two rAF: layout is settled, fonts are loaded
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        const logoEl = document.querySelector("[data-intro-target]");
        if (!logoEl) {
          nameEl.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { duration: REVEAL_DURATION, easing: "ease-in", fill: "forwards" }
          );
          return;
        }

        // Temporarily make logo visible for measurement
        logoEl.style.visibility = "visible";
        await new Promise(r => requestAnimationFrame(r));

        const logoRect = logoEl.getBoundingClientRect();
        const nameRect = nameEl.getBoundingClientRect();

        logoEl.style.visibility = ""; // restore CSS control

        if (nameRect.width === 0 || logoRect.width === 0) {
          nameEl.animate([{ opacity: 1 }, { opacity: 0 }],
            { duration: REVEAL_DURATION, easing: "ease-in", fill: "forwards" });
          return;
        }

        // FLIP math — nameEl is position:fixed, centered with translate(-50%,-50%)
        const nameCX = nameRect.left + nameRect.width  / 2;
        const nameCY = nameRect.top  + nameRect.height / 2;
        const logoCX = logoRect.left + logoRect.width  / 2;
        const logoCY = logoRect.top  + logoRect.height / 2;

        const dx = logoCX - nameCX;
        const dy = logoCY - nameCY;
        const s  = logoRect.width / nameRect.width;

        const fly = nameEl.animate(
          [
            { transform: "translate(-50%, -50%) scale(1)"  },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${s})` },
          ],
          {
            duration: REVEAL_DURATION,
            easing: "cubic-bezier(.65,0,.35,1)",
            fill: "forwards",
          }
        );
        animsRef.current.push(fly);

        fly.onfinish = () => {
          flightDone = true;
          finish(true);
        };
      }

      doFlight();

      // Resize during flight → finish immediately
      function onResize() {
        if (!flightDone) finish(true);
        window.removeEventListener("resize", onResize);
      }
      window.addEventListener("resize", onResize);

      // Safety
      timersRef.current.push(setTimeout(() => finish(false), REVEAL_DURATION + 100));

    }, HOLD_UNTIL));

    return () => {
      document.removeEventListener("keydown",     onInterrupt);
      document.removeEventListener("pointerdown", onInterrupt);
      clearAll();
    };
  }, [active]);

  // ── JSX ───────────────────────────────────────────────────────────────────
  // The overlay markup is in the first SSR paint. CSS hides it until
  // `html.intro-pending` is set by the inline script.
  return (
    <div
      id="intro-root"
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: 1000, height: "100dvh", pointerEvents: "none" }}
    >
      {/* Full-screen dark overlay — opacity animated, no blur, no scale */}
      <div
        id="intro-overlay"
        style={{
          position: "absolute",
          inset: 0,
          background: "#07040f",
          zIndex: 1000,
          overflow: "hidden",
        }}
      >
        {/* ── Corner glows — NO filter:blur, NO centered gradient ──────────
            Children of #intro-overlay so they fade as one unit with opacity.
            Only transform + opacity are animated — fully composited.
            Colors match the site's own body background glows. */}

        {/* Top-left purple — matches site top-left purple glow */}
        <div
          id="intro-glow-tl"
          style={{
            position: "absolute",
            top:    "-35vmax",
            left:   "-35vmax",
            width:  "70vmax",
            height: "70vmax",
            background: `radial-gradient(circle at 50% 50%,
              ${PURPLE} 0.55) 0%,
              ${PURPLE} 0.28) 25%,
              ${PURPLE} 0.10) 45%,
              transparent 65%)`,
            willChange: "transform, opacity",
            opacity: 0,
          }}
        />

        {/* Bottom-right blue — matches site top-right / bottom-right blue */}
        <div
          id="intro-glow-br"
          style={{
            position: "absolute",
            bottom: "-35vmax",
            right:  "-35vmax",
            width:  "70vmax",
            height: "70vmax",
            background: `radial-gradient(circle at 50% 50%,
              ${BLUE} 0.45) 0%,
              ${BLUE} 0.22) 25%,
              ${BLUE} 0.08) 45%,
              transparent 65%)`,
            willChange: "transform, opacity",
            opacity: 0,
          }}
        />

        {/* Top-right — fainter purple accent */}
        <div
          id="intro-glow-tr"
          style={{
            position: "absolute",
            top:   "-35vmax",
            right: "-35vmax",
            width:  "60vmax",
            height: "60vmax",
            background: `radial-gradient(circle at 50% 50%,
              ${PURPLE} 0.22) 0%,
              ${PURPLE} 0.10) 30%,
              transparent 60%)`,
            opacity: 0,
          }}
        />

        {/* Bottom-left — fainter blue accent */}
        <div
          id="intro-glow-bl"
          style={{
            position: "absolute",
            bottom: "-35vmax",
            left:   "-35vmax",
            width:  "60vmax",
            height: "60vmax",
            background: `radial-gradient(circle at 50% 50%,
              ${BLUE} 0.18) 0%,
              ${BLUE} 0.08) 30%,
              transparent 60%)`,
            opacity: 0,
          }}
        />
      </div>

      {/* Flying name — position:fixed centered, visibility:hidden until armed.
          Font is overwritten from the real logo at runtime.
          Letters start at opacity:0 (inline, SSR-safe) — no flash. */}
      <div
        id="intro-name"
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "50%",
          top:  "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 1002,
          pointerEvents: "none",
          whiteSpace: "nowrap",
          lineHeight: 1,
          // Base styles — overwritten from computed logo styles at runtime
          fontFamily:    "var(--font-heading), sans-serif",
          fontWeight:    700,
          letterSpacing: "-0.02em",
          color:         "#ffffff",
          // Large centered size — runtime scale keeps it on one line
          fontSize:      "clamp(28px, 11vw, 100px)",
          // Hidden until JS arms the animation (no SSR flash)
          visibility: "hidden",
        }}
      >
        {/* Rendered from LOGO_TEXT at build time (SSR), then replaced at runtime
            with the real logo's textContent. Each letter starts opacity:0. */}
        {"Kartik".split("").map((ch, i) => (
          <span
            key={i}
            data-letter
            style={{ display: "inline-block", opacity: 0 }}
          >
            {ch}
          </span>
        ))}
        {/* Purple dot — matches navbar logo */}
        <span
          data-letter
          style={{ display: "inline-block", opacity: 0, color: "#a855f7" }}
        >
          .
        </span>
      </div>
    </div>
  );
}
