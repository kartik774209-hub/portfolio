"use client";
import { useState, useRef } from "react";
import { Mail, Link2, GitBranch, MapPin, Copy, Check, ExternalLink } from "lucide-react";
import AnimateOnScroll from "./AnimateOnScroll";

// ─── Form initial state & submission logic (unchanged) ─────────────────────
const initialForm = { name: "", email: "", mobile: "", subject: "", message: "" };

// ─── Terminal field component ──────────────────────────────────────────────
function TermField({ prompt, name, type = "text", value, onChange, placeholder, required, autoComplete, errors, isFocused, onFocus, onBlur }) {
  const mono = { fontFamily: "var(--font-mono, 'JetBrains Mono', monospace)" };
  const err = errors?.[name];
  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
        <span style={{ ...mono, color: "#a855f7", fontSize: "14px", flexShrink: 0 }}>{">"}</span>
        <label
          htmlFor={`term-${name}`}
          style={{ ...mono, color: "#c4b5fd", fontSize: "13px", flexShrink: 0, userSelect: "none" }}
        >
          {prompt}:
        </label>
        <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center" }}>
          <input
            id={`term-${name}`}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            onFocus={onFocus}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            autoComplete={autoComplete}
            style={{
              ...mono,
              width: "100%",
              background: "transparent",
              border: "none",
              borderBottom: `1px solid ${isFocused ? "#a855f7" : "rgba(139,92,246,0.3)"}`,
              outline: "none",
              color: "#e2e8f0",
              fontSize: "clamp(16px, 2vw, 14px)", // 16px min to prevent iOS zoom
              padding: "4px 0",
              paddingRight: isFocused ? "12px" : "0",
              transition: "border-color 200ms ease",
            }}
          />
          {isFocused && <span className="term-cursor" aria-hidden="true" />}
        </div>
      </div>
      {err && (
        <p style={{ ...mono, color: "#f87171", fontSize: "11px", marginTop: "4px", marginLeft: "24px" }}>
          error: {err}
        </p>
      )}
    </div>
  );
}

// ─── Terminal textarea ──────────────────────────────────────────────────────
function TermTextarea({ prompt, name, value, onChange, placeholder, required, errors, isFocused, onFocus, onBlur }) {
  const mono = { fontFamily: "var(--font-mono, 'JetBrains Mono', monospace)" };
  const err = errors?.[name];
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
        <span style={{ ...mono, color: "#a855f7", fontSize: "14px", flexShrink: 0, paddingTop: "4px" }}>{">"}</span>
        <label
          htmlFor={`term-${name}`}
          style={{ ...mono, color: "#c4b5fd", fontSize: "13px", flexShrink: 0, paddingTop: "4px", userSelect: "none" }}
        >
          {prompt}:
        </label>
        <div style={{ flex: 1, position: "relative" }}>
          <textarea
            id={`term-${name}`}
            name={name}
            value={value}
            onChange={onChange}
            onFocus={onFocus}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            rows={4}
            style={{
              ...mono,
              width: "100%",
              background: "transparent",
              border: "none",
              borderBottom: `1px solid ${isFocused ? "#a855f7" : "rgba(139,92,246,0.3)"}`,
              outline: "none",
              color: "#e2e8f0",
              fontSize: "clamp(16px, 2vw, 14px)",
              padding: "4px 0",
              resize: "none",
              transition: "border-color 200ms ease",
              lineHeight: 1.6,
            }}
          />
          {isFocused && <span className="term-cursor" aria-hidden="true" style={{ position: "absolute", bottom: "8px", right: 0 }} />}
        </div>
      </div>
      {err && (
        <p style={{ fontFamily: "var(--font-mono, monospace)", color: "#f87171", fontSize: "11px", marginTop: "4px", marginLeft: "24px" }}>
          error: {err}
        </p>
      )}
    </div>
  );
}

