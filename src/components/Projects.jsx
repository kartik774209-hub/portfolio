"use client";

import {
  useState, useEffect, useRef, useCallback,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Code2, ExternalLink, ChevronLeft, ChevronRight, Rocket, Timer, Wrench } from "lucide-react";
import AnimateOnScroll from "./AnimateOnScroll";
import projects from "@/data/projects";

// ─── helpers ──────────────────────────────────────────────────────────────────
const N = projects.length;
const STEP = 360 / N;

function normalizeAngle(a) {
  return ((a % 360) + 540) % 360 - 180;
}
function activeIdx(rot) {
  return ((Math.round(-rot / STEP) % N) + N) % N;
}
function hex2rgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

// ─── Stat data ────────────────────────────────────────────────────────────────
const STATS = [
  { num: 10, suffix: "+", label: "Projects Built",  Icon: Rocket,  accent: "#a855f7", accentRgb: "168,85,247"  },
  { num: 10, suffix: "",  label: "Months Working",  Icon: Timer,   accent: "#3b82f6", accentRgb: "59,130,246"  },
  { num: 5,  suffix: "+", label: "Technologies",    Icon: Wrench,  accent: "#f59e0b", accentRgb: "245,158,11"  },
];

// ─── StatCard ─────────────────────────────────────────────────────────────────
function StatCard({ stat, index, prefersReducedMotion }) {
  const [displayed, setDisplayed] = useState(stat.num);
  const [hovered,   setHovered]   = useState(false);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started.current) return;
      started.current = true;
      const duration = 1200;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        setDisplayed(Math.round(ease * stat.num));
        if (p < 1) requestAnimationFrame(tick);
        else setDisplayed(stat.num);
      }
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [stat.num, prefersReducedMotion]);

  return (
    <motion.li
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={prefersReducedMotion ? false : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      style={{
        listStyle: "none",
        background: "rgba(27,18,48,0.80)",
        border: `1px solid ${hovered ? stat.accent : "rgba(168,85,247,0.25)"}`,
        borderRadius: "16px",
        padding: "clamp(12px,2.5vw,20px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        minHeight: "160px",
        perspective: "800px",
        transformStyle: "preserve-3d",
        boxShadow: hovered ? `0 0 30px rgba(${stat.accentRgb},0.35)` : "none",
        transform: hovered && !prefersReducedMotion ? "translateY(-6px)" : "translateY(0)",
        transition: "transform 300ms ease, border-color 300ms ease, box-shadow 300ms ease",
        backdropFilter: "blur(8px)",
        willChange: "transform, box-shadow",
      }}
    >
      <div style={{
        width:  "clamp(36px,5vw,44px)",
        height: "clamp(36px,5vw,44px)",
        borderRadius: "10px",
        background: `rgba(${stat.accentRgb},0.15)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transform: hovered && !prefersReducedMotion ? "translateZ(24px)" : "translateZ(0)",
        transition: "transform 300ms ease",
      }}>
        <stat.Icon size={22} strokeWidth={1.75} aria-hidden="true" style={{ color: stat.accent }} />
      </div>
      <p style={{
        fontFamily: "var(--font-heading), sans-serif",
        fontSize: "clamp(28px,5vw,40px)",
        fontWeight: 700,
        color: "#fff",
        lineHeight: 1,
        marginTop: "12px",
        fontVariantNumeric: "tabular-nums",
      }}>
        {displayed}{stat.suffix}
      </p>
      <p style={{
        fontSize: "clamp(10px,1.2vw,11px)",
        fontWeight: 500,
        color: "#a79fbd",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        marginTop: "6px",
        lineHeight: 1.4,
      }}>
        {stat.label}
      </p>
    </motion.li>
  );
}

// ─── ProjectsHeader ───────────────────────────────────────────────────────────
function ProjectsHeader({ prefersReducedMotion }) {
  return (
    <div className="text-center" style={{ marginBottom: "clamp(40px,5vw,56px)", position: "relative" }}>
      <div aria-hidden="true" style={{
        position: "absolute", top: "50%", left: "50%",
        width: "280px", height: "280px",
        transform: "translate(-50%, -60%)", borderRadius: "50%",
        background: "rgba(168,85,247,0.20)", filter: "blur(60px)",
        pointerEvents: "none", zIndex: 0,
      }} />
      <div style={{ position: "relative", zIndex: 1 }}>
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={prefersReducedMotion ? false : { opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          style={{ fontSize: "12px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.14em", color: "#a855f7", marginBottom: "12px" }}
        >
          Projects
        </motion.p>
        <motion.h2
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={prefersReducedMotion ? false : { opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.07 }}
          style={{ fontFamily: "var(--font-heading), sans-serif", fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 700, color: "#fff", lineHeight: 1.1, letterSpacing: "-0.02em", marginBottom: "16px" }}
        >
          My Work
        </motion.h2>
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={prefersReducedMotion ? false : { opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.14 }}
          style={{ fontSize: "clamp(0.9rem, 2vw, 1.1rem)", color: "#a79fbd", lineHeight: 1.65, maxWidth: "640px", margin: "0 auto", marginBottom: "clamp(32px,4vw,40px)" }}
        >
          Real-world projects built with modern technologies — from frontend UIs to full-stack MERN applications
        </motion.p>
        <ul
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "clamp(12px,2vw,20px)", maxWidth: "768px", margin: "0 auto", padding: 0 }}
          aria-label="Project statistics"
        >
          {STATS.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} prefersReducedMotion={prefersReducedMotion} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── useRingRotation ──────────────────────────────────────────────────────────
const AUTOPLAY_ENABLED = false;

function useRingRotation({ stageRef, prefersReducedMotion }) {
  const rot           = useRef(0);
  const target        = useRef(0);
  const vel           = useRef(0);
  const isPointerDown = useRef(false);
  const dragging      = useRef(false);
  const startX        = useRef(0);
  const lastX         = useRef(0);
  const moved         = useRef(0);
  const justDragged   = useRef(false);
  const rafId         = useRef(null);
  const autoTimer     = useRef(null);
  const resumeTimer   = useRef(null);
  const visible       = useRef(true);
  const inView        = useRef(false);
  const ringRef       = useRef(null);
  const capturedId    = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const goTo = useCallback((idx) => {
    const cur = activeIdx(rot.current);
    let diff = idx - cur;
    if (diff > N / 2) diff -= N;
    if (diff < -N / 2) diff += N;
    target.current = rot.current - diff * STEP;
  }, []);

  const pause = useCallback(() => {
    clearTimeout(autoTimer.current);
    clearTimeout(resumeTimer.current);
  }, []);

  const scheduleResume = useCallback(() => {
    pause();
    if (!AUTOPLAY_ENABLED || prefersReducedMotion) return;
    resumeTimer.current = setTimeout(() => {
      autoTimer.current = setInterval(() => {
        if (!isPointerDown.current && visible.current && inView.current) {
          target.current -= STEP;
        }
      }, 4000);
    }, 2000);
  }, [pause, prefersReducedMotion]);

  const resetPointer = useCallback(() => {
    if (capturedId.current != null) {
      try { stageRef.current?.releasePointerCapture(capturedId.current); } catch {}
      capturedId.current = null;
    }
    if (dragging.current) {
      target.current = Math.round((rot.current + vel.current * 10) / STEP) * STEP;
      justDragged.current = true;
      setTimeout(() => { justDragged.current = false; }, 0);
    }
    isPointerDown.current = false;
    dragging.current = false;
    vel.current = 0;
  }, [stageRef]);

  // RAF loop — no tilt, no parallax, only ring rotation
  useEffect(() => {
    function loop() {
      if (!dragging.current) {
        const diff = target.current - rot.current;
        if (Math.abs(diff) > 0.01) {
          rot.current += diff * (prefersReducedMotion ? 0.4 : 0.1);
        } else {
          rot.current = target.current;
        }
      }
      if (ringRef.current) {
        const r = ringRef.current._radius || 0;
        ringRef.current.style.transform = `translateZ(-${r}px) rotateY(${rot.current}deg)`;
      }

      const idx = activeIdx(rot.current);
      setActiveIndex(prev => prev !== idx ? idx : prev);

      if (ringRef.current?._cards) {
        ringRef.current._cards.forEach((el, i) => {
          if (!el) return;
          const a = normalizeAngle(i * STEP + rot.current);
          const absA = Math.abs(a);
          const isFront = absA < STEP / 2;

          // Hide cards on the far side of the ring (backface)
          el.style.visibility = absA > 100 ? "hidden" : "visible";
          el.style.pointerEvents = (absA > 100 || !isFront) ? "none" : "auto";

          const t = Math.pow((Math.cos(a * Math.PI / 180) + 1) / 2, 1.5);
          const overlay = el._overlay;
          if (overlay) {
            overlay.style.opacity = String(Math.max(0, 0.78 * (1 - Math.pow(t, 1.4))));
          }

          const proj = projects[i];
          const rgb = hex2rgb(proj.accent);
          el.style.boxShadow = isFront
            ? `0 0 ${40 * t}px rgba(${rgb},${0.60 * t}), 0 0 ${90 * t}px rgba(${rgb},${0.25 * t})`
            : "none";

          const links = el._links;
          if (links) {
            links.forEach(a => {
              a.style.pointerEvents = isFront ? "auto" : "none";
              a.tabIndex = isFront ? 0 : -1;
              a.setAttribute("aria-hidden", isFront ? "false" : "true");
            });
          }

          const inner = el._inner;
          if (inner && !prefersReducedMotion) {
            inner.style.transform = isFront
              ? "translateY(-14px) scale(1.06)"
              : "translateY(0px) scale(1)";
            inner.style.transition = "transform 400ms cubic-bezier(0.22,1,0.36,1)";
          }
        });
      }
      rafId.current = requestAnimationFrame(loop);
    }
    rafId.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId.current);
  }, [prefersReducedMotion]);

  // Autoplay
  useEffect(() => {
    if (AUTOPLAY_ENABLED && !prefersReducedMotion) scheduleResume();
    return () => pause();
  }, [scheduleResume, pause, prefersReducedMotion]);

  // Visibility API
  useEffect(() => {
    const h = () => { visible.current = document.visibilityState === "visible"; };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, []);

  // Window blur — treat as pointer up
  useEffect(() => {
    const h = () => resetPointer();
    window.addEventListener("blur", h);
    return () => window.removeEventListener("blur", h);
  }, [resetPointer]);

  // IntersectionObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { inView.current = e.isIntersecting; }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [stageRef]);

  // ── Pointer handlers ──────────────────────────────────────────────────────
  const onPointerDown = useCallback((e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest("a, button, [data-no-drag]")) return;
    isPointerDown.current = true;
    startX.current = e.clientX;
    lastX.current = e.clientX;
    moved.current = 0;
    vel.current = 0;
    dragging.current = false;
    pause();
  }, [pause]);

  const onPointerMove = useCallback((e) => {
    if (!isPointerDown.current) return;
    // Stale mouse (button released outside window)
    if (e.pointerType === "mouse" && e.buttons === 0) { resetPointer(); return; }
    const dx = e.clientX - startX.current;
    if (!dragging.current && Math.abs(dx) > 6) {
      dragging.current = true;
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
        capturedId.current = e.pointerId;
      } catch {}
    }
    if (!dragging.current) return;
    const delta = e.clientX - lastX.current;
    lastX.current = e.clientX;
    moved.current += Math.abs(delta);
    rot.current += delta * 0.35;
    vel.current = delta * 0.35;
  }, [stageRef, resetPointer]);

  const onPointerUp       = useCallback(() => { resetPointer(); scheduleResume(); }, [resetPointer, scheduleResume]);
  const onPointerCancel   = useCallback(() => { resetPointer(); scheduleResume(); }, [resetPointer, scheduleResume]);
  const onLostPointerCapture = useCallback(() => { resetPointer(); scheduleResume(); }, [resetPointer, scheduleResume]);

  const onKeyDown = useCallback((e) => {
    if (e.key === "ArrowLeft")  { e.preventDefault(); target.current -= STEP; }
    if (e.key === "ArrowRight") { e.preventDefault(); target.current += STEP; }
  }, []);

  return {
    ringRef, activeIndex, goTo,
    movedRef: moved, justDragged,
    pointerHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onLostPointerCapture },
    onKeyDown,
  };
}

// ─── RingCard ─────────────────────────────────────────────────────────────────
function RingCard({ project, index, total, cardW, onClick, movedRef, justDragged, activeIndex }) {
  const elRef      = useRef(null);
  const overlayRef = useRef(null);
  const innerRef   = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    el._overlay = overlayRef.current;
    el._inner   = innerRef.current;
    // Collect link elements
    el._links = Array.from(el.querySelectorAll("a[data-ring-link]"));
  });

  const rgb = hex2rgb(project.accent);
  const isActive = index === activeIndex;

  return (
    <div
      ref={elRef}
      data-ring-card={index}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: `${cardW}px`,
        marginLeft: `-${cardW / 2}px`,
        marginTop: "-220px",
        transform: `rotateY(${index * STEP}deg) translateZ(0px)`,
        transformStyle: "preserve-3d",
        willChange: "transform, box-shadow",
        borderRadius: "16px",
        background: "#1b1230",
        border: `1px solid rgba(${rgb},0.45)`,
        display: "flex",
        flexDirection: "column",
        outline: "none",
        textAlign: "left",
        cursor: isActive ? "default" : "pointer",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
      }}
      role="button"
      tabIndex={isActive ? -1 : 0}
      aria-label={`${project.title}, project ${index + 1} of ${total}`}
      onClick={() => {
        if (justDragged.current) return;
        if (movedRef.current > 5) return;
        if (isActive) return;
        onClick(index);
      }}
    >
      {/* Dark overlay — depth dimming */}
      <div ref={overlayRef} data-overlay aria-hidden="true" style={{
        position: "absolute", inset: 0, borderRadius: "16px",
        background: "#140b24", opacity: 0,
        pointerEvents: "none", zIndex: 50,
        transform: "translateZ(0.5px)",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
      }} />

      {/* Card thickness layers */}
      {[6, 12, 18].map(tz => (
        <div key={tz} aria-hidden="true" style={{
          position: "absolute", inset: 0, borderRadius: "16px",
          border: `1px solid rgba(${rgb},0.30)`,
          transform: `translateZ(-${tz}px)`,
          pointerEvents: "none",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }} />
      ))}

      {/* Inner wrapper — lifted & scaled on front card via RAF */}
      <div ref={innerRef} data-inner style={{
        display: "flex", flexDirection: "column", transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
      }}>
        {/* Screenshot */}
        <div style={{ borderRadius: "16px 16px 0 0", overflow: "hidden", background: "#140b24", position: "relative", flexShrink: 0 }}>
          {project.image ? (
            <Image
              src={project.image}
              alt={project.title}
              width={cardW}
              height={Math.round(cardW * 10 / 16)}
              style={{ width: "100%", height: "auto", display: "block", objectFit: "contain" }}
              sizes="(max-width: 640px) 280px, (max-width: 1024px) 380px, 440px"
            />
          ) : (
            <div className={`bg-gradient-to-br ${project.gradient} flex items-center justify-center`} style={{ aspectRatio: "16/10" }}>
              <span style={{ fontSize: "48px" }}>{project.emoji}</span>
            </div>
          )}
          {/* Badge — 3D float */}
          {project.badge && (
            <span
              className={`absolute top-2 left-2 text-[10px] px-2 py-0.5 rounded-full border font-semibold ${project.badgeColor}`}
              style={{ backdropFilter: "blur(6px)", transform: "translateZ(50px)", zIndex: 10 }}
            >
              {project.badge}
            </span>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
          {/* Title */}
          <p style={{
            fontFamily: "var(--font-heading), sans-serif",
            fontSize: "clamp(13px,1.2vw,15px)",
            fontWeight: 600, color: "#fff",
            letterSpacing: "-0.01em", lineHeight: 1.3, margin: 0,
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
            transform: "translateZ(28px)",
          }}>
            {project.title}
          </p>

          {/* Desc */}
          <p style={{
            fontSize: "12px", color: "rgba(156,163,175,0.85)",
            lineHeight: 1.5, margin: 0,
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {project.desc}
          </p>

          {/* Tech chips */}
          <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", transform: "translateZ(36px)" }}>
            {project.tags.slice(0, 3).map(t => (
              <span key={t} style={{
                fontSize: "10px", padding: "2px 7px", borderRadius: "9999px",
                background: `rgba(${rgb},0.1)`, color: `rgba(${rgb},0.9)`,
                border: `1px solid rgba(${rgb},0.22)`,
              }}>{t}</span>
            ))}
            {project.tags.length > 3 && (
              <span style={{
                fontSize: "10px", padding: "2px 7px", borderRadius: "9999px",
                background: "rgba(75,85,99,0.3)", color: "rgba(156,163,175,0.7)",
                border: "1px solid rgba(75,85,99,0.3)",
              }}>+{project.tags.length - 3}</span>
            )}
          </div>

          {/* Buttons — z-index top, only clickable on front card via RAF */}
          <div style={{
            display: "flex", gap: "6px", marginTop: "2px",
            position: "relative", zIndex: 5,
            transform: "translateZ(40px)",
          }}>
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              data-ring-link="true"
              data-no-drag="true"
              aria-label={`${project.title}, view source code on GitHub`}
              onPointerDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); }}
              style={{
                flex: 1, display: "inline-flex", alignItems: "center",
                justifyContent: "center", gap: "5px",
                padding: "10px 0", minHeight: "44px",
                borderRadius: "10px",
                border: "1px solid rgba(75,85,99,0.5)",
                color: "rgba(209,213,219,0.9)",
                fontSize: "11px", fontWeight: 600, textDecoration: "none",
                background: "transparent",
              }}
            >
              <Code2 size={12} /> Code
            </a>
            {project.live && project.live !== "#" ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                data-ring-link="true"
                data-no-drag="true"
                aria-label={`${project.title}, open live demo`}
                onPointerDown={e => e.stopPropagation()}
                onClick={e => { e.stopPropagation(); }}
                style={{
                  flex: 1, display: "inline-flex", alignItems: "center",
                  justifyContent: "center", gap: "5px",
                  padding: "10px 0", minHeight: "44px",
                  borderRadius: "10px",
                  background: "linear-gradient(135deg,#7c3aed,#6d28d9)",
                  color: "#fff", fontSize: "11px", fontWeight: 600, textDecoration: "none",
                }}
              >
                <ExternalLink size={12} /> Live
              </a>
            ) : (
              <span style={{
                flex: 1, display: "inline-flex", alignItems: "center",
                justifyContent: "center", padding: "10px 0", minHeight: "44px",
                borderRadius: "10px", background: "rgba(55,65,81,0.3)",
                color: "rgba(107,114,128,0.6)", fontSize: "11px", fontWeight: 600,
                cursor: "not-allowed",
              }}>Soon</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ProjectDetailPanel ───────────────────────────────────────────────────────
function ProjectDetailPanel({ project, index, total, prefersReducedMotion }) {
  const accent = project.accent;
  const rgb = hex2rgb(accent);

  const variants = prefersReducedMotion
    ? { initial: {}, animate: {}, exit: {} }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } },
        exit:    { opacity: 0, y: -12, transition: { duration: 0.2, ease: "easeIn" } },
      };

  return (
    <div style={{
      width: "100%", borderRadius: "16px",
      border: `1.5px solid ${accent}`,
      boxShadow: `0 0 24px rgba(${rgb},0.27)`,
      background: "rgba(17,12,36,0.75)", backdropFilter: "blur(12px)",
      transition: "border-color 400ms ease, box-shadow 400ms ease",
      minHeight: "160px", overflow: "hidden",
    }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={project.title}
          variants={variants}
          initial="initial" animate="animate" exit="exit"
          style={{ padding: "24px 28px", display: "flex", gap: "32px", flexWrap: "wrap" }}
        >
          <div style={{ flex: "1 1 300px", minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
              <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${project.badgeColor}`}>{project.badge}</span>
              <span style={{ color: "rgba(107,114,128,0.8)", fontSize: "12px" }}>{index + 1} of {total} projects</span>
            </div>
            <h3 style={{ fontFamily: "var(--font-heading), sans-serif", fontSize: "clamp(16px, 2vw, 22px)", fontWeight: 700, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.25, marginBottom: "10px" }}>
              {project.title}
            </h3>
            <p style={{ color: "rgba(156,163,175,0.9)", fontSize: "14px", lineHeight: 1.65, marginBottom: "14px" }}>{project.desc}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {project.tags.map(t => (
                <span key={t} style={{ fontSize: "11px", padding: "3px 10px", borderRadius: "9999px", background: "rgba(55,65,81,0.6)", border: "1px solid rgba(75,85,99,0.5)", color: "rgb(209,213,219)" }}>{t}</span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", justifyContent: "center", flexShrink: 0 }}>
            <a href={project.github} target="_blank" rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "9px 20px", borderRadius: "9999px", border: `1px solid rgba(${rgb},0.5)`, color: accent, fontSize: "13px", fontWeight: 600, textDecoration: "none", transition: "background 200ms ease" }}
              onMouseEnter={e => { e.currentTarget.style.background = `rgba(${rgb},0.1)`; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              <Code2 size={15} /> Code
            </a>
            {project.live && project.live !== "#" ? (
              <a href={project.live} target="_blank" rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "9px 20px", borderRadius: "9999px", background: "linear-gradient(135deg,#7c3aed,#6d28d9)", color: "#fff", fontSize: "13px", fontWeight: 600, textDecoration: "none", boxShadow: "0 4px 14px rgba(109,40,217,0.4)", transition: "opacity 200ms ease" }}
                onMouseEnter={e => { e.currentTarget.style.opacity = "0.85"; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
              >
                <ExternalLink size={15} /> Live Demo
              </a>
            ) : (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "9px 20px", borderRadius: "9999px", background: "rgba(55,65,81,0.4)", color: "rgba(107,114,128,0.7)", fontSize: "13px", fontWeight: 600, cursor: "not-allowed", border: "1px solid rgba(75,85,99,0.3)" }}>Coming Soon</span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── MobileProjectList ─────────────────────────────────────────────────────────
// Scroll-snap horizontal card list — no 3D, no perspective, works on all mobile sizes
function MobileProjectList() {
  const scrollRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  // Sync dot indicator to scroll position
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handler = () => {
      const idx = Math.round(el.scrollLeft / el.clientWidth);
      setActiveIdx(idx);
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  const scrollTo = (idx) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div style={{ overflowAnchor: "none" }}>
      {/* Scroll container */}
      <div
        ref={scrollRef}
        style={{
          display: "flex",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          overscrollBehaviorX: "contain",
          scrollbarWidth: "none",
          WebkitOverflowScrolling: "touch",
          gap: "16px",
          paddingLeft: "8px",
          paddingRight: "8px",
        }}
      >
        {projects.map((p, i) => {
          const rgb = hex2rgb(p.accent);
          return (
            <div
              key={p.title}
              style={{
                flex: "0 0 85vw",
                maxWidth: "340px",
                scrollSnapAlign: "center",
                borderRadius: "16px",
                background: "#1b1230",
                border: `1px solid rgba(${rgb},0.4)`,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Screenshot */}
              <div style={{ background: "#140b24", flexShrink: 0 }}>
                {p.image ? (
                  <Image
                    src={p.image}
                    alt={p.title}
                    width={340}
                    height={212}
                    style={{ width: "100%", height: "auto", display: "block", objectFit: "contain" }}
                    sizes="85vw"
                  />
                ) : (
                  <div className={`bg-gradient-to-br ${p.gradient} flex items-center justify-center`}
                    style={{ aspectRatio: "16/10" }}>
                    <span style={{ fontSize: "40px" }}>{p.emoji}</span>
                  </div>
                )}
              </div>
              {/* Body */}
              <div style={{ padding: "14px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                {/* Badge */}
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold w-fit ${p.badgeColor}`}>
                  {p.badge}
                </span>
                {/* Title */}
                <p style={{ fontFamily: "var(--font-heading),sans-serif", fontSize: "14px", fontWeight: 600, color: "#fff", lineHeight: 1.3, margin: 0 }}>
                  {p.title}
                </p>
                {/* Desc */}
                <p style={{ fontSize: "12px", color: "rgba(156,163,175,0.85)", lineHeight: 1.5, margin: 0,
                  display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {p.desc}
                </p>
                {/* Tech chips */}
                <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                  {p.tags.slice(0, 4).map(t => (
                    <span key={t} style={{ fontSize: "10px", padding: "2px 7px", borderRadius: "9999px",
                      background: `rgba(${rgb},0.1)`, color: `rgba(${rgb},0.9)`,
                      border: `1px solid rgba(${rgb},0.22)` }}>{t}</span>
                  ))}
                  {p.tags.length > 4 && (
                    <span style={{ fontSize: "10px", padding: "2px 7px", borderRadius: "9999px",
                      background: "rgba(75,85,99,0.3)", color: "rgba(156,163,175,0.7)",
                      border: "1px solid rgba(75,85,99,0.3)" }}>+{p.tags.length - 4}</span>
                  )}
                </div>
                {/* Buttons */}
                <div style={{ display: "flex", gap: "8px", marginTop: "auto", paddingTop: "8px" }}>
                  <a href={p.github} target="_blank" rel="noopener noreferrer"
                    style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center",
                      gap: "5px", padding: "10px 0", minHeight: "44px", borderRadius: "10px",
                      border: "1px solid rgba(75,85,99,0.5)", color: "rgba(209,213,219,0.9)",
                      fontSize: "12px", fontWeight: 600, textDecoration: "none" }}>
                    <Code2 size={13} /> Code
                  </a>
                  {p.live && p.live !== "#" ? (
                    <a href={p.live} target="_blank" rel="noopener noreferrer"
                      style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center",
                        gap: "5px", padding: "10px 0", minHeight: "44px", borderRadius: "10px",
                        background: "linear-gradient(135deg,#7c3aed,#6d28d9)", color: "#fff",
                        fontSize: "12px", fontWeight: 600, textDecoration: "none" }}>
                      <ExternalLink size={13} /> Live
                    </a>
                  ) : (
                    <span style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center",
                      padding: "10px 0", minHeight: "44px", borderRadius: "10px",
                      background: "rgba(55,65,81,0.3)", color: "rgba(107,114,128,0.6)",
                      fontSize: "12px", fontWeight: 600 }}>Soon</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "12px" }}>
        {projects.map((p, i) => (
          <button key={i} onClick={() => scrollTo(i)} aria-label={`Project ${i + 1}`}
            style={{ height: "6px", borderRadius: "3px",
              width: i === activeIdx ? "20px" : "6px",
              background: i === activeIdx ? p.accent : "rgba(75,85,99,0.5)",
              border: "none", cursor: "pointer", padding: 0,
              transition: "width 300ms ease, background 300ms ease" }} />
        ))}
      </div>
    </div>
  );
}


function ProjectRing({ prefersReducedMotion }) {
  const stageRef    = useRef(null);
  const tiltWrapRef = useRef(null);
  const floatRef    = useRef(null);
  const wrapRef     = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [dims, setDims] = useState({ cardW: 440, radius: 700 });
  const [stageH, setStageH] = useState(900); // generous default

  // Measure card width/radius from stage width
  useEffect(() => {
    function measureStage() {
      const el = stageRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const mobile = w < 640;
      const tablet = w < 1280;
      setIsMobile(mobile);
      const cardW  = mobile ? 280 : tablet ? 380 : 440;
      const radius = Math.round((cardW / 2) / Math.tan(Math.PI / N) * 1.7);
      setDims({ cardW, radius });
    }
    measureStage();
    const ro = new ResizeObserver(measureStage);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);

  // Measure actual card height and set stage height from it
  useEffect(() => {
    const ring = stageRef.current?.querySelector("[data-ring-card]");
    if (!ring) return;
    const ro = new ResizeObserver(() => {
      const h = ring.offsetHeight;
      if (!h) return;
      const extra = isMobile ? 160 : window.innerWidth < 1280 ? 200 : 240;
      setStageH(h + extra);
    });
    ro.observe(ring);
    return () => ro.disconnect();
  }, [dims, isMobile]);

  const {
    ringRef, activeIndex, goTo, movedRef, justDragged,
    pointerHandlers, onKeyDown,
  } = useRingRotation({ stageRef, prefersReducedMotion });

  // Apply translateZ + register overlay/inner/links
  useEffect(() => {
    if (!ringRef.current) return;
    ringRef.current._radius = dims.radius;
    const cards = ringRef.current.querySelectorAll("[data-ring-card]");
    const arr = new Array(N).fill(null);
    cards.forEach(el => {
      const i = parseInt(el.getAttribute("data-ring-card"));
      el.style.transform = `rotateY(${i * STEP}deg) translateZ(${dims.radius}px)`;
      el.style.willChange = "transform, box-shadow";
      el.style.marginTop  = `-${el.offsetHeight / 2}px`;
      el._overlay = el.querySelector("[data-overlay]");
      el._inner   = el.querySelector("[data-inner]");
      el._links   = Array.from(el.querySelectorAll("a[data-ring-link]"));
      arr[i] = el;
    });
    ringRef.current._cards = arr;
  }, [dims, ringRef]);

  // Static tilt + idle float RAF (no parallax)
  useEffect(() => {
    let raf;
    let floatT = 0;
    function loop() {
      if (tiltWrapRef.current) {
        tiltWrapRef.current.style.transform = "rotateX(-12deg)";
      }
      if (floatRef.current && !isMobile && !prefersReducedMotion) {
        floatT += 0.0035;
        const y = Math.sin(floatT * Math.PI * 2) * 6;
        floatRef.current.style.transform = `translateY(${y}px)`;
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isMobile, prefersReducedMotion]);

  const activeProject = projects[activeIndex];
  const accentRgb = hex2rgb(activeProject.accent);

  return (
    <div style={{ width: "100%" }}>
      <div aria-live="polite" aria-atomic="true"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}>
        {activeProject.title}
      </div>

      {/* Full-width wrapper — overflowX:clip stops horizontal scrollbar, overflowY:visible shows glows */}
      <div
        ref={wrapRef}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "1700px",
          margin: "0 auto",
          overflowX: "clip",
          overflowY: "visible",
        }}
      >
        {/* BG glow */}
        <div aria-hidden="true" className="absolute inset-0 rounded-3xl blur-3xl pointer-events-none"
          style={{
            background: `radial-gradient(ellipse 55% 65% at 50% 50%, rgba(${accentRgb},0.1) 0%, transparent 70%)`,
            transition: "background 600ms ease",
          }}
        />

        {/* Stage — overflowX:clip, overflowY:visible for glows */}
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Projects"
          tabIndex={0}
          onKeyDown={onKeyDown}
          {...pointerHandlers}
          style={{
            width: "100%",
            height: `${stageH}px`,
            position: "relative",
            perspective: `${isMobile ? 1000 : 1500}px`,
            perspectiveOrigin: "50% 35%",
            overflowX: "clip",
            overflowY: "visible",
            cursor: "grab",
            touchAction: "pan-y",
            outline: "none",
            userSelect: "none",
            overflowAnchor: "none",
            overscrollBehavior: "contain",
          }}
        >
          {/* Floor rings */}
          {[
            { scale: 1, color: "#4b3a7a" },
            { scale: 0.72, color: "#33245a" },
            ...(!isMobile ? [{ scale: 0.5, color: "#241a42" }] : []),
          ].map(({ scale, color }, fi) => (
            <div key={fi} aria-hidden="true" style={{
              position: "absolute", top: "55%", left: "50%",
              width: `${(dims.radius * 2 + dims.cardW) * scale}px`,
              height: `${(dims.radius * 2 + dims.cardW) * scale}px`,
              marginLeft: `-${((dims.radius * 2 + dims.cardW) * scale) / 2}px`,
              marginTop:  `-${((dims.radius * 2 + dims.cardW) * scale) / 2}px`,
              borderRadius: "50%", border: `1px dashed ${color}`,
              transform: "rotateX(90deg)", pointerEvents: "none",
            }} />
          ))}

          {/* Floor accent glow */}
          {!isMobile && (
            <div aria-hidden="true" style={{
              position: "absolute", top: "60%", left: "50%",
              width: `${dims.cardW * 1.4}px`, height: "70px",
              marginLeft: `-${dims.cardW * 0.7}px`, marginTop: "-35px",
              borderRadius: "50%",
              background: `rgba(${accentRgb},0.4)`,
              filter: "blur(22px)",
              transition: "background 600ms ease",
              pointerEvents: "none",
            }} />
          )}

          {/* Float wrapper */}
          <div ref={floatRef} style={{ position: "absolute", inset: 0 }}>
            {/* Tilt wrapper — static rotateX(-12deg), no parallax */}
            <div ref={tiltWrapRef} style={{
              position: "absolute", inset: 0,
              transformStyle: "preserve-3d",
              transform: "rotateX(-12deg)",
              willChange: "transform",
            }}>
              {/* Ring */}
              <div ref={ringRef} style={{
                position: "absolute",
                top: "50%", left: "50%",
                width: 0, height: 0,
                transformStyle: "preserve-3d",
                transform: `translateZ(-${dims.radius}px) rotateY(0deg)`,
                willChange: "transform",
              }}>
                {projects.map((project, i) => (
                  <RingCard
                    key={project.title}
                    project={project}
                    index={i}
                    total={N}
                    cardW={dims.cardW}
                    onClick={goTo}
                    movedRef={movedRef}
                    justDragged={justDragged}
                    activeIndex={activeIndex}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Prev / Next */}
        <button onClick={() => goTo(((activeIndex - 1) + N) % N)} aria-label="Previous project"
          className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full items-center justify-center transition-all duration-200 z-20"
          style={{ background: "rgba(27,18,48,0.85)", border: `1px solid rgba(${accentRgb},0.35)`, color: activeProject.accent }}>
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => goTo((activeIndex + 1) % N)} aria-label="Next project"
          className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full items-center justify-center transition-all duration-200 z-20"
          style={{ background: "rgba(27,18,48,0.85)", border: `1px solid rgba(${accentRgb},0.35)`, color: activeProject.accent }}>
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Dots + mobile nav */}
      <div className="flex justify-center items-center gap-3 mt-5">
        <button onClick={() => goTo(((activeIndex - 1) + N) % N)} aria-label="Previous project"
          className="sm:hidden w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: "rgba(27,18,48,0.85)", border: `1px solid rgba(${accentRgb},0.35)`, color: activeProject.accent }}>
          <ChevronLeft size={18} />
        </button>
        {projects.map((p, i) => (
          <button key={i} onClick={() => goTo(i)} aria-label={`Go to project ${i + 1}`}
            style={{ height: "6px", borderRadius: "3px", width: i === activeIndex ? "24px" : "6px", background: i === activeIndex ? p.accent : "rgba(75,85,99,0.5)", border: "none", cursor: "pointer", padding: 0, transition: "width 300ms ease, background 300ms ease" }} />
        ))}
        <button onClick={() => goTo((activeIndex + 1) % N)} aria-label="Next project"
          className="sm:hidden w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: "rgba(27,18,48,0.85)", border: `1px solid rgba(${accentRgb},0.35)`, color: activeProject.accent }}>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Detail panel */}
      <div style={{ marginTop: "10px" }}>
        <ProjectDetailPanel
          project={activeProject}
          index={activeIndex}
          total={N}
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>
    </div>
  );
}

// ─── Main Section ─────────────────────────────────────────────────────────────
export default function Projects() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
  }, []);

  return (
    <section id="projects" className="py-20 md:py-28 relative overflow-hidden" style={{ overflowAnchor: "none" }}>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-950/8 to-transparent pointer-events-none" />
      <motion.div className="absolute top-20 -left-20 w-80 h-80 bg-purple-600/8 rounded-full blur-3xl"
        animate={{ x: [0, 50, 0] }} transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="absolute bottom-20 -right-20 w-80 h-80 bg-blue-600/8 rounded-full blur-3xl"
        animate={{ x: [0, -50, 0] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }} />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <AnimateOnScroll direction="up">
          <ProjectsHeader prefersReducedMotion={prefersReducedMotion} />
        </AnimateOnScroll>

        {/* Mobile: simple scroll-snap card list (no 3D) */}
        <div className="sm:hidden">
          <AnimateOnScroll direction="up" delay={0.1}>
            <MobileProjectList />
          </AnimateOnScroll>
        </div>

        {/* Desktop/tablet: 3D ring carousel */}
        <div className="hidden sm:block">
          <AnimateOnScroll direction="up" delay={0.1}>
            <ProjectRing prefersReducedMotion={prefersReducedMotion} />
          </AnimateOnScroll>
        </div>

        <AnimateOnScroll direction="up" delay={0.2} className="text-center mt-10 md:mt-14">
          <a href="https://github.com/" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 sm:gap-2.5 bg-gray-800/60 border border-gray-700/60 hover:border-purple-500/60 text-gray-300 hover:text-white px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/15 group">
            <svg className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            View All Projects on GitHub
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
