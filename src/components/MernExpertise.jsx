"use client";

import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MERN } from "@/data/mern";

// ─── MernCard ─────────────────────────────────────────────────────────────────
function MernCard({ item, index, isHovered, onHover, onLeave, prefersReducedMotion, isMobile }) {
  const ry  = isMobile ? 0 : item.arcRotateY;
  const tz  = isMobile ? 0 : item.arcTranslateZ;
  const baseTransform  = `rotateY(${ry}deg) translateZ(${tz}px)`;
  const hoverTransform = `rotateY(${ry}deg) translateZ(${tz + 60}px) scale(1.04)`;

  return (
    <motion.div
      tabIndex={0}
      role="button"
      aria-label={`${item.name}, ${item.role}`}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onHover}
      onBlur={onLeave}
      onTouchStart={onHover}
      onTouchEnd={onLeave}
      style={{
        // flex:1 on desktop so all 4 cards share full container width equally
        flex: 1,
        minWidth: 0,
        minHeight: isMobile ? "120px" : "190px",
        borderRadius: "16px",
        background: "#1b1230",
        border: `1px solid rgba(${item.accentRgb}, ${isHovered ? "1" : "0.45"})`,
        boxShadow: isHovered
          ? `0 0 30px rgba(${item.accentRgb},0.5), 0 0 60px rgba(${item.accentRgb},0.2)`
          : "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: isMobile ? "5px" : "8px",
        padding: isMobile ? "16px 10px" : "24px 16px",
        cursor: "default",
        outline: "none",
        position: "relative",
        transform: prefersReducedMotion ? "none" : isHovered ? hoverTransform : baseTransform,
        transitionProperty: "transform, border-color, box-shadow",
        transitionDuration: "350ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        // Prevent text selection on tap (stops purple selection highlight)
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 30 }}
      whileInView={prefersReducedMotion ? false : { opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay: index * 0.12, ease: "easeOut" }}
    >
      {/* Big letter */}
      <span
        style={{
          fontFamily: "var(--font-heading), sans-serif",
          fontSize: isMobile ? "32px" : "48px",
          fontWeight: 700,
          lineHeight: 1,
          color: item.accent,
          letterSpacing: "-0.02em",
          filter: isHovered ? `drop-shadow(0 0 12px ${item.accent})` : "none",
          transition: "filter 300ms ease",
          userSelect: "none",
        }}
      >
        {item.letter}
      </span>

      {/* Name */}
      <p style={{
        fontFamily: "var(--font-heading), sans-serif",
        fontSize: isMobile ? "13px" : "16px",
        fontWeight: 600,
        color: "#fff",
        letterSpacing: "-0.01em",
        margin: 0,
        textAlign: "center",
        userSelect: "none",
      }}>
        {item.name}
      </p>

      {/* Role */}
      <p style={{
        fontSize: isMobile ? "10px" : "12px",
        color: "rgba(156,163,175,0.85)",
        margin: 0,
        textAlign: "center",
        userSelect: "none",
      }}>
        {item.role}
      </p>

      {/* Accent bottom bar */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: "20%",
        right: "20%",
        height: "2px",
        borderRadius: "1px 1px 0 0",
        background: `rgba(${item.accentRgb}, ${isHovered ? "1" : "0.3"})`,
        boxShadow: isHovered ? `0 0 8px ${item.accent}` : "none",
        transition: "background 300ms ease, box-shadow 300ms ease",
      }} />
    </motion.div>
  );
}

// ─── Connector — desktop only ─────────────────────────────────────────────────
function Connector({ dotDelay, prefersReducedMotion }) {
  if (prefersReducedMotion) {
    return (
      <div aria-hidden="true" style={{
        width: "clamp(16px, 2.5vw, 40px)",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        alignSelf: "center",
        height: "2px",
        background: "#3b2a63",
      }} />
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{
        width: "clamp(16px, 2.5vw, 40px)",
        flexShrink: 0,
        alignSelf: "center",
        position: "relative",
        height: "20px",
        display: "flex",
        alignItems: "center",
      }}
    >
      <motion.div
        style={{
          position: "absolute",
          left: 0, right: 0, top: "50%",
          height: "2px",
          background: "#3b2a63",
          transform: "translateY(-50%)",
          transformOrigin: "left center",
        }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
      />
      <motion.div
        style={{
          position: "absolute",
          top: "50%",
          width: "8px", height: "8px",
          borderRadius: "50%",
          background: "#a855f7",
          boxShadow: "0 0 10px #a855f7, 0 0 20px rgba(168,85,247,0.6)",
          translateY: "-50%",
          translateX: "-50%",
        }}
        animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear", delay: dotDelay, times: [0, 0.1, 0.9, 1] }}
      />
    </div>
  );
}

// ─── MernExpertise ────────────────────────────────────────────────────────────
export default function MernExpertise() {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    setIsMobile(mq.matches);
    const handler = () => setIsMobile(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <div
      className="bg-gray-800/40 border border-gray-700/50 rounded-2xl"
      style={{ padding: isMobile ? "20px 16px 24px" : "32px 32px 40px" }}
    >
      {/* Title — plain text, no gradient, no background-clip to avoid purple block */}
      <motion.h3
        className="text-white font-bold text-xl text-center"
        style={{
          marginBottom: isMobile ? "20px" : "36px",
          userSelect: "none",
        }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        MERN Stack Expertise
      </motion.h3>

      {isMobile ? (
        // ── Mobile: 2×2 grid, no connectors, no perspective ──────────────────
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "12px",
        }}>
          {MERN.map((item, i) => (
            <MernCard
              key={item.letter}
              item={item}
              index={i}
              isHovered={hoveredIdx === i}
              onHover={() => setHoveredIdx(i)}
              onLeave={() => setHoveredIdx(null)}
              prefersReducedMotion={!!prefersReducedMotion}
              isMobile={true}
            />
          ))}
        </div>
      ) : (
        // ── Desktop: arc pipeline row with connectors ─────────────────────────
        <div style={{
          paddingTop: "48px",
          paddingBottom: "48px",
          perspective: "1100px",
          perspectiveOrigin: "center",
          width: "100%",
        }}>
          <div style={{
            display: "flex",
            alignItems: "stretch",
            gap: 0,
            transformStyle: "preserve-3d",
            width: "100%",
          }}>
            {MERN.map((item, i) => (
              <>
                <MernCard
                  key={item.letter}
                  item={item}
                  index={i}
                  isHovered={hoveredIdx === i}
                  onHover={() => setHoveredIdx(i)}
                  onLeave={() => setHoveredIdx(null)}
                  prefersReducedMotion={!!prefersReducedMotion}
                  isMobile={false}
                />
                {i < MERN.length - 1 && (
                  <Connector
                    key={`conn-${i}`}
                    dotDelay={i * 0.53}
                    prefersReducedMotion={!!prefersReducedMotion}
                  />
                )}
              </>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
