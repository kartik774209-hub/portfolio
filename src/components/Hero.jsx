"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { LanyardPhysics, STRAP_REST, CARD_ARM, REQUIRE_DOUBLE_PRESS_TO_GRAB } from "@/hooks/useLanyard";

// ─── Card geometry (desktop defaults) ────────────────────────────────────────
const CARD_W_D    = 248;
const CARD_H_D    = 368;
const RING_Y_D    = 8;
const STRAP_BASE_W = 10;

// Double-press detection
const DBL_MS = 320;
const DBL_PX = 16;

// ─── ID Card ──────────────────────────────────────────────────────────────────
function IdCard({ cardRef, onPointerDown, onContextMenu, onDragStart, cw, ch, ry }) {
  return (
    <div
      ref={cardRef}
      onPointerDown={onPointerDown}
      onContextMenu={onContextMenu}
      onDragStart={onDragStart}
      style={{
        position: "absolute",
        left: 0, top: 0,
        width:  `${cw}px`,
        height: `${ch}px`,
        transformOrigin: `${cw / 2}px ${ry}px`,
        transform: `translate3d(${cw / -2}px, ${-ry}px, 0) rotate(0rad)`,
        willChange: "transform",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
        touchAction: "pan-y",
        cursor: "grab",
        draggable: false,
        zIndex: 10,
      }}
    >
      <div style={{
        width: "100%", height: "100%",
        background: "#f2efe9",
        borderRadius: "14px",
        boxShadow: "0 10px 36px rgba(0,0,0,0.44), 0 2px 8px rgba(0,0,0,0.26)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}>
        {/* Top bar */}
        <div style={{ background: "#7c3aed", height: "50px", flexShrink: 0, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: "30px", height: "14px", background: "#f2efe9", borderRadius: "0 0 8px 8px" }} />
          <div style={{ position: "absolute", top: `${ry - 4}px`, left: "50%", transform: "translateX(-50%)", width: "16px", height: "16px", borderRadius: "50%", border: "2.5px solid #c9a84c", background: "rgba(201,168,76,0.08)", zIndex: 2 }} />
          <span style={{ fontFamily: "var(--font-heading),sans-serif", fontSize: "10px", color: "rgba(255,255,255,0.6)", letterSpacing: "0.2em", marginTop: "16px" }}>
            PORTFOLIO • ID
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: "12px 14px 10px", flex: 1, display: "flex", flexDirection: "column", gap: "8px", minHeight: 0 }}>
          <div style={{ width: "100%", aspectRatio: "4/5", maxHeight: "156px", borderRadius: "8px", overflow: "hidden", background: "#2a1f42", flexShrink: 0 }}>
            <img
              src="/kartik.PNG"
              alt="Kartik Maru"
              draggable="false"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 60%", display: "block" }}
            />
          </div>

          <div style={{ flexShrink: 0 }}>
            <p style={{ fontFamily: "var(--font-heading),sans-serif", fontSize: "16px", fontWeight: 700, color: "#1a0f2e", margin: 0, lineHeight: 1.2 }}>Kartik Maru</p>
            <p style={{ fontFamily: "var(--font-body),sans-serif", fontSize: "10px", color: "#7c3aed", fontWeight: 600, letterSpacing: "0.07em", margin: "3px 0 0" }}>Full Stack Developer</p>
            <p style={{ fontFamily: "var(--font-mono,monospace)", fontSize: "8px", color: "rgba(80,60,110,0.55)", margin: "3px 0 0" }}>ID 0001 · Jaipur, India</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "5px", flexShrink: 0 }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 5px rgba(34,197,94,0.7)", display: "inline-block", flexShrink: 0 }} />
            <span style={{ fontFamily: "var(--font-mono,monospace)", fontSize: "8px", color: "#16a34a", fontWeight: 600, letterSpacing: "0.08em" }}>OPEN TO WORK</span>
          </div>

          <div style={{ marginTop: "auto", flexShrink: 0 }}>
            <svg width="100%" height="26" viewBox="0 0 200 26" aria-hidden="true" style={{ display: "block" }}>
              {Array.from({ length: 38 }, (_, i) => {
                const x = 4 + i * 5.1, bh = 14 + (i % 3 === 0 ? 8 : i % 2 === 0 ? 4 : 0), bw = i % 4 === 0 ? 2.5 : i % 3 === 0 ? 1.5 : 2;
                return <rect key={i} x={x} y={26 - bh} width={bw} height={bh} fill="#2a1f42" opacity="0.65" />;
              })}
            </svg>
            <p style={{ fontFamily: "var(--font-mono,monospace)", fontSize: "6px", color: "rgba(80,60,110,0.4)", textAlign: "center", letterSpacing: "0.14em", marginTop: "2px" }}>KM-MERN-2024-0001</p>
          </div>
        </div>

        <div style={{ height: "5px", background: "linear-gradient(90deg,#7c3aed,#a855f7)", flexShrink: 0 }} />
      </div>
    </div>
  );
}

