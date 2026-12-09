"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import AnimateOnScroll from "./AnimateOnScroll";

// ─── Testimonial data ─────────────────────────────────────────────────────────
// Entries with an empty `text` are filtered before rendering.
// Three client entries are added but quotes are not yet filled in —
// they will be hidden until you replace the PASTE_* placeholders with real text.
const ALL_TESTIMONIALS = [
  {
    name: "Mahavir Kumawat",
    role: "Mentor @ WsCube Tech",
    initials: "MK",
    color: "from-purple-500 to-violet-600",
    stars: 5,
    text: "You're doing fine. You show up on time and you're trying. Main thing to work on is double-checking your work before asking for help — a lot of answers you can find yourself. Keep going.",
  },
  {
    name: "Dishant Saini",
    role: "Fellow Developer",
    initials: "DS",
    color: "from-blue-500 to-cyan-500",
    stars: 5,
    text: "Kartik is a dedicated and hardworking developer. His ability to pick up new technologies quickly and implement them in real projects is impressive. Great team player with a positive attitude.",
  },
  // Hitesh Saini removed as requested
  {
    name: "Shobhit Saini",
    role: "Client",
    initials: "SS",
    color: "from-emerald-500 to-teal-500",
    stars: 5,
    type: "client",
    project: "Raah India — Tourism Website",
    text: "", // PASTE_SHOBHIT_QUOTE_HERE
  },
  {
    name: "Sameer Jagrawal",
    role: "Project Collaborator",
    initials: "SJ",
    color: "from-orange-500 to-amber-500",
    stars: 5,
    text: "Working with Kartik was a smooth experience. He understands requirements quickly, communicates clearly, and always delivers on time. His Next.js and MongoDB skills are particularly strong.",
  },
  {
    name: "Rahul Sharma",
    role: "UI/UX Designer",
    initials: "RS",
    color: "from-pink-500 to-rose-500",
    stars: 5,
    text: "Kartik translated my designs into pixel-perfect, responsive interfaces with great attention to detail. He is open to feedback and always goes the extra mile to ensure quality.",
  },
  {
    name: "Om Saini",
    role: "Client",
    initials: "OS",
    color: "from-sky-500 to-blue-600",
    stars: 5,
    type: "client",
    project: "Indian Routes & Trails — Luxury India Tours",
    text: "", // PASTE_OM_QUOTE_HERE
  },
  {
    name: "Abhay Tanwar",
    role: "Client",
    initials: "AT",
    color: "from-indigo-500 to-purple-600",
    stars: 5,
    type: "client",
    project: "Tilak Global School — School Website & Admin Portal",
    text: "", // PASTE_ABHAY_QUOTE_HERE
  },
];

// Only render entries that have a non-empty quote
const testimonials = ALL_TESTIMONIALS.filter(t => t.text && t.text.trim() !== "");

const N = testimonials.length;

// ─── Fan constants ────────────────────────────────────────────────────────────
const DAMPING       = 0.12;
const STOP_DELTA    = 0.001;
const STEP_ROTATE   = 8;     // degrees per step
const STEP_X_RATIO  = 0.68;  // lateral offset as fraction of card width — wide enough to not overlap
const STEP_Z        = 80;    // translateZ per step (px) — negative pushes side cards back
const STEP_Y        = 12;    // translateY per step (px, side cards lower)
const AUTOPLAY_MS   = 5000;