// ─── Info glass card ────────────────────────────────────────────────────────
function InfoCard({ icon: Icon, label, value, href, copyable, external }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={{
      display: "flex",
      alignItems: "flex-start",
      gap: "12px",
      padding: "14px 16px",
      borderRadius: "12px",
      background: "rgba(139,92,246,0.06)",
      border: "1px solid rgba(139,92,246,0.18)",
      transition: "border-color 250ms ease, background 250ms ease",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(139,92,246,0.4)"; e.currentTarget.style.background = "rgba(139,92,246,0.10)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(139,92,246,0.18)"; e.currentTarget.style.background = "rgba(139,92,246,0.06)"; }}
    >
      {/* Icon box */}
      <div style={{
        width: "36px", height: "36px", borderRadius: "9px", flexShrink: 0,
        background: "rgba(139,92,246,0.15)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={16} style={{ color: "#a855f7" }} strokeWidth={1.75} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: "10px", color: "rgba(156,163,175,0.7)", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 2px" }}>
          {label}
        </p>
        {href ? (
          <a
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="group"
            style={{ fontSize: "13px", color: "#e2e8f0", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "4px" }}
            onMouseEnter={e => { e.currentTarget.style.color = "#a855f7"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "#e2e8f0"; }}
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "220px" }}>{value}</span>
            {external && <ExternalLink size={11} style={{ flexShrink: 0, transition: "transform 200ms ease" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translate(2px,-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}
            />}
          </a>
        ) : (
          <p style={{ fontSize: "13px", color: "#e2e8f0", margin: 0, lineHeight: 1.4 }}>{value}</p>
        )}
      </div>

      {/* Copy button */}
      {copyable && (
        <button
          onClick={handleCopy}
          aria-label="Copy email"
          style={{
            flexShrink: 0, padding: "4px 8px", borderRadius: "6px",
            background: copied ? "rgba(34,197,94,0.15)" : "rgba(139,92,246,0.12)",
            border: `1px solid ${copied ? "rgba(34,197,94,0.4)" : "rgba(139,92,246,0.3)"}`,
            color: copied ? "#4ade80" : "#a855f7",
            fontSize: "11px", cursor: "pointer", display: "flex", alignItems: "center", gap: "3px",
            transition: "all 200ms ease",
          }}
        >
          {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
        </button>
      )}
    </div>
  );
}

// ─── Main Contact section ───────────────────────────────────────────────────
export default function Contact() {
  const [form,    setForm]    = useState(initialForm);
  const [status,  setStatus]  = useState(null); // null | "loading" | "success" | "error"
  const [errMsg,  setErrMsg]  = useState("");
  const [focused, setFocused] = useState(null);
  const [fErrors, setFErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear field error on change
    if (fErrors[e.target.name]) setFErrors(p => ({ ...p, [e.target.name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "name is required";
    if (!form.email.trim()) errs.email = "email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "invalid email format";
    if (!form.mobile.trim()) errs.mobile = "mobile is required";
    if (!form.subject.trim()) errs.subject = "subject is required";
    if (!form.message.trim()) errs.message = "message is required";
    return errs;
  };

  // Submission logic identical to original — only the UI changed
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFErrors(errs); return; }
    setStatus("loading");
    setErrMsg("");
    try {
      const res  = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) { setStatus("success"); setForm(initialForm); }
      else { setStatus("error"); setErrMsg(data.error || "something went wrong."); }
    } catch {
      setStatus("error");
      setErrMsg("network error. please try again.");
    }
  };

  const mono = { fontFamily: "var(--font-mono, 'JetBrains Mono', monospace)" };
  const fp = (name) => ({ isFocused: focused === name, onFocus: () => setFocused(name), onBlur: () => setFocused(null) });

  return (
    <section id="contact" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/8 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <AnimateOnScroll direction="up" className="text-center mb-16">
          <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-2">Contact</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white">Get In Touch</h2>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            Have a project in mind or want to collaborate? I&apos;d love to hear from you!
          </p>
        </AnimateOnScroll>

        <div className="flex flex-col lg:flex-row gap-10">

          {/* ── Left: info ───────────────────────────────────────────────── */}
          <AnimateOnScroll direction="right" delay={0.1} className="lg:w-5/12 flex flex-col gap-5">
            <div>
              <h3 className="text-white font-bold text-xl mb-2">Let&apos;s work together</h3>
              <p className="text-gray-400 leading-relaxed text-sm">
                I&apos;m currently open to new opportunities — full-time, freelance, or just a friendly chat about tech. My inbox is always open!
              </p>
            </div>

            {/* Info glass cards */}
            <InfoCard icon={Mail}     label="Email"    value="kartikmaru2001@gmail.com"             href="mailto:kartikmaru2001@gmail.com" copyable />
            <InfoCard icon={Link2}   label="LinkedIn" value="linkedin.com/in/kartik-maru-263408293" href="https://www.linkedin.com/in/kartik-maru-263408293/" external />
            <InfoCard icon={GitBranch} label="GitHub" value="github.com/kartikmaru"               href="https://github.com/" external />
            <InfoCard icon={MapPin}  label="Location" value="Sumer Nagar, Maansarovar, Jaipur, India" />

            {/* Availability badge */}
            <div style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "12px 16px", borderRadius: "12px",
              background: "rgba(34,197,94,0.07)", border: "1px solid rgba(34,197,94,0.25)",
            }}>
              <span
                className="term-pulse"
                style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e", flexShrink: 0, display: "inline-block" }}
              />
              <p style={{ fontSize: "13px", color: "#4ade80", margin: 0 }}>
                Available for freelance &amp; full-time opportunities
              </p>
            </div>
          </AnimateOnScroll>

          {/* ── Right: terminal form ─────────────────────────────────────── */}
          <AnimateOnScroll direction="left" delay={0.15} className="lg:w-7/12">
            {/* Terminal window */}
            <div style={{
              borderRadius: "14px",
              border: "1px solid #3b2a6b",
              background: "#120d22",
              boxShadow: "0 0 40px rgba(139,92,246,0.12), 0 8px 32px rgba(0,0,0,0.5)",
              overflow: "hidden",
            }}>
              {/* Title bar */}
              <div style={{
                display: "flex", alignItems: "center", gap: "8px",
                padding: "12px 16px",
                background: "rgba(255,255,255,0.03)",
                borderBottom: "1px solid #3b2a6b",
              }}>
                {/* Traffic lights */}
                {[["#ef4444","Close"],["#eab308","Minimize"],["#22c55e","Expand"]].map(([c, label]) => (
                  <span key={label} aria-label={label} style={{ width: "11px", height: "11px", borderRadius: "50%", background: c, flexShrink: 0, display: "inline-block" }} />
                ))}
                <span style={{ ...mono, fontSize: "12px", color: "rgba(139,92,246,0.6)", marginLeft: "8px" }}>
                  kartik@portfolio:~/contact
                </span>
              </div>

              {/* Body */}
              <form onSubmit={handleSubmit} style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "18px" }} noValidate>

                {/* whoami line */}
                <div style={{ display: "flex", gap: "10px", alignItems: "baseline" }}>
                  <span style={{ ...mono, color: "#a855f7", fontSize: "14px" }}>$</span>
                  <span style={{ ...mono, fontSize: "13px", color: "#e2e8f0" }}>whoami</span>
                  <span style={{ ...mono, fontSize: "12px", color: "rgba(139,92,246,0.5)" }}>
                    // full stack developer, open to work
                  </span>
                </div>

                <div style={{ width: "100%", height: "1px", background: "rgba(139,92,246,0.15)" }} />

                {/* Fields */}
                <TermField prompt="name"    name="name"    value={form.name}    onChange={handleChange} placeholder="Kartik Maru"       required autoComplete="name"    errors={fErrors} {...fp("name")} />
                <TermField prompt="email"   name="email"   type="email" value={form.email}   onChange={handleChange} placeholder="hello@example.com"  required autoComplete="email"   errors={fErrors} {...fp("email")} />
                <TermField prompt="mobile"  name="mobile"  type="tel"   value={form.mobile}  onChange={handleChange} placeholder="+91 98765 43210"     required autoComplete="tel"     errors={fErrors} {...fp("mobile")} />
                <TermField prompt="subject" name="subject" value={form.subject} onChange={handleChange} placeholder="Project Inquiry"    required autoComplete="off"     errors={fErrors} {...fp("subject")} />
                <TermTextarea prompt="message" name="message" value={form.message} onChange={handleChange} placeholder="Tell me about your project..." required errors={fErrors} {...fp("message")} />

                <div style={{ width: "100%", height: "1px", background: "rgba(139,92,246,0.15)" }} />

                {/* Status lines */}
                {status === "loading" && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ ...mono, color: "#a855f7", fontSize: "13px" }}>{">"}</span>
                    <span style={{ ...mono, fontSize: "13px", color: "#c4b5fd" }}>sending message</span>
                    <span style={{ ...mono, fontSize: "13px", color: "#a855f7" }}>
                      {[".", "..", "..."][Math.floor(Date.now() / 400) % 3]}
                    </span>
                  </div>
                )}
                {status === "success" && (
                  <p style={{ ...mono, fontSize: "13px", color: "#4ade80" }}>
                    ✔ message sent. i&apos;ll get back to you soon.
                  </p>
                )}
                {status === "error" && (
                  <p style={{ ...mono, fontSize: "13px", color: "#f87171" }}>
                    ✖ {errMsg}
                  </p>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={status === "loading"}
                  style={{
                    ...mono,
                    alignSelf: "flex-start",
                    padding: "10px 24px",
                    borderRadius: "8px",
                    background: status === "loading" ? "rgba(147,51,234,0.5)" : "#9333ea",
                    border: "1px solid #a855f7",
                    color: "#fff",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: status === "loading" ? "not-allowed" : "pointer",
                    letterSpacing: "0.02em",
                    transition: "box-shadow 200ms ease, transform 150ms ease, background 200ms ease",
                    minHeight: "44px",
                  }}
                  onMouseEnter={e => {
                    if (status !== "loading") {
                      e.currentTarget.style.boxShadow = "0 0 18px rgba(168,85,247,0.55)";
                      e.currentTarget.style.transform = "translateY(-1px)";
                    }
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.transform = "none";
                  }}
                >
                  {status === "loading" ? "$ sending..." : "$ send_message --now →"}
                </button>
              </form>
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
