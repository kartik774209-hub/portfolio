"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { CircleCheck, ChevronUp, ChevronDown } from "lucide-react";
import { EDU_LEVELS } from "@/data/education";

// ─── constants ────────────────────────────────────────────────────────────────
const TOTAL       = EDU_LEVELS.length;
const DEFAULT_IDX = 2; // BCA

// Carousel 3D values
const DAMPING      = 0.12;   // per-frame lerp factor
const STOP_DELTA   = 0.0008; // stop RAF when diff < this
const STEP_X_RATIO = 0.62;   // neighbor offset as fraction of card width
const DEPTH_PX     = 160;    // how far neighbors are pushed back (translateZ)
const MAX_ROTATE   = 50;     // max rotateY on side cards (degrees)
const ROTATE_PER_D = 42;     // degrees of rotation per d unit

// ─── EduCard ─────────────────────────────────────────────────────────────────
// Pure layout — transforms written directly by the RAF loop via ref.
function EduCard({ level, levelIdx, cardRef, onSelect }) {
  const rgb = level.accentRgb;

  return (
    <div
      ref={cardRef}
      role="group"
      aria-label={`${level.label}, level ${levelIdx + 1} of ${TOTAL}`}
      data-edu-card={levelIdx}
      onClick={() => onSelect(levelIdx)}
      style={{
        // Positioned at center of stage; RAF writes the final transform each frame
        position: "absolute",
        left: "50%",
        top: "50%",
        // Real CSS size — never shrunk with scale below 0.8
        width: "clamp(300px, 26vw, 440px)",
        // transform-origin must stay at center so rotateY pivots correctly
        transformOrigin: "50% 50%",
        // Initial: hidden, centered; RAF will overwrite on first tick
        transform: "translate(-50%, -50%)",
        opacity: 0,
        visibility: "hidden",
        // GPU layer hints
        willChange: "transform, opacity",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        // Card design
        borderRadius: "16px",
        background: "#1b1230",
        border: `1px solid ${level.accent}`,
        padding: "18px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        userSelect: "none",
        cursor: "pointer",
        // Max height — content scrolls if needed
        maxHeight: "min(72vh, 580px)",
        overflowY: "auto",
        overflowX: "hidden",
        scrollbarWidth: "thin",
        scrollbarColor: `${level.accent}44 transparent`,
        // Explicit z-index managed by RAF via style.zIndex
      }}
    >
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px", flexShrink: 0 }}>
        <span style={{
          fontFamily: "var(--font-heading), sans-serif",
          fontSize: "26px", fontWeight: 700, color: "#fff", lineHeight: 1,
        }}>
          {level.label}
        </span>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
          <span style={{
            fontSize: "10px", fontWeight: 600, padding: "2px 7px", borderRadius: "9999px",
            border: `1px solid rgba(${rgb},0.5)`, color: level.accent,
            background: `rgba(${rgb},0.1)`,
          }}>
            {level.tag}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
            <CircleCheck size={10}
              style={{ color: level.statusOk ? "#22c55e" : "#f59e0b", flexShrink: 0 }}
              strokeWidth={2.5}
            />
            <span style={{ fontSize: "9px", color: "rgba(156,163,175,0.8)" }}>{level.status}</span>
          </div>
        </div>
      </div>

      {/* Degree title */}
      <p style={{
        fontFamily: "var(--font-heading), sans-serif",
        fontSize: "15px", fontWeight: 600, color: "#fff",
        lineHeight: 1.3, margin: 0, flexShrink: 0,
        display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
      }}>
        {level.title}
      </p>

      {/* Institute row */}
      <div style={{
        display: "flex", alignItems: "center", gap: "8px",
        padding: "8px 10px", borderRadius: "8px",
        background: `rgba(${rgb},0.07)`, border: `1px solid rgba(${rgb},0.18)`,
        flexShrink: 0,
      }}>
        <div style={{
          width: "30px", height: "30px", borderRadius: "7px", flexShrink: 0,
          background: `rgba(${rgb},0.15)`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <level.Icon size={15} style={{ color: level.accent }} strokeWidth={1.75} />
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{
            fontSize: "12px", color: "#fff", fontWeight: 500, margin: 0, lineHeight: 1.3,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            {level.institute}
          </p>
          {(level.period || level.board || level.university) && (
            <p style={{ fontSize: "10px", color: "rgba(156,163,175,0.7)", margin: "1px 0 0", lineHeight: 1.3 }}>
              {[level.period, level.board ?? level.university].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      <p style={{
        fontSize: "13px", color: "rgba(156,163,175,0.85)", lineHeight: 1.6, margin: 0, flexShrink: 0,
        display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden",
      }}>
        {level.desc}
      </p>

      {/* Highlights */}
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "5px", flexShrink: 0 }}>
        {level.highlights.map(h => (
          <li key={h} style={{ display: "flex", alignItems: "flex-start", gap: "6px" }}>
            <CircleCheck size={11} style={{ color: level.accent, flexShrink: 0, marginTop: "2px" }} strokeWidth={2} />
            <span style={{ fontSize: "12px", color: "rgba(209,213,219,0.9)" }}>{h}</span>
          </li>
        ))}
      </ul>

      {/* Subject chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", flexShrink: 0 }}>
        {level.subjects.map(s => (
          <span key={s} style={{
            fontSize: "10px", padding: "2px 7px", borderRadius: "9999px",
            background: `rgba(${rgb},0.1)`, color: `rgba(${rgb},0.9)`,
            border: `1px solid rgba(${rgb},0.2)`,
          }}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── LevelRail ────────────────────────────────────────────────────────────────
function LevelRail({ selectedIdx, onSelect }) {
  const ordered = [...EDU_LEVELS].reverse(); // Now → BCA → 12th → 10th top to bottom
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0, position: "relative" }}>
      {/* Connecting line — stays inside the rail, never touches the heading */}
      <div style={{
        position: "absolute", left: "13px", top: "14px",
        width: "1.5px", bottom: "14px",
        background: "rgba(75,85,99,0.35)",
        pointerEvents: "none",
      }} />
      {ordered.map((lvl, ri) => {
        const idx = TOTAL - 1 - ri;
        const isActive = idx === selectedIdx;
        const rgb = lvl.accentRgb;
        return (
          <button
            key={lvl.key}
            aria-pressed={isActive}
            aria-label={`Go to ${lvl.label}`}
            onClick={() => onSelect(idx)}
            style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "8px 10px 8px 0", cursor: "pointer",
              background: "transparent", border: "none", outline: "none",
              textAlign: "left", position: "relative", zIndex: 1,
            }}
            onFocus={e => { e.currentTarget.style.outline = `2px solid ${lvl.accent}`; }}
            onBlur={e => { e.currentTarget.style.outline = "none"; }}
          >
            <div style={{
              width: "26px", height: "26px", borderRadius: "50%", flexShrink: 0,
              border: `2px solid ${isActive ? lvl.accent : "rgba(75,85,99,0.5)"}`,
              background: isActive ? `rgba(${rgb},0.2)` : "rgba(20,20,30,0.7)",
              boxShadow: isActive ? `0 0 10px ${lvl.accent}` : "none",
              transition: "border-color 300ms ease, box-shadow 300ms ease, background 300ms ease",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ fontSize: "8px", fontWeight: 700, color: isActive ? lvl.accent : "rgba(107,114,128,0.7)" }}>
                {lvl.label.slice(0, 2)}
              </span>
            </div>
            <div>
              <p style={{
                fontSize: "13px", fontWeight: isActive ? 600 : 400,
                color: isActive ? lvl.accent : "rgba(209,213,219,0.75)",
                margin: 0, lineHeight: 1.2, transition: "color 300ms ease",
              }}>
                {lvl.label}
              </p>
              <p style={{ fontSize: "10px", color: "rgba(107,114,128,0.7)", margin: 0, lineHeight: 1.2 }}>
                {lvl.tag}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ─── EduCarousel ─────────────────────────────────────────────────────────────
function EduCarousel({ selectedIdx, onSelect, prefersReducedMotion }) {
  const stageRef   = useRef(null);
  const listRef    = useRef(null);
  // One ref per card — initialized as proper React ref objects
  const cardRefs   = useRef(EDU_LEVELS.map(() => ({ current: null })));

  // All animation state lives in refs — no setState per frame
  const progress   = useRef(DEFAULT_IDX);
  const targetRef  = useRef(DEFAULT_IDX);
  const rafId      = useRef(null);
  const cardWidthR = useRef(440);   // measured card width
  const inViewR    = useRef(false);

  // ── Sync target when parent changes selectedIdx ───────────────────────────
  useEffect(() => {
    targetRef.current = selectedIdx;
    kickLoop();
  }, [selectedIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Measure card width on mount and resize ────────────────────────────────
  useEffect(() => {
    function measureCard() {
      // Find first card element and measure its actual width
      const first = cardRefs.current[0]?.current;
      if (first && first.offsetWidth > 0) {
        cardWidthR.current = first.offsetWidth;
      }
    }

    // Try immediately, then again after a frame (layout may not be ready on SSR)
    measureCard();
    let raf = requestAnimationFrame(measureCard);

    const ro = new ResizeObserver(measureCard);
    cardRefs.current.forEach(r => { if (r.current) ro.observe(r.current); });
    if (stageRef.current) ro.observe(stageRef.current);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  // ── IntersectionObserver — only run loop when in view ─────────────────────
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        inViewR.current = entry.isIntersecting;
        if (entry.isIntersecting) kickLoop();
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Per-frame: write transforms directly to DOM ───────────────────────────
  function applyFrame(p) {
    const cw     = cardWidthR.current || 440;
    const stepX  = cw * STEP_X_RATIO;

    EDU_LEVELS.forEach((lvl, i) => {
      const el = cardRefs.current[i]?.current;
      if (!el) return;

      const d    = i - p;
      const absD = Math.abs(d);

      if (absD > 2.5) {
        el.style.visibility   = "hidden";
        el.style.pointerEvents = "none";
        return;
      }

      el.style.visibility = "visible";

      // Guard: if cw is still 0, skip writing (avoids NaN in styles)
      if (cw === 0) return;

      const tx  = d * stepX;
      const tz  = -absD * DEPTH_PX;
      const ry  = Math.max(-MAX_ROTATE, Math.min(MAX_ROTATE, -d * ROTATE_PER_D));
      const sc  = Math.max(0.80, 1 - Math.min(absD, 2) * 0.09);
      const op  = Math.max(0, 1 - absD * 0.42);
      const zi  = 100 - Math.round(absD * 10);
      const isActive = absD < 0.5;
      const rgb = lvl.accentRgb;

      // Single transform string: centering + lateral offset + depth + rotation + scale
      el.style.transform    = `translate(-50%, -50%) translate3d(${tx}px, 0px, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
      el.style.opacity      = String(op);
      el.style.zIndex       = String(zi);
      el.style.boxShadow    = isActive
        ? `0 0 36px rgba(${rgb},0.42), 0 0 72px rgba(${rgb},0.16)`
        : "none";
      el.style.border       = `1px solid ${isActive ? lvl.accent : `rgba(${rgb},0.30)`}`;
      el.style.pointerEvents = absD < 2 ? "auto" : "none";
      el.style.cursor        = isActive ? "default" : "pointer";
      el.setAttribute("aria-current", isActive ? "true" : "false");
      el.setAttribute("aria-hidden",  absD > 2.5 ? "true" : "false");
    });
  }

  function loop() {
    const diff = targetRef.current - progress.current;
    if (Math.abs(diff) < STOP_DELTA) {
      progress.current = targetRef.current;
      applyFrame(progress.current);
      rafId.current = null;
      return;
    }
    progress.current += diff * DAMPING;
    applyFrame(progress.current);
    rafId.current = requestAnimationFrame(loop);
  }

  function kickLoop() {
    if (prefersReducedMotion) {
      progress.current = targetRef.current;
      applyFrame(progress.current);
      return;
    }
    if (!inViewR.current) return;
    if (rafId.current) return; // already running
    rafId.current = requestAnimationFrame(loop);
  }

  // Initial frame on mount
  useEffect(() => {
    // Apply immediately so there is no flash of hidden cards
    requestAnimationFrame(() => {
      inViewR.current = true; // assume visible on first render
      applyFrame(progress.current);
    });
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Swipe / drag ──────────────────────────────────────────────────────────
  const startX    = useRef(0);
  const startY    = useRef(0);
  const isDown    = useRef(false);
  const axisRef   = useRef(null); // "h" | "v" | null

  const onPointerDown = useCallback((e) => {
    if (e.target.closest("button, a")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDown.current = true;
    axisRef.current = null;
    startX.current = e.clientX;
    startY.current = e.clientY;
  }, []);

  const onPointerMove = useCallback((e) => {
    if (!isDown.current || axisRef.current) return;
    const dx = Math.abs(e.clientX - startX.current);
    const dy = Math.abs(e.clientY - startY.current);
    if (dx > 8 || dy > 8) {
      axisRef.current = dx >= dy ? "h" : "v";
    }
  }, []);

  const onPointerUp = useCallback((e) => {
    if (!isDown.current) return;
    isDown.current = false;
    // Only change slide on horizontal swipe
    if (axisRef.current !== "h") { axisRef.current = null; return; }
    axisRef.current = null;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 50) {
      onSelect(dx < 0
        ? Math.min(selectedIdx + 1, TOTAL - 1)
        : Math.max(selectedIdx - 1, 0)
      );
    }
  }, [selectedIdx, onSelect]);

  const onPointerCancel = useCallback(() => {
    isDown.current = false;
    axisRef.current = null;
  }, []);

  return (
    <div
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Academic journey"
      tabIndex={0}
      style={{
        width: "100%",
        // Fixed stage height — cards are vertically centered by translate(-50%, -50%)
        height: "clamp(480px, 68vh, 620px)",
        position: "relative",
        // Perspective on stage ONLY — no nested perspective
        perspective: "1400px",
        perspectiveOrigin: "50% 50%",
        // Clip only X overflow (cards to the sides), let glow breathe vertically
        overflowX: "clip",
        overflowY: "visible",
        outline: "none",
        touchAction: "pan-y",
        userSelect: "none",
        cursor: "grab",
        overflowAnchor: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      {/* Vertical center line — ONLY inside the stage, behind all cards */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          bottom: 0,
          width: "2px",
          marginLeft: "-1px",
          background: "linear-gradient(to bottom, transparent 0%, #4b3a7a 15%, #4b3a7a 85%, transparent 100%)",
          boxShadow: "0 0 10px rgba(168,85,247,0.4)",
          pointerEvents: "none",
          zIndex: 0,
          overflowAnchor: "none",
        }}
      />

      {/* Card list — preserve-3d so rotateY works correctly */}
      <div
        ref={listRef}
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
        }}
      >
        {EDU_LEVELS.map((lvl, i) => (
          <EduCard
            key={lvl.key}
            level={lvl}
            levelIdx={i}
            cardRef={cardRefs.current[i]}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Main Education Section ───────────────────────────────────────────────────
export default function Education() {
  const [selectedIdx,          setSelectedIdx]          = useState(DEFAULT_IDX);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [inView,               setInView]               = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
  }, []);

  // IntersectionObserver for entry animation
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Entry climb: 0 → DEFAULT_IDX, one step per 650ms
  useEffect(() => {
    if (!inView || prefersReducedMotion) return;
    setSelectedIdx(0);
    let cur = 0;
    const target = DEFAULT_IDX;
    if (cur >= target) return;
    const iv = setInterval(() => {
      cur++;
      setSelectedIdx(cur);
      if (cur >= target) clearInterval(iv);
    }, 650);
    return () => clearInterval(iv);
  }, [inView, prefersReducedMotion]);

  // Keyboard
  const handleKeyDown = useCallback((e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      setSelectedIdx(p => Math.min(p + 1, TOTAL - 1));
    }
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedIdx(p => Math.max(p - 1, 0));
    }
  }, []);

  const activeLevel = EDU_LEVELS[selectedIdx];

  return (
    <section
      id="education"
      ref={sectionRef}
      className="pt-16 pb-16 relative"
      onKeyDown={handleKeyDown}
      style={{ overflowAnchor: "none" }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-950/8 to-transparent pointer-events-none" />

      {/* Visually hidden live region for screen readers */}
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}
      >
        {activeLevel.title}
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">

        {/* Header — completely separate from the carousel; no z-index overlap */}
        <div className="text-center mb-8">
          <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-2">Education</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">My Academic Journey</h2>
          <p className="text-gray-400 mt-2 max-w-xl mx-auto text-sm md:text-base">
            Academic background combined with 10 months of dedicated self-learning in web development
          </p>
        </div>

        {/* 3-column grid: rail | carousel | nav */}
        <div className="grid grid-cols-1 lg:grid-cols-[160px_1fr_160px] gap-6 items-center">

          {/* Left rail */}
          <div className="hidden lg:block">
            <LevelRail selectedIdx={selectedIdx} onSelect={setSelectedIdx} />
          </div>

          {/* Carousel — takes the full center column */}
          <EduCarousel
            selectedIdx={selectedIdx}
            onSelect={setSelectedIdx}
            prefersReducedMotion={prefersReducedMotion}
          />

          {/* Right nav */}
          <div className="hidden lg:flex flex-col items-center gap-4">
            <button
              aria-label="Climb to the next level"
              disabled={selectedIdx >= TOTAL - 1}
              onClick={() => setSelectedIdx(p => Math.min(p + 1, TOTAL - 1))}
              className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                background: "rgba(27,18,48,0.85)",
                border: `1px solid rgba(${activeLevel.accentRgb},0.4)`,
                color: activeLevel.accent,
              }}
            >
              <ChevronUp size={20} />
            </button>

            <div className="text-center">
              <p style={{
                fontFamily: "var(--font-heading), sans-serif",
                fontSize: "13px", color: activeLevel.accent, fontWeight: 600, margin: 0,
              }}>
                {activeLevel.label}
              </p>
              <p style={{ fontSize: "11px", color: "rgba(156,163,175,0.6)", margin: "2px 0 0" }}>
                Level {selectedIdx + 1} of {TOTAL}
              </p>
            </div>

            <button
              aria-label="Go to the previous level"
              disabled={selectedIdx <= 0}
              onClick={() => setSelectedIdx(p => Math.max(p - 1, 0))}
              className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                background: "rgba(27,18,48,0.85)",
                border: `1px solid rgba(${activeLevel.accentRgb},0.4)`,
                color: activeLevel.accent,
              }}
            >
              <ChevronDown size={20} />
            </button>
          </div>
        </div>

        {/* Mobile bottom controls */}
        <div className="flex lg:hidden justify-center items-center gap-4 mt-4">
          <button
            aria-label="Go to the previous level"
            disabled={selectedIdx <= 0}
            onClick={() => setSelectedIdx(p => Math.max(p - 1, 0))}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: "rgba(27,18,48,0.85)", border: `1px solid rgba(${activeLevel.accentRgb},0.4)`, color: activeLevel.accent }}
          >
            <ChevronDown size={18} />
          </button>

          {EDU_LEVELS.map((lvl, i) => {
            const isActive = i === selectedIdx;
            return (
              <button key={lvl.key} onClick={() => setSelectedIdx(i)}
                aria-label={`Go to ${lvl.label}`}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", background: "none", border: "none", cursor: "pointer" }}>
                <div style={{
                  width: isActive ? "10px" : "7px", height: isActive ? "10px" : "7px",
                  borderRadius: "50%",
                  background: isActive ? lvl.accent : "rgba(75,85,99,0.5)",
                  boxShadow: isActive ? `0 0 8px ${lvl.accent}` : "none",
                  transition: "background 300ms ease, box-shadow 300ms ease, width 300ms ease, height 300ms ease",
                }} />
                <span style={{ fontSize: "9px", color: isActive ? lvl.accent : "rgba(107,114,128,0.6)", fontWeight: isActive ? 600 : 400 }}>
                  {lvl.label}
                </span>
              </button>
            );
          })}

          <button
            aria-label="Climb to the next level"
            disabled={selectedIdx >= TOTAL - 1}
            onClick={() => setSelectedIdx(p => Math.min(p + 1, TOTAL - 1))}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: "rgba(27,18,48,0.85)", border: `1px solid rgba(${activeLevel.accentRgb},0.4)`, color: activeLevel.accent }}
          >
            <ChevronUp size={18} />
          </button>
        </div>

      </div>
    </section>
  );
}