// ─── BadgeZone ────────────────────────────────────────────────────────────────
// scale: multiplier for card size + strap length (0.65 on mobile)
function BadgeZone({ introDone, scale = 1 }) {
  // Scaled geometry
  const cw = CARD_W_D * scale;
  const ch = CARD_H_D * scale;
  const ry = RING_Y_D * scale;
  const strapRest = STRAP_REST * scale;
  const cardArm   = CARD_ARM   * scale;

  const zoneRef   = useRef(null);
  const strapRef  = useRef(null);
  const cardRef   = useRef(null);
  const physRef   = useRef(null);
  const rafRef    = useRef(null);
  const tLastRef  = useRef(null);
  const rmRef     = useRef(false);

  const zoneRectRef = useRef({ left: 0, top: 0, width: 300, height: 620 });

  const grabbedRef = useRef(false);
  const ptrIdRef   = useRef(-1);
  const ptrPosRef  = useRef({ x: 0, y: 0 });

  const [grabActive, setGrabActive] = useState(false);
  const [showHint, setShowHint]     = useState(true);
  const hintFiredRef = useRef(false);

  const dblRef = useRef({ phase: "idle", x: 0, y: 0, t: 0, pid: -1 });

  useEffect(() => {
    rmRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (physRef.current) physRef.current.setReduced(rmRef.current);
  }, []);

  // ── Setup physics ──────────────────────────────────────────────────────────
  const setup = useCallback(() => {
    const zone = zoneRef.current;
    if (!zone) return;
    const r = zone.getBoundingClientRect();
    zoneRectRef.current = r;
    const ax = r.width / 2, ay = 0;
    if (!physRef.current) {
      physRef.current = new LanyardPhysics(ax, ay, strapRest, cardArm);
      physRef.current.setReduced(rmRef.current);
    } else {
      physRef.current.reset(ax, ay, strapRest, cardArm);
    }
  }, [strapRest, cardArm]);

  // ── rAF loop ───────────────────────────────────────────────────────────────
  const loop = useCallback((t) => {
    const phys  = physRef.current;
    const strap = strapRef.current;
    const card  = cardRef.current;
    if (!phys || !strap || !card) {
      rafRef.current = requestAnimationFrame(loop);
      return;
    }

    const dt = tLastRef.current != null ? Math.min(t - tLastRef.current, 33) : 16;
    tLastRef.current = t;

    if (grabbedRef.current) {
      const p = ptrPosRef.current;
      phys.moveTarget(p.x, p.y);
    }

    if (!rmRef.current) phys.update(dt);

    const zr = zoneRectRef.current;
    const ax = zr.width / 2;

    if (rmRef.current) {
      const sw = STRAP_BASE_W * scale;
      strap.style.width  = `${sw}px`;
      strap.style.height = `${strapRest + 24}px`;
      strap.style.left   = `${ax - sw / 2}px`;
      strap.style.top    = "0px";
      strap.style.transform = "rotate(0rad)";
      card.style.transform  = `translate3d(${ax - cw / 2}px,${strapRest + 24 - ry}px,0) rotate(0.02rad)`;
    } else {
      const phi = phys.phi;
      const len = Math.max(phys.strapLen, 4);
      const sr  = phys.stretchRatio;
      const sw  = Math.max(6 * scale, (STRAP_BASE_W * scale) / Math.sqrt(sr));

      strap.style.width  = `${sw}px`;
      strap.style.height = `${len}px`;
      strap.style.left   = `${ax - sw / 2}px`;
      strap.style.top    = "0px";
      strap.style.transform = `rotate(${-phi}rad)`;

      const px = phys.pivotX, py = phys.pivotY;
      card.style.transform = `translate3d(${px - cw / 2}px,${py - ry}px,0) rotate(${-phi}rad)`;
    }

    if (!phys.settled || grabbedRef.current) {
      rafRef.current = requestAnimationFrame(loop);
    } else {
      rafRef.current = null; tLastRef.current = null;
    }
  }, [scale, cw, ry, strapRest]);

  const startLoop = useCallback(() => {
    if (rafRef.current) return;
    tLastRef.current = null;
    rafRef.current = requestAnimationFrame(loop);
  }, [loop]);

  // ── Grab / release ─────────────────────────────────────────────────────────
  const doGrab = useCallback((pid, clientX, clientY) => {
    const r  = zoneRectRef.current;
    const lx = clientX - r.left;
    const ly = clientY - r.top;

    ptrIdRef.current   = pid;
    ptrPosRef.current  = { x: lx, y: ly };
    grabbedRef.current = true;
    setGrabActive(true);

    if (cardRef.current) { cardRef.current.style.touchAction = "none"; cardRef.current.style.cursor = "grabbing"; }
    if (!hintFiredRef.current) { hintFiredRef.current = true; setShowHint(false); }
    if (physRef.current) physRef.current.grab(lx, ly);
    startLoop();
  }, [startLoop]);

  const doRelease = useCallback(() => {
    if (!grabbedRef.current) return;
    grabbedRef.current = false;
    ptrIdRef.current   = -1;
    setGrabActive(false);
    dblRef.current = { phase: "idle", x: 0, y: 0, t: 0, pid: -1 };
    if (cardRef.current) { cardRef.current.style.touchAction = "pan-y"; cardRef.current.style.cursor = "grab"; }
    if (physRef.current) physRef.current.release();
    startLoop();
  }, [startLoop]);

  // ── Pointer handlers ────────────────────────────────────────────────────────
  const onPointerDown = useCallback((e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();

    const r   = zoneRectRef.current;
    const lx  = e.clientX - r.left;
    const ly  = e.clientY - r.top;
    const now = performance.now();

    if (!REQUIRE_DOUBLE_PRESS_TO_GRAB) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      doGrab(e.pointerId, e.clientX, e.clientY);
      return;
    }

    const ds = dblRef.current;
    if (ds.phase === "idle") {
      ds.phase = "armed"; ds.x = lx; ds.y = ly; ds.t = now; ds.pid = e.pointerId;
      setTimeout(() => { if (dblRef.current.phase === "armed" && dblRef.current.pid === e.pointerId) dblRef.current.phase = "idle"; }, DBL_MS);
    } else if (ds.phase === "armed") {
      const dtMs = now - ds.t;
      const dist = Math.hypot(lx - ds.x, ly - ds.y);
      if (dtMs <= DBL_MS && dist <= DBL_PX) {
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
        doGrab(e.pointerId, e.clientX, e.clientY);
      } else {
        ds.phase = "armed"; ds.x = lx; ds.y = ly; ds.t = now; ds.pid = e.pointerId;
        setTimeout(() => { if (dblRef.current.phase === "armed" && dblRef.current.pid === e.pointerId) dblRef.current.phase = "idle"; }, DBL_MS);
      }
    }
  }, [doGrab]);

  const onPointerMove = useCallback((e) => {
    if (!grabbedRef.current || e.pointerId !== ptrIdRef.current) return;
    const r = zoneRectRef.current;
    ptrPosRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (e.pointerType === "mouse" && e.buttons === 0) doRelease();
  }, [doRelease]);

  const onPointerUp     = useCallback((e) => { if (e.pointerId === ptrIdRef.current) { try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {} doRelease(); } }, [doRelease]);
  const onPointerCancel = useCallback((e) => { if (e.pointerId === ptrIdRef.current) doRelease(); }, [doRelease]);
  const onLostCapture   = useCallback(() => { doRelease(); }, [doRelease]);

  useEffect(() => {
    const onBlur = () => doRelease();
    const onVis  = () => { if (document.hidden && grabbedRef.current) doRelease(); };
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVis);
    return () => { window.removeEventListener("blur", onBlur); document.removeEventListener("visibilitychange", onVis); };
  }, [doRelease]);

  // ── Mount / resize ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!introDone) return;
    setup();
    startLoop();

    const ro = new ResizeObserver(() => { setup(); startLoop(); });
    if (zoneRef.current) ro.observe(zoneRef.current);

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) startLoop();
      else if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    }, { threshold: 0.05 });
    if (zoneRef.current) io.observe(zoneRef.current);

    const onVis2 = () => {
      if (!document.hidden) startLoop();
      else if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    };
    document.addEventListener("visibilitychange", onVis2);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis2);
    };
  }, [introDone, setup, startLoop]);

  const zoneH = strapRest + ch + 80;

  return (
    <div
      ref={zoneRef}
      style={{
        position: "relative",
        width: "100%",
        height: `${zoneH}px`,
        userSelect: "none",
        WebkitUserSelect: "none",
        touchAction: grabActive ? "none" : "pan-y",
      }}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onLostPointerCapture={onLostCapture}
    >
      {/* Strap */}
      <div
        ref={strapRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0, top: 0,
          width: `${STRAP_BASE_W * scale}px`,
          height: `${strapRest}px`,
          transformOrigin: "50% 0",
          background: "#a855f7",
          borderRadius: "9999px",
          pointerEvents: "none",
          zIndex: 1,
          willChange: "transform, width, height",
        }}
      >
        <div style={{
          position: "absolute",
          left: "50%", transform: "translateX(-50%)",
          top: "6px", bottom: "6px",
          width: "2px",
          background: "repeating-linear-gradient(to bottom, rgba(200,160,255,0.35) 0 5px, transparent 5px 12px)",
          borderRadius: "1px",
        }} />
      </div>

      {/* Card */}
      <IdCard
        cardRef={cardRef}
        onPointerDown={onPointerDown}
        onContextMenu={e => e.preventDefault()}
        onDragStart={e => e.preventDefault()}
        cw={cw} ch={ch} ry={ry}
      />

      {/* Hint chip */}
      {showHint && introDone && !grabActive && (
        <div aria-hidden="true" style={{
          position: "absolute", bottom: "8px", left: "50%",
          transform: "translateX(-50%)",
          display: "flex", alignItems: "center", gap: "5px",
          background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.25)",
          borderRadius: "9999px", padding: "5px 12px",
          fontSize: "10px", color: "rgba(196,181,253,0.7)",
          fontFamily: "var(--font-body),sans-serif",
          pointerEvents: "none", whiteSpace: "nowrap",
        }}>
          <span>✌️</span>
          {REQUIRE_DOUBLE_PRESS_TO_GRAB ? "Double-click and drag" : "Hold and drag"}
        </div>
      )}
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
export default function Hero() {
  const [introDone, setIntroDone] = useState(false);
  const [navH, setNavH] = useState(64);

  useEffect(() => {
    const nav = document.querySelector("nav");
    if (!nav) return;
    const measure = () => setNavH(nav.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!document.documentElement.classList.contains("intro-pending")) {
      setIntroDone(true); return;
    }
    function onDone() { setIntroDone(true); }
    document.addEventListener("intro:done", onDone, { once: true });
    return () => document.removeEventListener("intro:done", onDone);
  }, []);

  return (
    <section
      id="home"
      style={{ minHeight: "100svh", position: "relative", overflow: "visible" }}
      className="flex items-center justify-center"
    >
      {/* Background blobs */}
      <motion.div className="absolute top-20 left-10 w-72 h-72 bg-purple-700/15 rounded-full blur-3xl pointer-events-none"
        animate={introDone ? { scale:[1,1.18,1], opacity:[0.15,0.28,0.15] } : { scale:1, opacity:0 }}
        transition={{ duration:7, repeat:Infinity, ease:"easeInOut" }} />
      <motion.div className="absolute bottom-20 right-10 w-80 h-80 bg-indigo-700/10 rounded-full blur-3xl pointer-events-none"
        animate={introDone ? { scale:[1,1.12,1], opacity:[0.1,0.2,0.1] } : { scale:1, opacity:0 }}
        transition={{ duration:9, repeat:Infinity, ease:"easeInOut", delay:2 }} />

      <div className="max-w-7xl mx-auto px-6 py-16 sm:py-24 w-full flex flex-col lg:flex-row items-start gap-8 lg:gap-16">

        {/* Left: text */}
        <div className="flex-1 text-center lg:text-left pt-4">
          <motion.p initial={{ opacity:0,y:16 }} animate={introDone ? { opacity:1,y:0 } : { opacity:0,y:16 }} transition={{ duration:0.5 }}
            style={{ fontFamily:"var(--font-serif),'Instrument Serif',Georgia,serif", fontSize:"clamp(2.8rem,6vw,4.2rem)", fontStyle:"italic", fontWeight:400, color:"#fff", lineHeight:1.1, marginBottom:"20px" }}>
            Hello.
          </motion.p>

          <motion.h1 initial={{ opacity:0,y:16 }} animate={introDone ? { opacity:1,y:0 } : { opacity:0,y:16 }} transition={{ duration:0.55,delay:0.08 }}
            style={{ fontFamily:"var(--font-heading),sans-serif", fontSize:"clamp(1.6rem,3.5vw,2.4rem)", fontWeight:700, color:"#fff", lineHeight:1.25, marginBottom:"16px", letterSpacing:"-0.02em" }}>
            I&apos;m Kartik, a full stack developer
            <br />
            <span style={{ color:"#a855f7" }}>building clean, fast web apps</span>
            {" "}with the MERN stack.
          </motion.h1>

          <motion.p initial={{ opacity:0,y:16 }} animate={introDone ? { opacity:1,y:0 } : { opacity:0,y:16 }} transition={{ duration:0.5,delay:0.16 }}
            style={{ color:"rgba(156,163,175,0.9)", fontSize:"clamp(0.95rem,1.8vw,1.05rem)", lineHeight:1.7, maxWidth:"480px", marginBottom:"32px" }}
            className="mx-auto lg:mx-0">
            10 months of hands-on experience turning ideas into production-ready
            applications. Let&apos;s build something together.
          </motion.p>

          <motion.div initial={{ opacity:0,y:16 }} animate={introDone ? { opacity:1,y:0 } : { opacity:0,y:16 }} transition={{ duration:0.5,delay:0.24 }}
            className="flex flex-wrap gap-4 justify-center lg:justify-start mb-8">
            <a href="#projects" style={{ background:"#7c3aed", color:"#fff", padding:"12px 28px", borderRadius:"9999px", fontWeight:600, fontSize:"15px", textDecoration:"none", display:"inline-block", transition:"background 200ms ease,transform 150ms ease" }}
              onMouseEnter={e=>{ e.currentTarget.style.background="#6d28d9"; e.currentTarget.style.transform="translateY(-1px)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.background="#7c3aed"; e.currentTarget.style.transform="none"; }}>
              View My Work
            </a>
            <a href="/resume.pdf" download="Kartik_Maru_Resume.pdf" style={{ color:"#a855f7", fontSize:"15px", fontWeight:600, textDecoration:"underline", textDecorationColor:"rgba(168,85,247,0.5)", textUnderlineOffset:"4px", padding:"12px 4px", display:"inline-flex", alignItems:"center", gap:"6px", transition:"color 200ms ease,text-decoration-color 200ms ease" }}
              onMouseEnter={e=>{ e.currentTarget.style.color="#c084fc"; e.currentTarget.style.textDecorationColor="#c084fc"; }}
              onMouseLeave={e=>{ e.currentTarget.style.color="#a855f7"; e.currentTarget.style.textDecorationColor="rgba(168,85,247,0.5)"; }}>
              <svg style={{ width:"15px", height:"15px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
              Download CV
            </a>
          </motion.div>

          <motion.div initial={{ opacity:0,y:12 }} animate={introDone ? { opacity:1,y:0 } : { opacity:0,y:12 }} transition={{ duration:0.5,delay:0.32 }}
            className="flex gap-3 justify-center lg:justify-start">
            {[
              { href:"https://github.com/", label:"GitHub", d:"M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" },
              { href:"https://www.linkedin.com/in/kartik-maru-263408293/", label:"LinkedIn", d:"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
            ].map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                style={{ width:"36px", height:"36px", borderRadius:"50%", border:"1px solid rgba(107,114,128,0.4)", display:"flex", alignItems:"center", justifyContent:"center", color:"rgba(156,163,175,0.7)", transition:"color 200ms ease,border-color 200ms ease,background 200ms ease" }}
                onMouseEnter={e=>{ e.currentTarget.style.color="#a855f7"; e.currentTarget.style.borderColor="rgba(168,85,247,0.6)"; e.currentTarget.style.background="rgba(168,85,247,0.08)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.color="rgba(156,163,175,0.7)"; e.currentTarget.style.borderColor="rgba(107,114,128,0.4)"; e.currentTarget.style.background="transparent"; }}>
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d={s.d} /></svg>
              </a>
            ))}
            <a href="mailto:kartikmaru2001@gmail.com" aria-label="Email"
              style={{ width:"36px", height:"36px", borderRadius:"50%", border:"1px solid rgba(107,114,128,0.4)", display:"flex", alignItems:"center", justifyContent:"center", color:"rgba(156,163,175,0.7)", transition:"color 200ms ease,border-color 200ms ease,background 200ms ease" }}
              onMouseEnter={e=>{ e.currentTarget.style.color="#a855f7"; e.currentTarget.style.borderColor="rgba(168,85,247,0.6)"; e.currentTarget.style.background="rgba(168,85,247,0.08)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.color="rgba(156,163,175,0.7)"; e.currentTarget.style.borderColor="rgba(107,114,128,0.4)"; e.currentTarget.style.background="transparent"; }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </a>
          </motion.div>
        </div>

        {/* Desktop: badge zone pinned to right, top at navbar bottom */}
        <motion.div
          className="flex-shrink-0 hidden lg:block"
          style={{
            width: "clamp(260px, 34vw, 360px)",
            position: "absolute",
            top: `${navH}px`,
            right: "max(24px, calc((100vw - 1280px)/2 + 24px))",
            zIndex: 10,
          }}
          initial={{ opacity:0 }}
          animate={introDone ? { opacity:1 } : { opacity:0 }}
          transition={{ duration:0.6, delay:0.15 }}
        >
          <BadgeZone introDone={introDone} scale={1} />
        </motion.div>
      </div>

      {/* Scroll hint — desktop only */}
      <motion.div initial={{ opacity:0 }} animate={introDone ? { opacity:1 } : { opacity:0 }} transition={{ delay:1.2 }}
        className="hidden lg:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-1 text-gray-600 text-xs pointer-events-none">
        <span>Scroll Down</span>
        <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </motion.div>
    </section>
  );
}
