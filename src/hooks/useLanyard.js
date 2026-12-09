"use client";
// ─── Lanyard physics — single pivot P + axial/rotational springs ─────────────
// Replaces the XPBD multi-segment chain. One particle (the clip-ring point P)
// hangs from anchor A. The strap is an elastic axial spring (stretch+bounce),
// and swing is a weakly-damped pendulum (rotational). This is what actually
// produces "pull → rubber-band → release → overshoot, bounce, swing, settle".

// ── Public constants (Hero.jsx reads these) ──────────────────────────────────
export const STRAP_REST = 143;  // strap rest length in px (same visual length as old rope)
export const CARD_ARM   = 176;  // px from ring (P) to card center (CARD_H/2 - RING_Y)
export const REQUIRE_DOUBLE_PRESS_TO_GRAB = false;

// ── Tuning ───────────────────────────────────────────────────────────────────
const K_AXIAL   = 180;   // axial spring stiffness (1/s²)  → ω≈13.4 rad/s
const C_AXIAL   = 5.5;   // axial damping → ζ≈0.2 → 3–4 visible bounces
const C_LATERAL = 0.7;   // lateral (pendulum) damping → swing settles in ~2–3 s
const K_ROT     = 60;    // small rotational spring assisting gravity
const C_ROT     = 4;     // rotational damping (used with K_ROT)
const GRAVITY   = 2000;  // px/s²
const SUBSTEP   = 1 / 120;
const MAX_DT    = 1 / 30;
const RUBBER_MAX = 220;  // max strap length while dragging (≈1.54× rest)
const FOLLOW    = 16;    // 1/s — how fast P chases the drag target
const MAX_VEL   = 4000;  // px/s clamp
// Reduced-motion profile (heavily damped, no visible swing)
const C_AXIAL_RM   = 24;
const C_LATERAL_RM = 12;

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

export class LanyardPhysics {
  constructor(ax, ay) {
    this.ax = ax; this.ay = ay;
    // Pivot point P + velocity
    this.px = ax; this.py = ay;
    this.vx = 0;  this.vy = 0;
    // Drag state
    this.grabbed  = false;
    this._offX     = 0;   // grab offset (P - pointer), fixed at grab time
    this._offY     = 0;
    this._ptrX     = 0;
    this._ptrY     = 0;
    this._vEstX    = 0;   // smoothed velocity estimate while dragging
    this._vEstY    = 0;
    this._reduced  = false;
    this._accum    = 0;
    this._settleN  = 0;
    this._settled  = false;
    this._dropInit(ax, ay);
  }

  _dropInit(ax, ay) {
    // Entrance: card starts high (strap compressed), spring launches it down,
    // gravity + underdamped axial spring → natural fall with 3–4 bounces.
    const r0 = 60, phi0 = 0.05;
    this.px = ax + r0 * Math.sin(phi0);
    this.py = ay + r0 * Math.cos(phi0);
    this.vx = 0; this.vy = 0;
    this._settled = false; this._settleN = 0;
  }

  reset(ax, ay) {
    this.ax = ax; this.ay = ay;
    this._dropInit(ax, ay);
    this.grabbed = false;
  }

  setAnchor(ax, ay) { this.ax = ax; this.ay = ay; }

  setReduced(rm) { this._reduced = !!rm; }

  grab(ptrX, ptrY) {
    this.grabbed = true;
    this._offX = this.px - ptrX;
    this._offY = this.py - ptrY;
    this._ptrX = ptrX; this._ptrY = ptrY;
    this._vEstX = 0; this._vEstY = 0;
    this._settled = false; this._settleN = 0;
  }

  moveTarget(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    this._ptrX = x; this._ptrY = y;
    this._settled = false; this._settleN = 0;
  }

  release() {
    if (!this.grabbed) return;
    this.grabbed = false;
    this.vx = clamp(this._vEstX, -MAX_VEL, MAX_VEL);
    this.vy = clamp(this._vEstY, -MAX_VEL, MAX_VEL);
    this._settled = false; this._settleN = 0;
  }

  get settled() { return this._settled; }

