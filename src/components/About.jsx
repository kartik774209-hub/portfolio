"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Layers, Puzzle, MonitorSmartphone, Zap } from "lucide-react";
import AnimateOnScroll from "./AnimateOnScroll";

// ─── Shared tilt hook ─────────────────────────────────────────────────────────
// Returns { ref, hovered, tiltStyle, handlers }
// rotateX/Y max: passed as argument (degrees)
function useTilt({ max = 10, spring = { stiffness: 200, damping: 20 }, disabled = false } = {}) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(0); // −0.5 … +0.5
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, spring);
  const smoothY = useSpring(rawY, spring);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-max, max]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [max, -max]);

  const onMouseMove = useCallback((e) => {
    if (disabled) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
    // CSS variables for the radial glare (0–100 range)
    el.style.setProperty("--mx", `${(nx + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(ny + 0.5) * 100}%`);
  }, [disabled, rawX, rawY]);

  const onMouseEnter = useCallback(() => setHovered(true), []);

  const onMouseLeave = useCallback(() => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  const tiltStyle = disabled
    ? {}
    : { rotateX, rotateY, transformStyle: "preserve-3d" };

  return {
    ref,
    hovered,
    tiltStyle,
    handlers: { onMouseMove, onMouseEnter, onMouseLeave },
  };
}

// ─── Feature card data ────────────────────────────────────────────────────────
const highlights = [
  {
    Icon: Layers,
    title: "MERN Stack",
    desc: "Building full-stack apps with MongoDB, Express, React & Node.js",
    iconBg: "bg-purple-500/15",
    iconColor: "text-purple-400",
    accentRgb: "168,85,247",
    accentHex: "#a855f7",
    backBorderColor: "rgba(168,85,247,0.6)",
  },
  {
    Icon: Puzzle,
    title: "Problem Solver",
    desc: "Love tackling complex challenges with clean, efficient solutions",
    iconBg: "bg-pink-500/15",
    iconColor: "text-pink-400",
    accentRgb: "236,72,153",
    accentHex: "#ec4899",
    backBorderColor: "rgba(236,72,153,0.6)",
  },
  {
    Icon: MonitorSmartphone,
    title: "Responsive Design",
    desc: "Crafting pixel-perfect UIs that work on every device",
    iconBg: "bg-blue-500/15",
    iconColor: "text-blue-400",
    accentRgb: "59,130,246",
    accentHex: "#3b82f6",
    backBorderColor: "rgba(59,130,246,0.6)",
  },
  {
    Icon: Zap,
    title: "Performance",
    desc: "Optimizing apps for speed, scalability and great UX",
    iconBg: "bg-amber-500/15",
    iconColor: "text-amber-400",
    accentRgb: "245,158,11",
    accentHex: "#f59e0b",
    backBorderColor: "rgba(245,158,11,0.6)",
  },
];

// ─── TiltCard ─────────────────────────────────────────────────────────────────
function TiltCard({ item, index, disabled }) {
  const { ref, hovered, tiltStyle, handlers } = useTilt({ max: 10, disabled });

  const hoverShadow = hovered
    ? `0 0 30px rgba(${item.accentRgb},0.35), 0 0 60px rgba(${item.accentRgb},0.15)`
    : "none";

  return (
    // Stagger fade-in wrapper
    <motion.div
      initial={disabled ? false : { opacity: 0, y: 32 }}
      whileInView={disabled ? false : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      // perspective lives here — outside the preserve-3d element
      style={{ perspective: "800px" }}
      className="relative"
    >
      {/* The card */}
      <motion.div
        ref={ref}
        {...handlers}
        style={{
          ...tiltStyle,
          boxShadow: hoverShadow,
          borderColor: hovered ? item.accentHex : "rgba(55,65,81,0.5)",
          // translateY lift + slight scale — no fixed rotateX/Y, those come from useTilt
          y: hovered && !disabled ? -6 : 0,
          scale: hovered && !disabled ? 1.02 : 1,
          transition: "box-shadow 300ms ease-out, border-color 300ms ease-out",
          position: "relative",
          zIndex: 1,
          // expose CSS vars for glare (--mx --my set in onMouseMove)
        }}
        transition={{ y: { type: "spring", stiffness: 260, damping: 22 }, scale: { type: "spring", stiffness: 260, damping: 22 } }}
        className="bg-gray-800/50 border rounded-2xl p-6 h-full overflow-hidden"
      >
        {/* Cursor-following radial glare */}
        {hovered && !disabled && (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "1rem",
              background: `radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(${item.accentRgb},0.12) 0%, transparent 65%)`,
              pointerEvents: "none",
              zIndex: 0,
              transform: "translateZ(0)",
            }}
          />
        )}

        {/* Icon box — translateZ(40px) */}
        <div
          className={`relative w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center mb-4`}
          style={{
            transform: "translateZ(40px)",
            filter: hovered ? `drop-shadow(0 0 6px rgba(${item.accentRgb},0.7))` : "none",
            transition: "filter 300ms ease",
            zIndex: 2,
          }}
        >
          <item.Icon size={22} strokeWidth={1.75} className={item.iconColor} />
        </div>

        {/* Title — translateZ(25px) */}
        <h4
          className="text-white font-semibold mb-1"
          style={{ transform: "translateZ(25px)", position: "relative", zIndex: 2 }}
        >
          {item.title}
        </h4>

        {/* Description — translateZ(15px) */}
        <p
          className="text-gray-400 text-sm leading-relaxed"
          style={{ transform: "translateZ(15px)", position: "relative", zIndex: 2 }}
        >
          {item.desc}
        </p>
      </motion.div>
    </motion.div>
  );
}

