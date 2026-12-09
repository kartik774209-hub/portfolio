"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AnimateOnScroll from "./AnimateOnScroll";
import { TABS } from "@/data/skills";
import MernExpertise from "./MernExpertise";

// ─── SkillCard ────────────────────────────────────────────────────────────────
function SkillCard({ skill, offset, accent, accentRgb, isCenter, onClick, prefersReducedMotion, stageW }) {
  const absOffset = Math.abs(offset);
  if (absOffset > 4) return null;

  const isMobile = stageW < 480;
  const TX = offset * (isMobile ? 72 : 170);
  const TZ = -absOffset * 100;
  const RY = prefersReducedMotion ? 0 : -offset * 40;
  const opacity = Math.max(0, 1 - absOffset * 0.18);
  const zIndex = 10 - absOffset;
  const scale = isCenter ? 1 : 0.92;

  return (
    <motion.button
      aria-label={`${skill.name}, ${skill.level} percent`}
      aria-current={isCenter ? "true" : undefined}
      onClick={onClick}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: "clamp(160px, 20vw, 210px)",
        height: "clamp(210px, 28vw, 250px)",
        borderRadius: "16px",
        border: isCenter ? `1.5px solid ${accent}` : "1px solid rgba(75,85,99,0.4)",
        background: "#1b1230",
        boxShadow: isCenter
          ? `0 0 28px rgba(${accentRgb},0.4), 0 8px 32px rgba(0,0,0,0.5)`
          : "0 4px 16px rgba(0,0,0,0.4)",
        zIndex,
        cursor: isCenter ? "default" : "pointer",
        outline: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        padding: "20px 16px 16px",
        pointerEvents: absOffset > 3 ? "none" : "auto",
      }}
      animate={{
        x: `calc(-50% + ${TX}px)`,
        y: "-50%",
        translateZ: TZ,
        rotateY: RY,
        opacity,
        scale,
      }}
      transition={
        prefersReducedMotion
          ? { duration: 0.15 }
          : { type: "spring", stiffness: 160, damping: 28, mass: 0.8 }
      }
    >
      {/* Icon */}
      <div
        style={{
          width: "52px",
          height: "52px",
          borderRadius: "12px",
          background: `rgba(${accentRgb},0.12)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid rgba(${accentRgb},0.25)`,
          flexShrink: 0,
        }}
      >
        <skill.Icon
          size={28}
          style={{ color: isCenter ? accent : `rgba(${accentRgb},0.65)` }}
        />
      </div>

      {/* Name */}
      <p
        className="font-heading font-semibold text-center leading-tight"
        style={{
          fontFamily: "var(--font-heading), sans-serif",
          fontSize: "13px",
          color: isCenter ? "#fff" : "rgba(209,213,219,0.75)",
          letterSpacing: "-0.01em",
        }}
      >
        {skill.name}
      </p>

      {/* Progress bar */}
      <div style={{ width: "100%", paddingInline: "4px" }}>
        <div
          style={{
            width: "100%",
            height: "4px",
            borderRadius: "2px",
            background: "rgba(75,85,99,0.4)",
            overflow: "hidden",
          }}
        >
          <motion.div
            style={{
              height: "100%",
              borderRadius: "2px",
              background: isCenter
                ? `linear-gradient(90deg, ${accent}, rgba(${accentRgb},0.6))`
                : `rgba(${accentRgb},0.35)`,
            }}
            initial={{ width: 0 }}
            animate={{ width: isCenter ? `${skill.level}%` : `${skill.level * 0.5}%` }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.6, ease: "easeOut" }
            }
          />
        </div>
        <p
          style={{
            fontSize: "10px",
            color: isCenter ? `rgba(${accentRgb},0.9)` : "rgba(107,114,128,0.7)",
            textAlign: "right",
            marginTop: "4px",
            fontFamily: "var(--font-body), monospace",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {skill.level}%
        </p>
      </div>
    </motion.button>
  );
}