// ─── Star SVG ─────────────────────────────────────────────────────────────────
function Star() {
  return (
    <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

// ─── TestimonialCard ──────────────────────────────────────────────────────────
function TestimonialCard({ t, cardIdx, cardRef, onSelect, isActive }) {
  return (
    <div
      ref={cardRef}
      role="group"
      aria-label={`Testimonial from ${t.name}, ${cardIdx + 1} of ${N}`}
      aria-hidden={!isActive ? "true" : undefined}
      data-fan-card={cardIdx}
      onClick={() => !isActive && onSelect(cardIdx)}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        // Real CSS width — no scale shrink below 0.9
        width: "clamp(280px, 34vw, 420px)",
        // Standard transform-origin at center — rotation pivots around card center
        transformOrigin: "50% 50%",
        // Initial hidden; RAF writes the actual transform each frame
        transform: "translate(-50%, -50%)",
        opacity: 0,
        visibility: "hidden",
        willChange: "transform, opacity",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        // Glass card style — NO backdropFilter (breaks preserve-3d, causes ghost layers)
        // Use a solid enough background so text from behind never bleeds through
        borderRadius: "20px",
        background: "#1a0f30",   // solid dark purple — no transparency bleed
        border: "1px solid rgba(139,92,246,0.25)",
        padding: "32px 28px 28px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        userSelect: "none",
        cursor: isActive ? "default" : "pointer",
        boxShadow: isActive
          ? "0 0 0 1.5px rgba(139,92,246,0.7), 0 20px 60px rgba(0,0,0,0.6)"
          : "0 8px 32px rgba(0,0,0,0.5)",
      }}
    >
      {/* Stars */}
      <div className="flex gap-1">
        {Array.from({ length: t.stars }).map((_, i) => <Star key={i} />)}
      </div>

      {/* Quote */}
      <p style={{
        color: "rgba(226,232,240,0.9)",
        fontSize: "clamp(14px, 1.5vw, 17px)",
        lineHeight: 1.7,
        fontStyle: "italic",
        margin: 0,
        flex: 1,
      }}>
        &ldquo;{t.text}&rdquo;
      </p>

      {/* Project chip — client entries only */}
      {t.project && (
        <span style={{
          display: "inline-block",
          width: "fit-content",
          fontSize: "11px",
          padding: "3px 10px",
          borderRadius: "9999px",
          background: "rgba(139,92,246,0.12)",
          border: "1px solid rgba(139,92,246,0.35)",
          color: "rgba(167,139,250,0.9)",
          fontWeight: 500,
        }}>
          {t.project.split(" —")[0].split(" — ")[0]}
        </span>
      )}

      {/* Author */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
          {t.initials}
        </div>
        <div>
          <p style={{ color: "#fff", fontWeight: 700, fontSize: "15px", margin: 0 }}>{t.name}</p>
          <p style={{ color: "rgba(167,139,250,0.9)", fontSize: "13px", margin: "2px 0 0" }}>{t.role}</p>
        </div>
      </div>

      {/* Progress bar placeholder — rendered by parent for the active card */}
    </div>
  );
}

// ─── CardFan ──────────────────────────────────────────────────────────────────
function CardFan({ activeIdx, onSelect, prefersReducedMotion, autoplay, stageH }) {
  const listRef    = useRef(null);
  const cardRefs   = useRef(testimonials.map(() => ({ current: null })));

  const progress   = useRef(activeIdx);
  const targetRef  = useRef(activeIdx);
  const rafId      = useRef(null);
  const cardWidthR = useRef(420);
  const inViewR    = useRef(true);

  useEffect(() => {
    targetRef.current = activeIdx;
    kickLoop();
  }, [activeIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Measure card width
  useEffect(() => {
    function measure() {
      const first = cardRefs.current[0]?.current;
      if (first && first.offsetWidth > 0) cardWidthR.current = first.offsetWidth;
    }
    measure();
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    cardRefs.current.forEach(r => { if (r.current) ro.observe(r.current); });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  // ── RAF loop ────────────────────────────────────────────────────────────────
  function applyFrame(p) {
    const cw = cardWidthR.current || 420;
    const stepX = cw * STEP_X_RATIO;

    testimonials.forEach((t, i) => {
      const el = cardRefs.current[i]?.current;
      if (!el) return;

      // Wrap d into -N/2 .. N/2
      let d = i - p;
      if (d > N / 2)  d -= N;
      if (d < -N / 2) d += N;
      const absD = Math.abs(d);

      if (absD > 2.5) {
        el.style.visibility   = "hidden";
        el.style.pointerEvents = "none";
        return;
      }
      el.style.visibility = "visible";
      if (cw === 0) return;

      const isActive = absD < 0.5;
      const ry  = prefersReducedMotion ? 0 : d * STEP_ROTATE;
      const tx  = d * stepX;
      const ty  = isActive ? -14 : absD * STEP_Y;  // side cards drop down, not follow d sign
      const tz  = -(absD * STEP_Z);                 // negative = push back, not forward
      const sc  = isActive ? 1.04 : Math.max(0.86, 1 - absD * 0.08);
      // Side cards much more faded so their text never bleeds onto active card
      const op  = prefersReducedMotion ? (isActive ? 1 : 0.4) : (isActive ? 1 : Math.max(0, 0.55 - absD * 0.18));
      const zi  = isActive ? 50 : Math.max(0, 50 - Math.round(absD * 20));

      // Single transform string: centering + fan offsets
      el.style.transform    = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) translateZ(${tz}px) rotateY(${ry}deg) scale(${sc})`;
      el.style.opacity      = String(op);
      el.style.zIndex       = String(zi);
      el.style.pointerEvents = absD < 2 ? "auto" : "none";
      el.style.cursor        = isActive ? "default" : "pointer";
      el.setAttribute("aria-hidden", isActive ? "false" : "true");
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
    if (rafId.current) return;
    rafId.current = requestAnimationFrame(loop);
  }

  useEffect(() => {
    requestAnimationFrame(() => { inViewR.current = true; applyFrame(progress.current); });
    return () => { if (rafId.current) cancelAnimationFrame(rafId.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={listRef}
      style={{
        position: "absolute",
        inset: 0,
        transformStyle: "preserve-3d",
      }}
    >
      {testimonials.map((t, i) => (
        <TestimonialCard
          key={t.name}
          t={t}
          cardIdx={i}
          cardRef={cardRefs.current[i]}
          onSelect={onSelect}
          isActive={i === activeIdx}
        />
      ))}
    </div>
  );
}

// ─── Main Testimonials Section ────────────────────────────────────────────────
export default function Testimonials() {
  const [activeIdx,  setActiveIdx]  = useState(0);
  const [autoplay,   setAutoplay]   = useState(true);
  const [hovered,    setHovered]    = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [stageH,     setStageH]     = useState(400);
  const sectionRef   = useRef(null);
  const autoRef      = useRef(null);
  const resumeRef    = useRef(null);
  const progBarRef   = useRef(null);
  const progAnimRef  = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
  }, []);

  // Measure stage height from first card
  useEffect(() => {
    const firstCard = document.querySelector("[data-fan-card='0']");
    if (!firstCard) return;
    const ro = new ResizeObserver(() => {
      const h = firstCard.offsetHeight;
      if (h > 0) setStageH(h + 60); // 30px above + 30px below for lift/scale
    });
    ro.observe(firstCard);
    return () => ro.disconnect();
  }, []);

  // Autoplay
  const startAutoplay = useCallback(() => {
    clearInterval(autoRef.current);
    if (prefersReducedMotion) return;
    autoRef.current = setInterval(() => {
      setActiveIdx(c => (c + 1) % N);
    }, AUTOPLAY_MS);
  }, [prefersReducedMotion]);

  const stopAutoplay = useCallback((resume = true) => {
    clearInterval(autoRef.current);
    if (resume) {
      clearTimeout(resumeRef.current);
      resumeRef.current = setTimeout(startAutoplay, 2500);
    }
  }, [startAutoplay]);

  useEffect(() => {
    if (!hovered && autoplay) startAutoplay();
    else clearInterval(autoRef.current);
    return () => clearInterval(autoRef.current);
  }, [autoplay, hovered, startAutoplay]);

  // Progress bar animation
  useEffect(() => {
    const bar = progBarRef.current;
    if (!bar || prefersReducedMotion) return;
    progAnimRef.current?.cancel();
    progAnimRef.current = bar.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      { duration: AUTOPLAY_MS, easing: "linear", fill: "forwards" }
    );
    return () => progAnimRef.current?.cancel();
  }, [activeIdx, prefersReducedMotion]);

  const goTo = useCallback((idx) => {
    setActiveIdx(((idx % N) + N) % N);
    stopAutoplay(true);
  }, [stopAutoplay]);

  const prev = useCallback(() => goTo(activeIdx - 1), [activeIdx, goTo]);
  const next = useCallback(() => goTo(activeIdx + 1), [activeIdx, goTo]);

  // Keyboard
  const onKeyDown = useCallback((e) => {
    if (e.key === "ArrowLeft")  { e.preventDefault(); prev(); }
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
  }, [prev, next]);

  // Swipe
  const dragStartX  = useRef(0);
  const dragStartY  = useRef(0);
  const isDragging  = useRef(false);
  const dragAxis    = useRef(null);
  const dragMoved   = useRef(false);

  const onPointerDown = useCallback((e) => {
    if (e.target.closest("button, a")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
    isDragging.current = true;
    dragAxis.current   = null;
    dragMoved.current  = false;
    stopAutoplay(false);
  }, [stopAutoplay]);

  const onPointerMove = useCallback((e) => {
    if (!isDragging.current) return;
    const dx = Math.abs(e.clientX - dragStartX.current);
    const dy = Math.abs(e.clientY - dragStartY.current);
    if (dragAxis.current === null && (dx > 8 || dy > 8)) {
      dragAxis.current = dx >= dy ? "h" : "v";
    }
    if (dx > 6) dragMoved.current = true;
  }, []);

  const onPointerUp = useCallback((e) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (dragAxis.current !== "h") { stopAutoplay(true); return; }
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) > 60) {
      goTo(dx < 0 ? activeIdx + 1 : activeIdx - 1);
    } else {
      stopAutoplay(true);
    }
  }, [activeIdx, goTo, stopAutoplay]);

  const onPointerCancel = useCallback(() => {
    isDragging.current = false;
    stopAutoplay(true);
  }, [stopAutoplay]);

  const t = testimonials[activeIdx];

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="py-28 relative overflow-hidden"
      onKeyDown={onKeyDown}
      tabIndex={-1}
      style={{ overflowAnchor: "none" }}
    >
      {/* Background accents */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-950/10 to-transparent pointer-events-none" />
      <motion.div
        className="absolute top-10 right-20 w-64 h-64 bg-purple-600/8 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-10 left-20 w-48 h-48 bg-blue-600/8 rounded-full blur-3xl"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 6, repeat: Infinity, delay: 2 }}
      />
      {/* Faint quote marks — behind cards */}
      <div className="absolute top-8 left-8 text-[160px] leading-none text-purple-500/5 font-serif select-none pointer-events-none z-0">&ldquo;</div>
      <div className="absolute bottom-8 right-8 text-[160px] leading-none text-purple-500/5 font-serif select-none pointer-events-none z-0">&rdquo;</div>

      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <AnimateOnScroll direction="up" className="text-center mb-14">
          <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-2">Testimonials</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">What People Say</h2>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            Feedback from mentors, colleagues, and collaborators I&apos;ve had the pleasure of working with
          </p>
        </AnimateOnScroll>

        <AnimateOnScroll direction="up" delay={0.1}>
          {/* Avatar chip row */}
          <div
            className="flex justify-center gap-3 mb-10 flex-wrap"
            aria-label="Select testimonial"
          >
            {testimonials.map((t, i) => (
              <button
                key={t.name}
                onClick={() => goTo(i)}
                aria-label={t.name}
                aria-pressed={i === activeIdx}
                className="relative group flex-shrink-0"
              >
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-bold text-sm transition-all duration-300 ${i === activeIdx ? "ring-2 ring-white ring-offset-2 ring-offset-gray-950 scale-110 shadow-lg" : "opacity-40 hover:opacity-70 hover:scale-105"}`}>
                  {t.initials}
                </div>
                {i === activeIdx && (
                  <motion.div
                    layoutId="activeChip"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-purple-400 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Stage */}
          <div
            className="relative"
            style={{
              height: `${stageH}px`,
              perspective: "1200px",
              perspectiveOrigin: "50% 50%",
              overflowX: "clip",
              overflowY: "visible",
              touchAction: "pan-y",
              overscrollBehavior: "contain",
              overflowAnchor: "none",
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
          >
            <CardFan
              activeIdx={activeIdx}
              onSelect={goTo}
              prefersReducedMotion={prefersReducedMotion}
              autoplay={autoplay}
              stageH={stageH}
            />

            {/* Progress bar on the active card's bottom */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: "50%",
                width: "clamp(280px, 34vw, 420px)",
                transform: "translateX(-50%)",
                height: "2px",
                background: "rgba(75,85,99,0.3)",
                borderRadius: "0 0 20px 20px",
                overflow: "hidden",
                zIndex: 110,
                pointerEvents: "none",
              }}
            >
              <div
                ref={progBarRef}
                style={{
                  height: "100%",
                  background: "linear-gradient(90deg, #7c3aed, #3b82f6)",
                  transformOrigin: "left center",
                  transform: "scaleX(0)",
                }}
              />
            </div>

            {/* Desktop Prev / Next */}
            <button
              onClick={prev}
              aria-label="Previous testimonial"
              className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-gray-800/90 border border-gray-700 text-white items-center justify-center hover:bg-purple-700 hover:border-purple-500 transition-all duration-200 shadow-lg z-20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={next}
              aria-label="Next testimonial"
              className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-gray-800/90 border border-gray-700 text-white items-center justify-center hover:bg-purple-700 hover:border-purple-500 transition-all duration-200 shadow-lg z-20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Pagination dots */}
          <div className="flex justify-center gap-2 mt-8" role="tablist" aria-label="Testimonials">
            {testimonials.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === activeIdx}
                onClick={() => goTo(i)}
                className={`rounded-full transition-all duration-300 ${i === activeIdx ? "w-6 h-2.5 bg-purple-500" : "w-2.5 h-2.5 bg-gray-600 hover:bg-gray-500"}`}
                aria-label={`Testimonial ${i + 1} of ${N}`}
              />
            ))}
          </div>

          {/* Counter */}
          <p className="text-center text-gray-600 text-xs mt-2">
            {activeIdx + 1} of {N}
          </p>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
