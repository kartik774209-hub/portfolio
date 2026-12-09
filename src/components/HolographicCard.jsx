"use client";
import { useRef, useState, useCallback, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import Image from "next/image";

export default function HolographicCard() {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
  }, []);

  // Raw mouse position (0–1)
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);

  // Spring-smoothed
  const springConfig = { stiffness: 200, damping: 28, mass: 0.6 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);

  // 3D tilt ±12°
  const rotateY = useTransform(smoothX, [0, 1], [-12, 12]);
  const rotateX = useTransform(smoothY, [0, 1], [12, -12]);

  // Glare position (0–100%)
  const glareX = useTransform(smoothX, [0, 1], [0, 100]);
  const glareY = useTransform(smoothY, [0, 1], [0, 100]);

  // Glare as a motion template — soft, 15% max opacity
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 30%, transparent 65%)`;

  // Hue shift driven by horizontal mouse — subtle rainbow foil
  const hueRotate = useTransform(smoothX, [0, 1], [0, 200]);

  // Rainbow opacity: very low at rest, modest on hover — photo stays dominant
  const rainbowOpacity = useTransform([smoothX, smoothY], ([x, y]) => {
    const dist = Math.sqrt(Math.pow(x - 0.5, 2) + Math.pow(y - 0.5, 2));
    return isHovered ? Math.min(0.18, dist * 0.4 + 0.06) : 0.06;
  });

  // Filter string for rainbow overlay
  const rainbowFilter = useMotionTemplate`hue-rotate(${hueRotate}deg) saturate(1.1)`;

  const handleMouseMove = useCallback(
    (e) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      rawX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
      rawY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
    },
    [rawX, rawY]
  );

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    rawX.set(0.5);
    rawY.set(0.5);
  }, [rawX, rawY]);

  return (
    // Outer wrapper — idle float
    <motion.div
      animate={prefersReducedMotion ? {} : { y: [0, -8, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      style={{ perspective: "1100px" }}
      className="relative select-none"
    >
      {/* Ambient glow — layered for depth */}
      {/* Outer spread layer */}
      <motion.div
        className="absolute rounded-[32px] pointer-events-none -z-10"
        animate={{ opacity: isHovered ? 1 : 0.6 }}
        transition={{ duration: 0.5 }}
        style={{
          inset: "-28px",
          background:
            "radial-gradient(ellipse 100% 80% at 50% 65%, rgba(109,40,217,0.38) 0%, rgba(34,211,238,0.10) 45%, transparent 75%)",
          filter: "blur(36px)",
        }}
      />
      {/* Inner sharp glow — tighter purple core */}
      <motion.div
        className="absolute rounded-[28px] pointer-events-none -z-10"
        animate={{ opacity: isHovered ? 1 : 0.5 }}
        transition={{ duration: 0.4 }}
        style={{
          inset: "-12px",
          background:
            "radial-gradient(ellipse 85% 70% at 50% 60%, rgba(139,92,246,0.45) 0%, rgba(59,130,246,0.22) 40%, transparent 70%)",
          filter: "blur(18px)",
        }}
      />
      {/* Cyan accent bottom-edge glow */}
      <motion.div
        className="absolute pointer-events-none -z-10"
        animate={{ opacity: isHovered ? 0.7 : 0.25 }}
        transition={{ duration: 0.5 }}
        style={{
          inset: "-8px -8px -20px -8px",
          borderRadius: "0 0 36px 36px",
          background:
            "radial-gradient(ellipse 70% 40% at 50% 100%, rgba(34,211,238,0.22) 0%, transparent 70%)",
          filter: "blur(14px)",
        }}
      />

      {/* Card */}
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        animate={{ scale: isHovered ? 1.025 : 1 }}
        transition={{ scale: { type: "spring", stiffness: 280, damping: 26 } }}
        className="relative w-[270px] sm:w-[310px] lg:w-[330px] overflow-hidden rounded-[22px] cursor-pointer"
        style={{
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
          aspectRatio: "3/4",
          // Thin elegant border
          boxShadow:
            "inset 0 0 0 1px rgba(148,117,250,0.35), 0 0 0 1px rgba(71,133,245,0.18), 0 12px 48px rgba(109,40,217,0.2), 0 4px 12px rgba(0,0,0,0.5)",
        }}
      >
        {/* ── Profile photo ── */}
        <div className="absolute inset-0">
          <Image
            src="/kartik.PNG"
            alt="Kartik Maru"
            fill
            className="object-cover object-top"
            sizes="(max-width: 640px) 270px, (max-width: 1024px) 310px, 330px"
            priority
          />
          {/* Bottom vignette — enough to read name */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(8,4,24,0.92) 0%, rgba(8,4,24,0.45) 28%, rgba(8,4,24,0.08) 55%, transparent 100%)",
            }}
          />
          {/* Top micro-vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(8,4,24,0.3) 0%, transparent 20%)",
            }}
          />
        </div>

        {/* ── Holographic foil overlay — very subtle ── */}
        <motion.div
          className="absolute inset-0 z-10 pointer-events-none rounded-[22px]"
          style={{
            background:
              "linear-gradient(135deg, rgba(139,92,246,0.6) 0%, rgba(96,165,250,0.5) 25%, rgba(34,211,238,0.4) 45%, rgba(167,139,250,0.5) 65%, rgba(139,92,246,0.6) 100%)",
            mixBlendMode: "color-dodge",
            opacity: rainbowOpacity,
            filter: rainbowFilter,
          }}
        />

        {/* ── Foil micro-texture ── */}
        <div
          className="absolute inset-0 z-10 pointer-events-none rounded-[22px]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(60deg, transparent, transparent 3px, rgba(255,255,255,0.015) 3px, rgba(255,255,255,0.015) 6px)",
            mixBlendMode: "overlay",
            opacity: 0.6,
          }}
        />

        {/* ── Mouse glare — soft radial light ── */}
        <motion.div
          className="absolute inset-0 z-20 pointer-events-none rounded-[22px]"
          style={{
            background: glareBg,
            opacity: isHovered ? 1 : 0,
            transition: "opacity 0.35s ease",
          }}
        />

        {/* ── Edge shimmer on hover — very muted ── */}
        <motion.div
          className="absolute inset-0 z-20 pointer-events-none rounded-[22px]"
          animate={{
            background: isHovered
              ? [
                  "linear-gradient(0deg, rgba(109,40,217,0.18) 0%, transparent 18%, transparent 82%, rgba(37,99,235,0.18) 100%)",
                  "linear-gradient(90deg, rgba(109,40,217,0.18) 0%, transparent 18%, transparent 82%, rgba(109,40,217,0.18) 100%)",
                  "linear-gradient(180deg, rgba(37,99,235,0.18) 0%, transparent 18%, transparent 82%, rgba(109,40,217,0.18) 100%)",
                  "linear-gradient(270deg, rgba(109,40,217,0.18) 0%, transparent 18%, transparent 82%, rgba(37,99,235,0.18) 100%)",
                  "linear-gradient(360deg, rgba(109,40,217,0.18) 0%, transparent 18%, transparent 82%, rgba(37,99,235,0.18) 100%)",
                ]
              : "linear-gradient(0deg, transparent, transparent)",
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          style={{ mixBlendMode: "screen" }}
        />

        {/* ── Username — only text on the card ── */}
        <div className="absolute bottom-0 left-0 right-0 z-30 flex justify-center pb-5">
          <p
            className="text-[14px] font-medium tracking-wider"
            style={{
              color: "rgba(226,220,255,0.92)",
              textShadow: "0 1px 10px rgba(0,0,0,0.9)",
              letterSpacing: "0.06em",
            }}
          >
            @kartikmaru
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