// ─── SkillsCoverflow ──────────────────────────────────────────────────────────
function SkillsCoverflow({ tab, prefersReducedMotion }) {
  const [current, setCurrent] = useState(0);
  const dragStartX = useRef(0);
  const dragStartY = useRef(0);
  const isDragging = useRef(false);
  const axisRef    = useRef(null);
  const autoRef    = useRef(null);
  const stageRef   = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [stageW, setStageW]   = useState(600);

  const { skills, accent, accentRgb } = tab;
  const count = skills.length;

  // Reset to middle card when tab changes
  useEffect(() => {
    setCurrent(Math.floor(count / 2));
  }, [tab.id, count]);

  // Autoplay
  useEffect(() => {
    if (prefersReducedMotion || hovered) return;
    autoRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % count);
    }, 3500);
    return () => clearInterval(autoRef.current);
  }, [prefersReducedMotion, hovered, count, tab.id]);

  const prev = useCallback(() => setCurrent((c) => (c - 1 + count) % count), [count]);
  const next = useCallback(() => setCurrent((c) => (c + 1) % count), [count]);

  // Keyboard
  const handleKeyDown = useCallback((e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
  }, [prev, next]);

  // Pointer-based drag with axis lock — works for touch and mouse
  const handleDragStart = useCallback((e) => {
    dragStartX.current = e.clientX;
    dragStartY.current = e.clientY;
    isDragging.current = true;
    axisRef.current    = null;
  }, []);

  const handleDragMove = useCallback((e) => {
    if (!isDragging.current || axisRef.current) return;
    const dx = Math.abs(e.clientX - dragStartX.current);
    const dy = Math.abs(e.clientY - dragStartY.current);
    if (dx > 8 || dy > 8) {
      axisRef.current = dx >= dy ? "h" : "v";
    }
  }, []);

  const handleDragEnd = useCallback((e) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    if (axisRef.current !== "h") { axisRef.current = null; return; }
    axisRef.current = null;
    const delta = dragStartX.current - e.clientX;
    if (Math.abs(delta) > 50) delta > 0 ? next() : prev();
  }, [next, prev]);

  // Measure stage width for responsive card offset (SSR-safe, updates on resize)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStageW(el.clientWidth));
    ro.observe(el);
    setStageW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${tab.label} skills`}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className="focus:outline-none w-full"
      style={{ outline: "none", maxWidth: "1500px", margin: "0 auto" }}
    >
      {/* Glow behind stage */}
      <div
        className="relative mx-auto"
        style={{ maxWidth: "100%", paddingInline: "48px" }}
      >
        <div
          className="absolute inset-0 rounded-3xl blur-3xl pointer-events-none"
          style={{
            background: `radial-gradient(ellipse 60% 80% at 50% 50%, rgba(${accentRgb},0.12) 0%, transparent 70%)`,
          }}
        />

        {/* Stage */}
        <div
          ref={stageRef}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={() => { isDragging.current = false; axisRef.current = null; }}
          style={{
            perspective: "900px",
            height: "400px",
            position: "relative",
            overflow: "hidden",
            touchAction: "pan-y",
            overflowAnchor: "none",
            userSelect: "none",
          }}
        >

          <AnimatePresence mode="sync">
            {skills.map((skill, i) => (
              <SkillCard
                key={`${tab.id}-${skill.name}`}
                skill={skill}
                offset={i - current}
                accent={accent}
                accentRgb={accentRgb}
                isCenter={i === current}
                onClick={() => i !== current && setCurrent(i)}
                prefersReducedMotion={prefersReducedMotion}
                stageW={stageW}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Prev / Next buttons — desktop only */}
        <button
          onClick={prev}
          aria-label="Previous skill"
          className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full items-center justify-center transition-all duration-200 z-30"
          style={{
            background: "rgba(30,20,50,0.85)",
            border: `1px solid rgba(${accentRgb},0.3)`,
            color: accent,
          }}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          onClick={next}
          aria-label="Next skill"
          className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full items-center justify-center transition-all duration-200 z-30"
          style={{
            background: "rgba(30,20,50,0.85)",
            border: `1px solid rgba(${accentRgb},0.3)`,
            color: accent,
          }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Dots */}
      <div className="flex justify-center items-center gap-2 mt-4">
        {skills.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Go to skill ${i + 1}`}
            style={{
              height: "6px",
              borderRadius: "3px",
              background: i === current ? accent : "rgba(75,85,99,0.5)",
              width: i === current ? "24px" : "6px",
              transition: prefersReducedMotion ? "none" : "width 300ms ease, background 300ms ease",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── SkillTabs ────────────────────────────────────────────────────────────────
function SkillTabs({ activeIdx, onSelect }) {
  return (
    <div className="flex flex-wrap justify-center gap-3 mb-8" role="tablist">
      {TABS.map((tab, i) => {
        const isActive = i === activeIdx;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(i)}
            style={{
              borderColor: isActive ? tab.accent : "rgba(75,85,99,0.5)",
              color: isActive ? tab.accent : "rgb(156,163,175)",
              boxShadow: isActive ? `0 0 12px rgba(${tab.accentRgb},0.35)` : "none",
              background: isActive ? `rgba(${tab.accentRgb},0.08)` : "rgba(30,20,50,0.5)",
              transition: "border-color 250ms ease, color 250ms ease, box-shadow 250ms ease, background 250ms ease",
            }}
            className="flex items-center gap-2 px-5 py-2 rounded-full border text-sm font-medium focus:outline-none"
          >
            {tab.label}
            <span
              className="text-xs px-1.5 py-0.5 rounded-full"
              style={{
                background: isActive ? `rgba(${tab.accentRgb},0.2)` : "rgba(75,85,99,0.4)",
                color: isActive ? tab.accent : "rgb(156,163,175)",
              }}
            >
              {tab.skills.length}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Main Skills Section ──────────────────────────────────────────────────────
export default function Skills() {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const activeTab = TABS[activeIdx];

  return (
    <section id="skills" className="py-28 relative overflow-hidden" style={{ overflowAnchor: "none" }}>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/10 to-transparent pointer-events-none" />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">

        {/* Header */}
        <AnimateOnScroll direction="up" className="text-center mb-14">
          <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-2">Skills</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">My Tech Stack</h2>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            Technologies I work with to build modern full-stack applications
          </p>
        </AnimateOnScroll>

        {/* Tabs + Coverflow */}
        <AnimateOnScroll direction="up" delay={0.1}>
          <div className="mb-10">
            <SkillTabs activeIdx={activeIdx} onSelect={setActiveIdx} />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
              >
                <SkillsCoverflow
                  tab={activeTab}
                  prefersReducedMotion={!!prefersReducedMotion}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </AnimateOnScroll>

        {/* MERN Stack Expertise */}
        <AnimateOnScroll direction="up" delay={0.2}>
          <MernExpertise />
        </AnimateOnScroll>

      </div>
    </section>
  );
}