  // Rubber-band: soft-limit strap length while dragging
  _rubber(tx, ty) {
    const ax = this.ax, ay = this.ay;
    const dx = tx - ax, dy = ty - ay;
    const d = Math.hypot(dx, dy) || 1e-9;
    const R = STRAP_REST, budget = RUBBER_MAX - R;
    let s = 1;
    if (d > R) {
      const over = d - R;
      const eff = budget * (1 - Math.exp(-over / budget));
      s = (R + eff) / d;
    }
    let x = ax + dx * s, y = ay + dy * s;
    // never pull the ring above the navbar bottom
    if (y < ay + 8) y = ay + 8;
    return { x, y };
  }

  update(dtMs) {
    const dt = clamp(dtMs / 1000, 0, MAX_DT);
    this._accum += dt;
    let stepped = false;
    while (this._accum >= SUBSTEP) {
      this._substep(SUBSTEP);
      this._accum -= SUBSTEP;
      stepped = true;
    }
    if (stepped) this._checkSettled();
  }

  _substep(h) {
    if (this.grabbed) {
      // P chases pointer + grab offset (smoothed → tension builds → stretch)
      const t = this._rubber(this._ptrX + this._offX, this._ptrY + this._offY);
      const k = 1 - Math.exp(-FOLLOW * h);
      const ox = this.px, oy = this.py;
      this.px += (t.x - this.px) * k;
      this.py += (t.y - this.py) * k;
      // smoothed velocity estimate for release
      const ivx = (this.px - ox) / h, ivy = (this.py - oy) / h;
      this._vEstX = this._vEstX * 0.72 + ivx * 0.28;
      this._vEstY = this._vEstY * 0.72 + ivy * 0.28;
      return;
    }

    // Free dynamics, Cartesian with radial/tangential decomposition
    const ax = this.ax, ay = this.ay;
    let dx = this.px - ax, dy = this.py - ay;
    let r = Math.hypot(dx, dy);
    if (r < 1e-6) { dx = 0; dy = 1; r = 1; }
    const ux = dx / r, uy = dy / r;   // radial (down strap)
    const tx = uy, ty = -ux;          // tangential

    const cA = this._reduced ? C_AXIAL_RM   : C_AXIAL;
    const cL = this._reduced ? C_LATERAL_RM : C_LATERAL;

    const vr = this.vx * ux + this.vy * uy;   // radial velocity
    const vt = this.vx * tx + this.vy * ty;   // tangential velocity
    const phi = Math.atan2(dx, dy);           // 0 = straight down

    // Radial: elastic spring toward rest length (underdamped → bounces)
    const ar = -K_AXIAL * (r - STRAP_REST) - cA * vr + GRAVITY * uy;
    // Tangential: gravity restoring force + weak damping (long swing)
    const at = -cL * vt - GRAVITY * ux - K_ROT * phi * 0.05;

    // Recompose
    const aX = ux * ar + tx * at;
    const aY = uy * ar + ty * at;

    this.vx = clamp(this.vx + aX * h, -MAX_VEL, MAX_VEL);
    this.vy = clamp(this.vy + aY * h, -MAX_VEL, MAX_VEL);
    this.px += this.vx * h;
    this.py += this.vy * h;

    // Never let the ring pass above the anchor (strap can't push)
    if (this.py < this.ay + 2) { this.py = this.ay + 2; if (this.vy < 0) this.vy *= -0.3; }

    // Safety
    if (!isFinite(this.px) || !isFinite(this.py) || !isFinite(this.vx) || !isFinite(this.vy)) {
      this._dropInit(this.ax, this.ay);
    }
  }

  _checkSettled() {
    if (this.grabbed) { this._settleN = 0; this._settled = false; return; }
    const dx = this.px - this.ax, dy = this.py - this.ay;
    const r = Math.hypot(dx, dy);
    const phi = Math.abs(Math.atan2(dx, dy));
    const v = Math.hypot(this.vx, this.vy);
    if (v < 10 && Math.abs(r - STRAP_REST) < 1.2 && phi < 0.015) {
      if (++this._settleN > 70) this._settled = true;
    } else {
      this._settleN = 0; this._settled = false;
    }
  }

  // ── Render helpers ────────────────────────────────────────────────────────
  get pivotX() { return this.px; }
  get pivotY() { return this.py; }
  get strapLen() { return Math.hypot(this.px - this.ax, this.py - this.ay); }
  // φ = 0 straight down, positive when P is right of A. CSS needs −φ.
  get phi() { return Math.atan2(this.px - this.ax, this.py - this.ay); }
  get stretchRatio() { return clamp(this.strapLen / STRAP_REST, 1, RUBBER_MAX / STRAP_REST); }
}