// ─── 3D tilt photo card ───────────────────────────────────────────────────────
// Uses the same useTilt hook (max 12°, slightly softer spring)
function TiltPhotoCard({ prefersReducedMotion, isMobile }) {
  const disabled = prefersReducedMotion || isMobile;
  const { ref, hovered, tiltStyle, handlers } = useTilt({
    max: 12,
    spring: { stiffness: 180, damping: 24, mass: 0.6 },
    disabled,
  });

  return (
    <div style={{ perspective: "900px" }} className="relative flex-shrink-0">
      {/* Blurred glow behind card */}
      <div
        className="absolute inset-0 rounded-2xl -z-10 scale-110 blur-3xl"
        style={{ background: "radial-gradient(ellipse at center, rgba(139,92,246,0.25) 0%, transparent 70%)" }}
      />

      {/* Back border layer — reveals on hover */}
      <div
        className="absolute inset-0 rounded-2xl border border-purple-700/80 -z-10"
        style={{
          transform: hovered && !disabled
            ? "translate(14px, 14px)"
            : "translate(10px, 10px)",
          opacity: hovered && !disabled ? 1 : 0,
          scale: hovered && !disabled ? "1" : "0.95",
          transition: "transform 300ms ease, opacity 300ms ease, scale 300ms ease",
        }}
      />

      {/* The card itself */}
      <motion.div
        ref={ref}
        style={tiltStyle}
        {...handlers}
        className="relative w-56 h-56 md:w-72 md:h-72"
      >
        {/* Gradient border frame */}
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500 via-blue-500 to-violet-600 p-[3px] shadow-2xl shadow-purple-500/25"
          style={{ transform: "translateZ(0px)" }}
        >
          <div className="w-full h-full rounded-2xl overflow-hidden bg-gray-900">
            <img
              src="/kartik.PNG"
              alt="Kartik Maru"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {/* Back border inside 3D scene */}
        <div
          className="absolute rounded-2xl border-[1.5px] border-purple-700"
          style={{
            inset: "-4px",
            transform: "translateZ(-40px)",
            opacity: hovered && !disabled ? 0.7 : 0,
            transition: "opacity 300ms ease",
          }}
        />

        {/* Purple dot top-right */}
        <div
          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-purple-500 shadow-lg shadow-purple-500/50"
          style={{ transform: "translateZ(90px)" }}
        />

        {/* Blue dot bottom-left */}
        <div
          className="absolute -bottom-2 -left-2 w-3 h-3 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"
          style={{ transform: "translateZ(20px)" }}
        />

        {/* Badge bottom-right */}
        <div
          className="absolute -bottom-5 -right-5 bg-purple-600 text-white rounded-xl px-4 py-2 text-center shadow-xl shadow-purple-500/30"
          style={{ transform: "translateZ(60px)" }}
        >
          <div className="text-xl font-bold">10</div>
          <div className="text-xs whitespace-nowrap">Months of Working</div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main About section ───────────────────────────────────────────────────────
export default function About() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionMq.matches);

    const sizeMq = window.matchMedia("(max-width: 767px)");
    setIsMobile(sizeMq.matches);

    const handleSize = () => setIsMobile(sizeMq.matches);
    sizeMq.addEventListener("change", handleSize);
    return () => sizeMq.removeEventListener("change", handleSize);
  }, []);

  const cardDisabled = prefersReducedMotion || isMobile;

  return (
    <section id="about" className="pt-16 pb-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/8 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}
        <AnimateOnScroll direction="up" className="text-center mb-10">
          <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-2">About Me</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">Who I Am</h2>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            A passionate developer on a mission to build impactful digital experiences
          </p>
        </AnimateOnScroll>

        {/* Photo + content row */}
        <div className="flex flex-col lg:flex-row gap-14 items-center">

          <AnimateOnScroll direction="right" delay={0.1} className="flex-shrink-0 relative">
            <TiltPhotoCard
              prefersReducedMotion={prefersReducedMotion}
              isMobile={isMobile}
            />
          </AnimateOnScroll>

          <AnimateOnScroll direction="left" delay={0.15} className="flex-1">
            <h3 className="text-2xl font-bold text-white mb-1">Kartik Maru</h3>
            <p className="text-purple-400 font-medium mb-4">MERN Full Stack Developer</p>
            <p className="text-gray-400 leading-relaxed mb-6">
              Hey! I&apos;m Kartik, a MERN Stack Developer from India. I completed my BCA from
              Modi Institute of Management and Technology and discovered my passion for web
              development — putting in 10 months of dedicated working experience to master the MERN stack
              and modern technologies like Next.js, Redux Toolkit, and JWT authentication.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
              {[
                ["NAME",     "Kartik Maru"],
                ["ROLE",     "Full Stack Developer"],
                ["LOCATION", "India"],
                ["STATUS",   "Available for Work"],
              ].map(([label, value]) => (
                <div key={label}>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">{label}</span>
                  <p className="text-white font-medium">{value}</p>
                </div>
              ))}
            </div>

            <a
              href="#contact"
              className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-full font-medium transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25"
            >
              Let&apos;s Talk 🚀
            </a>
          </AnimateOnScroll>
        </div>

        {/* Feature cards grid — hidden on mobile, visible md and above */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {highlights.map((item, i) => (
            <TiltCard
              key={item.title}
              item={item}
              index={i}
              disabled={cardDisabled}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
