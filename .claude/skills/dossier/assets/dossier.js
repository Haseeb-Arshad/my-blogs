/* ==========================================================================
   DOSSIER kit: zero-dependency vanilla JS for cinematic scroll stories.

   Exposes window.Dossier:
     init(opts)            wire every component on the page. Call once, at the end of <body>.
     backdrop(canvas, o)   3D scene drawn on a 2D canvas (city | network | terrain | stacks | globe | your own)
     scenes, kit           the scene builders and their helpers: Dossier.scenes.harbour = (rnd, o, kit) => ({...})
     palette(o), applyPalette(el, o)   one key colour + a time of day -> every colour token, gradients included
     hero(el, o)           sticky hero: text steps + a backdrop whose camera follows scroll
     stage(el, o)          a pinned picture + cards that scroll over it; drives [data-when], [data-hot],
                           [data-cam], [data-click], [data-mode], and in a 3D world [data-shot], [data-pin]
     map(svg, o)           procedural dark street map drawn under your own SVG marks
     graph(svg, o)         link-analysis graph: one centre node and rings of contacts
     chapters(nav)         fixed chapter pills that follow [data-chapter]
     notes(), terms()      explainer notes that grow into a sheet; glossary tooltips
     camTo, count, type, countdown   the effects, callable from an onStep callback
     track(fn), progress(el, vh)     the shared scroll loop, for your own scroll-driven bits

   Every colour is read from the CSS custom properties on .dossier (a preset in
   dossier.css, or the tokens palette() writes from data-key / data-time), so a
   palette change re-tints the 3D too. Frames are drawn only while something moves.
   Everything honours prefers-reduced-motion: the camera cuts, notes open in place,
   text appears whole, counters land on their value.
   ========================================================================== */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const rootEl = () => document.querySelector(".dossier") || document.body;

  /* ---------- seeded random, colour ---------- */
  function rng(seed) {
    let a = seed >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function parseColor(s) {
    s = String(s || "").trim();
    if (s[0] === "#") {
      let h = s.slice(1);
      if (h.length === 3) h = h.split("").map((c) => c + c).join("");
      const n = parseInt(h.slice(0, 6), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const m = s.match(/[\d.]+/g);
    return m ? m.slice(0, 3).map(Number) : [0, 0, 0];
  }
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

  /* ---------- palettes: one key colour + a time of day -> every token, gradients included ----------
     Works in OKLCH, so lightness steps look even across hues. The rules:
       paper    the key, held to a readable lightness (0.60-0.78; 0.30-0.40 at night)
       gradient paper -> paper-low turns ~12deg round the colour wheel as it deepens
       scene    sky lighter than paper, ground near it, shadows deeper and cooler
       glow     the horizon: = haze by day, peach at dawn, amber at dusk, dim at night;
                far fog and the top of the sky take this colour
       light    tints the lit faces: neutral by day, warm at dawn and dusk, moonlight at night
       accent   the opposite temperature to the paper (cool paper -> orange; warm -> deep
                blue; green -> red-orange), unless one is given
     The device and its semantic colours (--ok, --amber, --alert, --target) never change. */
  const toLin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function hexToOklch(hex) {
    const [r, g, b] = parseColor(hex).map(toLin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
  }
  function oklchRaw(L, C, H) {
    const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  }
  function oklchHex([L, C, H]) { // out-of-gamut colours lose chroma, never lightness
    L = clamp(L); C = Math.max(0, C);
    let v = oklchRaw(L, C, H);
    for (let i = 0; i < 24 && v.some((x) => x < -1e-4 || x > 1.0001); i++) { C *= 0.9; v = oklchRaw(L, C, H); }
    return "#" + v.map((x) => Math.round(clamp(toGam(clamp(x))) * 255).toString(16).padStart(2, "0")).join("");
  }
  const mixK = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), a[2] + ((((b[2] - a[2]) % 360) + 540) % 360 - 180) * t];

  function palette(o = {}) {
    let [L, C, H] = o.key ? hexToOklch(o.key) : [0.69, 0.12, o.hue ?? 262];
    const time = o.time || "day", night = time === "night";
    C = Math.min(C, 0.16) * (time === "overcast" ? 0.45 : 1);
    L = night ? clamp(L, 0.3, 0.4) : clamp(L, 0.6, 0.78);
    const LIGHT = { dawn: [0.93, 0.06, 55], dusk: [0.88, 0.11, 62] }[time];
    const GLOW = { dawn: [0.88, 0.075, 28], dusk: [0.8, 0.13, 48], night: [0.46, C * 0.6, H + 15] }[time];
    const h = oklchHex, t = {};
    t["--paper"] = h([L, C, H]);
    t["--paper-deep"] = h([L - 0.07, C * 1.06, H + 3]);
    t["--paper-low"] = h([L - 0.05, C * 1.04, H + 12]);
    t["--mist"] = h([0.93, C * 0.25, H]);
    t["--ice"] = h([night ? 0.86 : 0.8, C * 0.75, H]);
    t["--navy"] = h([0.25, Math.min(0.12, C * 1.1), H]);
    t["--paper-ink"] = night ? "#eef1fb" : "#111115";
    if (!night) {
      const haze = [L + 0.19, C * 0.4, H];
      t["--scene-sky"] = h(time === "dusk" ? mixK([L + 0.02, C * 0.95, H], [L, C, 300], 0.32) : time === "dawn" ? mixK([L + 0.1, C * 0.6, H], [L + 0.1, C * 0.6, 335], 0.3) : [L + 0.09, C * 0.75, H - 4]);
      t["--scene-haze"] = h(haze);
      t["--scene-glow"] = h(GLOW ? mixK(haze, GLOW, 0.75) : haze);
      t["--scene-ground"] = h([L - 0.02, C, H + 2]);
      t["--scene-lit"] = h(LIGHT ? mixK([L + 0.2, C * 0.38, H], LIGHT, 0.45) : [L + 0.2, C * 0.38, H]);
      t["--scene-shade"] = h(LIGHT ? mixK([L + 0.06, C * 0.75, H], LIGHT, 0.18) : [L + 0.06, C * 0.75, H]);
      t["--scene-dark"] = h(mixK([L - 0.11 - (time === "dusk" ? 0.04 : 0), C * 1.08, H + 4], [L - 0.15, C, 285], time === "dusk" ? 0.3 : time === "dawn" ? 0.18 : 0));
      t["--scene-ink"] = h([0.28, Math.min(0.1, C * 0.85), H + 4]);
      t["--scene-smoke"] = h(GLOW ? mixK([0.965, 0.015, H], GLOW, 0.25) : [0.965, 0.015, H]);
    } else { // blueprint at night: dark volumes, light lines
      t["--scene-sky"] = h([0.24, C * 0.7, H + 8]);
      t["--scene-haze"] = h([0.36, C * 0.5, H]);
      t["--scene-glow"] = h(GLOW);
      t["--scene-ground"] = h([0.27, C * 0.8, H]);
      t["--scene-lit"] = h([0.46, C * 0.45, H]);
      t["--scene-shade"] = h([0.38, C * 0.6, H]);
      t["--scene-dark"] = h([0.25, C * 0.8, H + 6]);
      t["--scene-ink"] = h([0.82, C * 0.4, H]);
      t["--scene-smoke"] = h([0.5, C * 0.35, H]);
    }
    t["--scene-mark"] = o.accent && o.accent !== "auto" ? o.accent
      : H >= 180 && H < 320 ? h([0.74, 0.18, 52]) : H >= 100 && H < 180 ? h([0.68, 0.2, 36]) : h([0.48, 0.2, 266]);
    t["--char-glow"] = h([0.34, Math.min(0.045, C * 0.4), H]);
    t["--char-low"] = h([0.235, Math.min(0.015, C * 0.15), H]);
    return t;
  }
  /* applyPalette(el, {key, time, accent}): write the tokens onto .dossier (or any element) */
  function applyPalette(el, o) {
    const t = palette(o);
    for (const k in t) el.style.setProperty(k, t[k]);
    el.dataset.time = o.time || "day";
    return t;
  }

  /* ---------- vectors ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  /* ---------- one scroll loop for everything ---------- */
  const subs = [];
  let queued = false;
  function flush() { queued = false; const vh = window.innerHeight; for (const fn of subs) fn(vh); }
  function request() { if (!queued) { queued = true; requestAnimationFrame(flush); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  function track(fn) { subs.push(fn); request(); return fn; }
  /* 0 when el's top reaches the viewport top, 1 when its bottom reaches the viewport bottom */
  function progress(el, vh) {
    const r = el.getBoundingClientRect(), run = r.height - vh;
    return run <= 0 ? (r.top <= 0 ? 1 : 0) : clamp(-r.top / run);
  }

  /* ---------- value noise (terrain) ---------- */
  function noise2(rnd) {
    const P = 64, g = new Float32Array(P * P).map(() => rnd());
    const at = (x, y) => g[(((y % P) + P) % P) * P + (((x % P) + P) % P)];
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
      return lerp(lerp(at(xi, yi), at(xi + 1, yi), u), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), u), v);
    };
  }

  /* ==========================================================================
     SCENES. A scene builder gets (rnd, opts, kit) and returns primitives in world
     units (y is up, the ground is y = 0):
       boxes   [{x0,x1,y0,y1,z0,z1, tag?, tree?}]   shaded, outlined, hatched on the dark side
       slabs   [{x0,x1,z0,z1,y1}]                   flat ground plates (blocks, quays, floors)
       lines   [{a, b, dash?, tag?, n?, alpha?}]     lines; `n` (outward normal) hides a line facing away
       points  [{p, r, tag?, n?}]                   round nodes
       edges   [[i, j, marked?]]                    links between points
       ridges  [[[x,y,z], ...]]                     terrain rows, drawn as filled curtains
       route   [[x,y,z], ...]                       an accent path
       stops   [{p, tag}]                           markers that light up with their tag
       spheres [{c, r}]                             shaded discs (a globe)
       rings   [{c, r, tag}]                        dashed accent circles on the ground
       ground  half-size of the ground plane (0 = none)
       keys    default camera keyframes (see backdrop())
     TAGS name things the story can point at. "subject" is the default focus.
     Anything tagged lights up (accent outline, ring, marker) while its tag is
     marked: always "subject" in the hero; per step in a world stage (data-shot).
     ========================================================================== */
  const KIT = {
    rng, noise: noise2,
    /* a box standing on y (default 0), centred on x, z */
    box: (x, z, w, d, h, extra = {}) => { const y = extra.y || 0; return { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: y, y1: y + h, ...extra }; },
    /* faint floor grid, cut into short pieces so fog fades the far ends */
    grid(half, step, y = 0.3, alpha = 0.12) {
      const out = [];
      for (let c = -half; c <= half + 1e-6; c += step) for (let a = -half; a < half - 1e-6; a += step) {
        out.push({ a: [c, y, a], b: [c, y, a + step], alpha }, { a: [a, y, c], b: [a + step, y, c], alpha });
      }
      return out;
    },
    /* a point on a sphere of radius r centred at c */
    latlon(c, r, lat, lon) { const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180; return [c[0] + r * Math.cos(la) * Math.sin(lo), c[1] + r * Math.sin(la), c[2] + r * Math.cos(la) * Math.cos(lo)]; },
    /* a great-circle arc from a to b over a sphere, lifted in the middle; lines carry normals */
    arc(c, r, a, b, lift = 0.2, steps = 28, tag) {
      const ua = norm(sub(a, c)), ub = norm(sub(b, c)), om = Math.acos(clamp(dot(ua, ub), -1, 1)) || 1e-6, out = [];
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
        const u = norm([ua[0] * s1 + ub[0] * s2, ua[1] * s1 + ub[1] * s2, ua[2] * s1 + ub[2] * s2]), h = r * (1 + lift * Math.sin(Math.PI * t));
        const p = [c[0] + u[0] * h, c[1] + u[1] * h, c[2] + u[2] * h];
        if (prev) out.push({ a: prev.p, b: p, n: prev.u, tag });
        prev = { p, u };
      }
      return out;
    },
  };

  const SCENES = {
    /* A town seen from the air. opts.target [i, j] is the subject's block; opts.places
       [{at:[i,j], tag}] adds more low buildings the story can point at. */
    city(rnd, o) {
      const N = o.blocks || 11, B = 64, S = 20, P = B + S, half = (N * P) / 2;
      const boxes = [], slabs = [], lines = [], rings = [];
      const ti = o.target ? o.target[0] : N >> 1, tj = o.target ? o.target[1] : N >> 1;
      const spots = [{ i: ti, j: tj, tag: "subject" }].concat((o.places || []).map((p) => ({ i: p.at[0], j: p.at[1], tag: p.tag })));
      const spotAt = (i, j) => spots.find((s) => s.i === i && s.j === j);
      const nearSpot = (i, j) => spots.some((s) => Math.abs(i - s.i) <= 1 && Math.abs(j - s.j) <= 1);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x0 = -half + i * P + S / 2, z0 = -half + j * P + S / 2, x1 = x0 + B, z1 = z0 + B;
        const edge = i === 0 || j === 0 || i === N - 1 || j === N - 1;
        slabs.push({ x0, x1, z0, z1, y1: 1.6 });
        const spot = spotAt(i, j);
        if (spot) { // one wide, low building and an annex: easy to see from above
          boxes.push({ x0: x0 + 8, x1: x1 - 8, z0: z0 + 16, z1: z1 - 8, y0: 1.6, y1: 19, tag: spot.tag });
          boxes.push({ x0: x0 + 8, x1: x0 + 24, z0: z0 + 3, z1: z0 + 12, y0: 1.6, y1: 8 });
          rings.push({ c: [(x0 + x1) / 2, 0.6, (z0 + z1) / 2 + 4], r: 58, tag: spot.tag });
          continue;
        }
        if (rnd() < (edge ? 0.2 : 0.08)) { // a square with a few trees
          for (let k = 0; k < 6; k++) {
            const tx = lerp(x0 + 8, x1 - 8, rnd()), tz = lerp(z0 + 8, z1 - 8, rnd()), s = 2.5 + rnd() * 2;
            boxes.push({ x0: tx - s, x1: tx + s, z0: tz - s, z1: tz + s, y0: 1.6, y1: 6 + rnd() * 6, tree: true });
          }
          continue;
        }
        const d = Math.hypot((x0 + x1) / 2, (z0 + z1) / 2) / half;
        const tall = edge ? 0.12 : nearSpot(i, j) ? 0.1 : Math.max(0.18, 1 - d * 0.8); // neighbours stay low so places stay in view
        const nx = 1 + ((rnd() * 3) | 0), nz = 1 + ((rnd() * 2.4) | 0);
        const lw = (B - 4) / nx, ld = (B - 4) / nz;
        for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
          if (rnd() < (edge ? 0.35 : 0.12)) continue;
          const m = 2 + rnd() * 3, bx0 = x0 + 2 + a * lw + m / 2, bz0 = z0 + 2 + b * ld + m / 2;
          const h = 7 + Math.pow(rnd(), 1.7) * 95 * tall + rnd() * 5;
          const bx = { x0: bx0, x1: bx0 + lw - m, z0: bz0, z1: bz0 + ld - m, y0: 1.6, y1: 1.6 + h };
          boxes.push(bx);
          if (h > 28 && rnd() < 0.45) {
            const ins = 2.5 + rnd() * 3;
            if (bx.x1 - bx.x0 > 2 * ins + 2 && bx.z1 - bx.z0 > 2 * ins + 2)
              boxes.push({ x0: bx.x0 + ins, x1: bx.x1 - ins, z0: bx.z0 + ins, z1: bx.z1 - ins, y0: bx.y1, y1: bx.y1 + 3 + rnd() * 9 });
          }
        }
      }
      for (let k = 1; k < N; k++) {
        const c = -half + k * P;
        for (let s = 0; s < N; s++) {
          const a = -half + s * P, b = a + P;
          lines.push({ a: [c, 0.3, a], b: [c, 0.3, b], dash: true }, { a: [a, 0.3, c], b: [b, 0.3, c], dash: true });
        }
      }
      const tx = -half + ti * P + S / 2 + B / 2, tz = -half + tj * P + S / 2 + B / 2 + 4;
      return {
        ground: half * 5, boxes, slabs, lines, rings,
        keys: [
          { at: 0, yaw: -38, pitch: 56, dist: 1450, fov: 32, tx, ty: 0, tz, drop: 0.24, mark: 0.9, smoke: 0.45 },
          { at: 0.35, yaw: -22, pitch: 44, dist: 980, fov: 32, tx, ty: 0, tz, drop: 0.2, mark: 0.45, smoke: 0.35 },
          { at: 0.7, yaw: 6, pitch: 33, dist: 560, fov: 34, tx, ty: 6, tz, drop: 0.22, mark: 0.6, smoke: 0.3 },
          { at: 0.9, yaw: 18, pitch: 27, dist: 380, fov: 36, tx, ty: 8, tz, drop: 0.25, mark: 1, smoke: 0.5 },
          { at: 1, yaw: 24, pitch: 24, dist: 320, fov: 38, tx, ty: 8, tz, drop: 0.25, mark: 1, smoke: 0.6, fade: 0.45 },
        ],
      };
    },

    /* A cloud of people or accounts in a few communities. Point 0 is the subject,
       linked across every group; each group's hub is tagged "group1", "group2", ... */
    network(rnd, o) {
      const G = o.groups || 4, per = o.perGroup || 26, points = [{ p: [0, 0, 0], r: 9, tag: "subject" }], edges = [], lines = [];
      for (let g = 0; g < G; g++) {
        const th = (g / G) * Math.PI * 2 + rnd() * 0.5, ph = (rnd() - 0.5) * 1.1;
        const c = [Math.cos(th) * Math.cos(ph) * 240, Math.sin(ph) * 150, Math.sin(th) * Math.cos(ph) * 240];
        const start = points.length, gs = () => (rnd() + rnd() + rnd() - 1.5) * 75;
        points.push({ p: c, r: 6.5, tag: "group" + (g + 1) });
        for (let k = 1; k < per; k++) points.push({ p: [c[0] + gs(), c[1] + gs(), c[2] + gs()], r: 2.4 + rnd() * 4 });
        for (let k = start; k < points.length; k++) {
          const near = [];
          for (let m = start; m < points.length; m++) if (m !== k) near.push([dot(sub(points[k].p, points[m].p), sub(points[k].p, points[m].p)), m]);
          near.sort((a, b) => a[0] - b[0]);
          edges.push([k, near[0][1]]);
          if (rnd() < 0.6) edges.push([k, near[1][1]]);
        }
        edges.push([0, start, true]);
        for (let k = 0; k < 2; k++) edges.push([0, start + 1 + ((rnd() * (per - 1)) | 0), true]);
      }
      for (let k = -6; k <= 6; k++) lines.push({ a: [k * 80, -260, -480], b: [k * 80, -260, 480] }, { a: [-480, -260, k * 80], b: [480, -260, k * 80] });
      return {
        ground: 0, points, edges, lines,
        keys: [
          { at: 0, yaw: -30, pitch: 24, dist: 1150, fov: 34, drop: 0.2, mark: 0.8, smoke: 0.35 },
          { at: 0.5, yaw: 15, pitch: 16, dist: 720, fov: 34, drop: 0.2, mark: 0.5, smoke: 0.3 },
          { at: 0.85, yaw: 48, pitch: 10, dist: 280, fov: 36, drop: 0.24, mark: 1, smoke: 0.4 },
          { at: 1, yaw: 58, pitch: 8, dist: 210, fov: 38, drop: 0.24, mark: 1, smoke: 0.6, fade: 0.45 },
        ],
      };
    },

    /* Hills drawn as ridge lines, with an accent route across them. The route's
       start is tagged "start" and its end "subject". Journeys, supply chains, borders. */
    terrain(rnd, o) {
      const n = noise2(rnd), C = o.cols || 44, Rr = o.rows || 44, sp = 26;
      const hAt = (i, j) => { const x = i / 8, y = j / 8; return Math.max(0, (n(x, y) * 0.62 + n(x * 2.2, y * 2.2) * 0.28 + n(x * 4.5, y * 4.5) * 0.1) * 150 - 45); };
      const ridges = [];
      for (let j = 0; j < Rr; j++) { const row = []; for (let i = 0; i < C; i++) row.push([(i - C / 2) * sp, hAt(i, j), (j - Rr / 2) * sp]); ridges.push(row); }
      const route = [];
      for (let j = Math.floor(Rr * 0.12); j <= Math.floor(Rr * 0.62); j++) {
        const fi = C / 2 + Math.sin(j * 0.28) * 5;
        route.push([(fi - C / 2) * sp, hAt(Math.round(fi), j) + 4, (j - Rr / 2) * sp]);
      }
      const end = route[route.length - 1], mid = route[route.length >> 1];
      return {
        ground: 0, ridges, route,
        stops: [{ p: route[0], tag: "start" }, { p: mid, tag: "middle" }, { p: end, tag: "subject" }],
        keys: [
          { at: 0, yaw: 0, pitch: 34, dist: 1250, fov: 34, tx: 0, ty: 0, tz: 0, drop: 0.12, mark: 0.7, smoke: 0.4 },
          { at: 0.5, yaw: 14, pitch: 22, dist: 760, fov: 34, tx: end[0] * 0.5, ty: 20, tz: end[2] * 0.5, drop: 0.16, mark: 0.8, smoke: 0.3 },
          { at: 0.88, yaw: 26, pitch: 15, dist: 380, fov: 36, tx: end[0], ty: end[1], tz: end[2], drop: 0.22, mark: 1, smoke: 0.45 },
          { at: 1, yaw: 30, pitch: 13, dist: 320, fov: 38, tx: end[0], ty: end[1], tz: end[2], drop: 0.22, mark: 1, smoke: 0.6, fade: 0.45 },
        ],
      };
    },

    /* Rows of things on a floor: opts.kind "racks" (servers), "containers" (a port or
       warehouse), "shelves" (a store or library) or "files" (an archive of paper piles).
       opts.target [row, col] is the subject's unit; opts.places [{at:[row,col], tag}] adds more. */
    stacks(rnd, o) {
      const K = {
        racks: { rows: 10, cols: 14, w: 18, d: 26, h: 64, lv: 1, lh: 64, gx: 1.5, gz: 3, aisle: 34, pair: 2 },
        containers: { rows: 10, cols: 8, w: 58, d: 22, h: 22, lv: 4, lh: 22, gx: 4, gz: 3, aisle: 26, pair: 2 },
        shelves: { rows: 9, cols: 6, w: 76, d: 14, h: 15, lv: 4, lh: 15, gx: 2, gz: 30, aisle: 0, pair: 1 },
        files: { rows: 8, cols: 9, w: 26, d: 34, h: 4, lv: 9, lh: 4, gx: 12, gz: 12, aisle: 0, pair: 1 },
      }[o.kind || "racks"] || {};
      const boxes = [], rings = [];
      const pitchX = K.w + K.gx, rowsZ = [];
      let z = 0;
      for (let r = 0; r < K.rows; r++) { rowsZ.push(z); z += K.d + K.gz + (K.pair > 1 && r % K.pair === K.pair - 1 ? K.aisle : 0); }
      const offX = ((K.cols - 1) * pitchX) / 2, offZ = (z - K.gz) / 2 - K.d / 2;
      const tr = o.target ? o.target[0] : K.rows >> 1, tc = o.target ? o.target[1] : K.cols >> 1;
      const spots = [{ r: tr, c: tc, tag: "subject" }].concat((o.places || []).map((p) => ({ r: p.at[0], c: p.at[1], tag: p.tag })));
      let cx = 0, cz = 0;
      for (let r = 0; r < K.rows; r++) for (let c = 0; c < K.cols; c++) {
        const x = c * pitchX - offX, zc = rowsZ[r] - offZ, spot = spots.find((s) => s.r === r && s.c === c);
        if (!spot && rnd() < (o.kind === "racks" ? 0.04 : 0.1)) continue; // gaps
        const levels = K.lv === 1 ? 1 : spot ? Math.max(1, Math.round(K.lv * 0.5)) : 1 + Math.floor(rnd() * K.lv);
        const tall = o.kind === "racks" ? K.h * (0.85 + rnd() * 0.3) : 0;
        for (let l = 0; l < levels; l++) {
          const h = o.kind === "racks" ? tall : K.lh - (o.kind === "files" ? 0.6 : 1.2);
          const y = l * K.lh, jx = o.kind === "files" ? (rnd() - 0.5) * 3 : 0, jz = o.kind === "files" ? (rnd() - 0.5) * 3 : 0;
          boxes.push(KIT.box(x + jx, zc + jz, K.w, K.d, h, { y, tag: spot ? spot.tag : undefined }));
        }
        if (spot) {
          rings.push({ c: [x, 0.6, zc], r: Math.max(K.w, K.d) * 1.2 + 14, tag: spot.tag });
          if (spot.tag === "subject") { cx = x; cz = zc; }
        }
      }
      const half = Math.max(offX + K.w, z / 2) + 120;
      return {
        ground: half * 4, boxes, rings, lines: KIT.grid(Math.ceil(half / 40) * 40, 40, 0.3, 0.1),
        keys: [
          { at: 0, yaw: -34, pitch: 52, dist: 1250, fov: 32, tx: cx, ty: 0, tz: cz, drop: 0.22, mark: 0.9, smoke: 0.4 },
          { at: 0.5, yaw: -8, pitch: 40, dist: 720, fov: 33, tx: cx, ty: 10, tz: cz, drop: 0.2, mark: 0.6, smoke: 0.3 },
          { at: 0.9, yaw: 16, pitch: 30, dist: 340, fov: 36, tx: cx, ty: 14, tz: cz, drop: 0.24, mark: 1, smoke: 0.45 },
          { at: 1, yaw: 22, pitch: 27, dist: 290, fov: 38, tx: cx, ty: 14, tz: cz, drop: 0.24, mark: 1, smoke: 0.6, fade: 0.45 },
        ],
      };
    },

    /* The world: a shaded globe with a graticule, dotted land, and arcs from places to
       the subject. opts.subject [lat, lon]; opts.places [{at:[lat,lon], tag}]. */
    globe(rnd, o) {
      const R = 300, c = [0, R, 0], ll = (la, lo, r = R) => KIT.latlon(c, r, la, lo), nm = (p) => norm(sub(p, c));
      const lines = [], points = [], n = noise2(rnd);
      for (let la = -60; la <= 60; la += 30) for (let lo = 0; lo < 360; lo += 6) { const a = ll(la, lo), b = ll(la, lo + 6); lines.push({ a, b, n: nm(a), alpha: 0.2 }); }
      for (let lo = 0; lo < 360; lo += 30) for (let la = -84; la < 84; la += 6) { const a = ll(la, lo), b = ll(la + 6, lo); lines.push({ a, b, n: nm(a), alpha: 0.2 }); }
      // land: dots where a noise field is high, sampled round a circle so there is no seam
      const land = (la, lo) => { const a = (lo * Math.PI) / 180; return n(20 + 2.6 * Math.cos(a), 20 + 2.6 * Math.sin(a) + la / 19) * 0.72 + n(40 + 7 * Math.cos(a), 40 + 7 * Math.sin(a) + la / 7) * 0.28; };
      for (let la = -72; la <= 76; la += 3) {
        const step = 3 / Math.max(0.3, Math.cos((la * Math.PI) / 180));
        for (let lo = 0; lo < 360; lo += step) if (land(la, lo) > (o.land ?? 0.64)) { const p = ll(la, lo, R + 0.5); points.push({ p, r: 1.9, n: nm(p), dot: true }); }
      }
      const subj = o.subject || [24, 18], sp = ll(subj[0], subj[1], R + 1);
      points.push({ p: sp, r: 6, n: nm(sp), tag: "subject" });
      const places = o.places || [[52, -40], [-8, 70], [35, 120], [-30, -60]].map((at, i) => ({ at, tag: "place" + (i + 1) }));
      for (const pl of places) {
        const p = ll(pl.at[0], pl.at[1], R + 1);
        points.push({ p, r: 4, n: nm(p), tag: pl.tag });
        lines.push(...KIT.arc(c, R + 1, p, sp, 0.18, 30, pl.tag));
      }
      const u = nm(sp), yaw = (Math.atan2(u[0], u[2]) * 180) / Math.PI, pitch = (Math.asin(u[1]) * 180) / Math.PI;
      return {
        ground: 0, spheres: [{ c, r: R }], lines, points,
        keys: [
          { at: 0, yaw: yaw - 70, pitch: 18, dist: 2100, fov: 32, tx: c[0], ty: c[1], tz: c[2], drop: 0.1, mark: 0.9, smoke: 0.25 },
          { at: 0.5, yaw: yaw - 25, pitch: pitch * 0.6 + 8, dist: 1600, fov: 33, tx: c[0], ty: c[1], tz: c[2], drop: 0.12, mark: 0.7, smoke: 0.2 },
          { at: 0.9, yaw: yaw + 14, pitch: pitch + 8, dist: 760, fov: 36, tx: sp[0], ty: sp[1], tz: sp[2], drop: 0.2, mark: 1, smoke: 0.3 },
          { at: 1, yaw: yaw + 18, pitch: pitch + 10, dist: 680, fov: 38, tx: sp[0], ty: sp[1], tz: sp[2], drop: 0.2, mark: 1, smoke: 0.6, fade: 0.4 },
        ],
      };
    },
  };

  /* ==========================================================================
     backdrop(canvas, opts): the 3D renderer.
       opts.scene   "city" | "network" | "terrain" | "stacks" | "globe" | builder fn
                    (or data-scene on the canvas); scene options pass through opts
       opts.seed    layout seed (or data-seed)
       opts.keys    camera keyframes, replacing the scene's defaults:
                    [{at: 0..1, yaw, pitch, dist, fov, tx, ty, tz, drop, shift, mark, smoke, fade}]
                    yaw/pitch in degrees; t* = the point looked at; drop = how far below the
                    middle of the screen that point sits (0.2 = 20% of the height, so it clears
                    centred text); shift = the same sideways (0.18 puts it right of centre, for
                    cards on the left; ignored under 760px); mark = 0..1 accent on what is
                    tagged; smoke = 0..0.6 haze over the scene (more draws as 0.6); fade = 0..1 wash to --paper.
       opts.mode    "scroll" (default: keys follow setProgress) or "shot" (the camera glides
                    to whatever shot() was last given; used by world stages)
       opts.still   draw only when asked (no drift, no loop): galleries, thumbnails
       opts.onFrame called after every frame (world stages use it to place pins)
     Returns { setProgress(p), shot(key, instant), project(tagOrPoint), refresh(), scene }.
     Drawing is painter's algorithm on a 2D canvas: back-face culling, near-plane
     clipping, depth fog that warms towards the horizon (--scene-glow), ink outlines,
     screen-space hatching on dark faces, a soft gradient from base to top on walls.
     ========================================================================== */
  const KEY0 = { yaw: 0, pitch: 35, dist: 800, fov: 34, tx: 0, ty: 0, tz: 0, drop: 0, shift: 0, mark: 0, smoke: 0.3, fade: 0 };

  function backdrop(canvas, o = {}) {
    const ctx = canvas.getContext("2d");
    const host = canvas.closest(".dossier") || document.documentElement;
    const seed = o.seed || +canvas.dataset.seed || 11;
    const rnd = rng(seed);
    const name = o.scene || canvas.dataset.scene || "city";
    const build = typeof name === "function" ? name : SCENES[name] || SCENES.city;
    const S = build(rnd, o, KIT);
    if (S.ring) (S.rings = S.rings || []).push({ tag: "subject", ...S.ring });
    const keys = (o.keys || S.keys || [{ at: 0 }]).map((k) => ({ ...KEY0, ...k })).sort((a, b) => a.at - b.at);
    const RM = reducedMotion(), calm = RM || !!o.still, shotMode = o.mode === "shot";
    const blobs = Array.from({ length: 16 }, () => ({ x: rnd() * 1.4 - 0.2, y: 0.2 + rnd() * 0.95, r: 0.16 + rnd() * 0.3, v: rnd(), a: 0.45 + rnd() * 0.55 }));
    const L = norm([-0.35, 0.8, -0.5]);
    const NEAR = 2, NODASH = [];
    /* Cost. The canvas gets a pixel budget rather than a fixed 2x, the smoke is painted once
       per size and palette and then copied, and nothing is drawn while nothing moves: no idle
       drift, no pulses, no pointer parallax. A frame stays a few milliseconds, so scrolling
       stays smooth on a laptop and a phone alike. */
    const BUDGET = 2.1e6, SMOKE = 0.6, OPEN_MS = 2800;
    let W = 1, H = 1, DPR = 1, pal = null, hatch = null, smokeC = null;
    let goal = 0, shown = 0, shownV = 0, raf = 0, onscreen = true;
    const born = performance.now();
    let last = born;
    let E, R, U, F, f, cx, cy, fogA = 0, fogB = 1;

    /* tags: where each one is, and how lit it is right now */
    const centres = {}, levels = {}, tagSet = new Set();
    let marked = new Set(["subject"]);
    (() => {
      const acc = {};
      const add = (tag, p) => { if (!tag) return; tagSet.add(tag); const a = acc[tag] || (acc[tag] = [0, 0, 0, 0]); a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; };
      (S.boxes || []).forEach((b) => add(b.tag, [(b.x0 + b.x1) / 2, b.y0 + (b.y1 - b.y0) * 0.5, (b.z0 + b.z1) / 2]));
      (S.points || []).forEach((p) => add(p.tag, p.p));
      (S.stops || []).forEach((s) => add(s.tag, s.p));
      (S.rings || []).forEach((r) => tagSet.add(r.tag));
      (S.lines || []).forEach((l) => l.tag && tagSet.add(l.tag));
      for (const t in acc) centres[t] = [acc[t][0] / acc[t][3], acc[t][1] / acc[t][3], acc[t][2] / acc[t][3]];
      Object.assign(centres, S.tags || {});
      tagSet.add("subject");
      Object.keys(centres).forEach((t) => tagSet.add(t));
      tagSet.forEach((t) => (levels[t] = t === "subject" ? 1 : 0));
    })();
    const lvl = (tag) => levels[tag] || 0;
    const markOf = (it, k) => (it.tag ? lvl(it.tag) : it.mark ? lvl("subject") : 0) * k.mark;

    /* Shot mode: every camera value rides a critically damped spring towards `target`.
       Distance springs in log space, so a zoom feels even from far to near. A new shot
       keeps the current velocity, so scrolling quickly through several cards gives one
       continuous flight instead of a string of restarts. */
    const OMEGA = 4.2, SCROLL_OMEGA = 8, EPS = 1e-4; // rad/s: a shot lands in about 1.1 s
    const fw = (p, v) => (p === "dist" ? Math.log(Math.max(1e-3, v)) : v);
    const bw = (p, v) => (p === "dist" ? Math.exp(v) : v);
    let cur = { ...keys[0] }, target = { ...keys[0] };
    const pos = {}, vel = {};
    const settle = () => { for (const p in KEY0) { pos[p] = fw(p, target[p]); vel[p] = 0; } cur = { ...target }; };
    settle();
    function resolveShot(s) {
      const out = { ...target, ...s }; // anything the shot leaves out keeps the previous shot's value
      if (s.focus && centres[s.focus] && s.tx == null) { [out.tx, out.ty, out.tz] = centres[s.focus]; }
      for (const k in KEY0) out[k] = +out[k];
      return out;
    }
    /* one exact step of a critically damped spring: no overshoot, stable for any dt */
    function spring(x, v, T, w, s) {
      const e = x - T, c = v + w * e, ex = Math.exp(-w * s);
      return [T + (e + c * s) * ex, (v - w * c * s) * ex];
    }

    function readPalette() {
      // tokens from the page; anything missing comes from a generated palette (o.palette or signal blue)
      const cs = getComputedStyle(host), def = palette(o.palette || { key: "#739ae5" });
      const g = (n) => { const v = cs.getPropertyValue(n).trim(); return parseColor(v || def[n]); };
      const haze = g("--scene-haze");
      pal = { sky: g("--scene-sky"), haze, glow: g("--scene-glow"), ground: g("--scene-ground"), lit: g("--scene-lit"), shade: g("--scene-shade"), dark: g("--scene-dark"), ink: g("--scene-ink"), mark: g("--scene-mark"), smoke: g("--scene-smoke"), paper: g("--paper") };
      // wall colours for the four sides (+x, -x, +z, -z) and whether each is hatched: fixed for a palette
      SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([nx, nz]) => { const t = sideT(nx, nz); return [mix(pal.dark, pal.shade, clamp(t * 1.3)), t >= 0.5 ? 0 : 0.6]; });
      SLAB = mix(pal.ground, pal.lit, 0.3);
      memo.clear(); inkMemo.clear();
      const s = Math.max(5, Math.round(6 * DPR)), pc = document.createElement("canvas");
      pc.width = pc.height = s;
      const p = pc.getContext("2d");
      p.strokeStyle = rgba(pal.ink, 0.55); p.lineWidth = Math.max(1, DPR * 0.75);
      p.beginPath(); p.moveTo(0, s); p.lineTo(s, 0); p.moveTo(-1, 1); p.lineTo(1, -1); p.moveTo(s - 1, s + 1); p.lineTo(s + 1, s - 1); p.stroke();
      hatch = ctx.createPattern(pc, "repeat");
      bakeSmoke();
    }
    /* the smoke is sixteen soft blobs: painted once at a reference strength, then copied
       each frame with globalAlpha, instead of sixteen screen-sized gradients per frame */
    function bakeSmoke() {
      smokeC = smokeC || document.createElement("canvas");
      smokeC.width = W; smokeC.height = H;
      const x = smokeC.getContext("2d"), m = Math.max(W, H);
      for (const b of blobs) {
        const X = b.x * W, Y = b.y * H, r = b.r * m, a = SMOKE * b.a * 0.5;
        const g = x.createRadialGradient(X, Y, 0, X, Y, r);
        g.addColorStop(0, rgba(pal.smoke, a)); g.addColorStop(0.55, rgba(pal.smoke, a * 0.45)); g.addColorStop(1, rgba(pal.smoke, 0));
        x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r);
      }
    }
    function resize() {
      const r = canvas.getBoundingClientRect(), area = Math.max(1, r.width * r.height);
      DPR = Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(BUDGET / area)));
      W = Math.max(1, Math.round(r.width * DPR)); H = Math.max(1, Math.round(r.height * DPR));
      canvas.width = W; canvas.height = H;
      readPalette(); draw(shotMode ? cur : sample(shown)); schedule();
    }
    function sample(p) {
      if (p <= keys[0].at) return { ...keys[0] };
      for (let i = 1; i < keys.length; i++) {
        const b = keys[i];
        if (p <= b.at) {
          const a = keys[i - 1], t = smooth((p - a.at) / (b.at - a.at || 1)), out = {};
          for (const k in KEY0) out[k] = lerp(a[k], b[k], t);
          return out;
        }
      }
      return { ...keys[keys.length - 1] };
    }
    function camera(k) {
      const yaw = (k.yaw * Math.PI) / 180, pit = (clamp(k.pitch, -89, 89) * Math.PI) / 180, T = [k.tx, k.ty, k.tz];
      E = [T[0] + k.dist * Math.cos(pit) * Math.sin(yaw), T[1] + k.dist * Math.sin(pit), T[2] + k.dist * Math.cos(pit) * Math.cos(yaw)];
      F = norm(sub(T, E)); R = norm(cross(F, [0, 1, 0])); U = cross(R, F);
      const half = (k.fov * Math.PI) / 360;
      f = Math.min(H / 2 / Math.tan(half), W / 2 / Math.tan(half * 0.9)); // portrait screens widen the view
      cx = W * (0.5 + (W / DPR >= 760 ? k.shift : 0)); cy = H * (0.5 + k.drop); // shift is ignored on phones, where cards span the width
      fogA = k.dist * 0.55; fogB = k.dist * 2.5;
    }
    const toCam = (p) => { const x = p[0] - E[0], y = p[1] - E[1], z = p[2] - E[2]; return [x * R[0] + y * R[1] + z * R[2], x * U[0] + y * U[1] + z * U[2], x * F[0] + y * F[1] + z * F[2]]; };
    const sx = (c) => cx + (c[0] / c[2]) * f, sy = (c) => cy - (c[1] / c[2]) * f;
    const fog = (z) => clamp((z - fogA) / (fogB - fogA));
    const fogTo = (base, fg, amt = 0.92) => mix(base, mix(pal.haze, pal.glow, fg), fg * amt); // far things take the horizon's colour
    const facing = (n, p) => !n || dot(n, sub(E, p)) > 0;
    function clipPoly(pts) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[2] > NEAR, ib = b[2] > NEAR;
        if (ia) out.push(a);
        if (ia !== ib) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
      }
      return out;
    }
    function trace(pts) { ctx.beginPath(); for (let i = 0; i < pts.length; i++) { const c = pts[i]; i ? ctx.lineTo(sx(c), sy(c)) : ctx.moveTo(sx(c), sy(c)); } ctx.closePath(); }
    function seg(a, b) {
      let A = toCam(a), B = toCam(b);
      if (A[2] <= NEAR && B[2] <= NEAR) return null;
      if (A[2] <= NEAR) { const t = (NEAR - A[2]) / (B[2] - A[2]); A = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, NEAR]; }
      else if (B[2] <= NEAR) { const t = (NEAR - B[2]) / (A[2] - B[2]); B = [B[0] + (A[0] - B[0]) * t, B[1] + (A[1] - B[1]) * t, NEAR]; }
      return [A, B];
    }

    /* --- primitives ---
       The hot path. Colour strings are memoised by base colour and a fog level (1/64 steps),
       each box projects its eight corners once, and boxes off screen are skipped. */
    let SIDES = null, SLAB = null;
    const memo = new Map(), inkMemo = new Map();
    function shade(base, fg) { // the fill colour and the three AO stops for a base colour at a fog level
      const lv = Math.round(fg * 64), key = (((base[0] | 0) << 16) | ((base[1] | 0) << 8) | (base[2] | 0)) * 128 + lv;
      let v = memo.get(key);
      if (!v) {
        const q = lv / 64, col = fogTo(base, q);
        v = [rgba(col), rgba(mix(col, pal.ink, 0.2 * (1 - q))), rgba(mix(col, pal.lit, 0.07))];
        if (memo.size > 6000) memo.clear();
        memo.set(key, v);
      }
      return v;
    }
    function inkAt(a) { const key = Math.round(clamp(a) * 255); let v = inkMemo.get(key); if (!v) { v = rgba(pal.ink, key / 255); inkMemo.set(key, v); } return v; }
    function face(c, base, hatchAmt, mk, ink, ao) { // c: corners already in camera space
      for (let i = 0; i < c.length; i++) if (c[i][2] <= NEAR) { c = clipPoly(c); break; }
      if (c.length < 3) return;
      let z = 0, top = Infinity, bot = -Infinity;
      for (const p of c) { z += p[2]; const y = sy(p); if (y < top) top = y; if (y > bot) bot = y; }
      z /= c.length;
      const fg = fog(z), sh = shade(base, fg);
      trace(c);
      if (ao && fg < 0.9 && bot - top > 14 * DPR) { // walls darken towards the ground: soft ambient occlusion
        const g = ctx.createLinearGradient(0, bot, 0, top);
        g.addColorStop(0, sh[1]); g.addColorStop(0.55, sh[0]); g.addColorStop(1, sh[2]);
        ctx.fillStyle = g;
      } else ctx.fillStyle = sh[0];
      ctx.fill();
      if (hatchAmt && fg < 0.85) { ctx.globalAlpha = (1 - fg) * hatchAmt; ctx.fillStyle = hatch; ctx.fill(); ctx.globalAlpha = 1; }
      if (mk > 0.01) { ctx.strokeStyle = rgba(mix(pal.ink, pal.mark, mk)); ctx.lineWidth = DPR * (1 + mk * 1.4); }
      else { ctx.strokeStyle = inkAt((1 - fg) * ink); ctx.lineWidth = DPR; }
      ctx.stroke();
    }
    const sideT = (nx, nz) => (nx * L[0] + nz * L[2] + 1) / 2;
    const CORN = Array.from({ length: 8 }, () => [0, 0, 0]); // corner i: x1 if i&1, y1 if i&2, z1 if i&4
    function box(b, k) {
      const { x0, x1, y0, y1, z0, z1 } = b, C = CORN;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, behind = false;
      for (let i = 0; i < 8; i++) {
        const X = (i & 1 ? x1 : x0) - E[0], Y = (i & 2 ? y1 : y0) - E[1], Z = (i & 4 ? z1 : z0) - E[2], p = C[i];
        p[0] = X * R[0] + Y * R[1] + Z * R[2]; p[1] = X * U[0] + Y * U[1] + Z * U[2]; p[2] = X * F[0] + Y * F[1] + Z * F[2];
        if (p[2] <= NEAR) { behind = true; continue; }
        const px = cx + (p[0] / p[2]) * f, py = cy - (p[1] / p[2]) * f;
        if (px < minX) minX = px; if (px > maxX) maxX = px; if (py < minY) minY = py; if (py > maxY) maxY = py;
      }
      if (minX === Infinity) return; // wholly behind the camera
      if (!behind && (maxX < 0 || minX > W || maxY < 0 || minY > H)) return; // wholly off screen
      const mk = markOf(b, k), tree = !!b.tree, ink = tree ? 0.32 : 0.6, S0 = SIDES;
      if (E[0] > x1) face([C[1], C[3], C[7], C[5]], S0[0][0], tree ? 0 : S0[0][1], mk, ink, !tree);
      if (E[0] < x0) face([C[4], C[6], C[2], C[0]], S0[1][0], tree ? 0 : S0[1][1], mk, ink, !tree);
      if (E[2] > z1) face([C[5], C[7], C[6], C[4]], S0[2][0], tree ? 0 : S0[2][1], mk, ink, !tree);
      if (E[2] < z0) face([C[0], C[2], C[3], C[1]], S0[3][0], tree ? 0 : S0[3][1], mk, ink, !tree);
      if (E[1] > y1) face([C[2], C[3], C[7], C[6]], tree ? pal.shade : mk > 0.001 ? mix(pal.lit, pal.mark, mk * 0.18) : pal.lit, 0, mk, tree ? 0.28 : 0.5, false);
    }
    function slab(s) {
      if (E[1] <= s.y1) return;
      face([toCam([s.x0, s.y1, s.z0]), toCam([s.x1, s.y1, s.z0]), toCam([s.x1, s.y1, s.z1]), toCam([s.x0, s.y1, s.z1])], SLAB, 0, 0, 0.26, false);
    }
    function line(a, b, color, alpha, width, dash) {
      const s = seg(a, b);
      if (!s) return;
      const fg = fog((s[0][2] + s[1][2]) / 2);
      if (fg > 0.98) return;
      ctx.strokeStyle = color === pal.ink ? inkAt(alpha * (1 - fg)) : rgba(color, alpha * (1 - fg)); ctx.lineWidth = width * DPR;
      if (dash) ctx.setLineDash([5 * DPR, 7 * DPR]);
      ctx.beginPath(); ctx.moveTo(sx(s[0]), sy(s[0])); ctx.lineTo(sx(s[1]), sy(s[1])); ctx.stroke();
      if (dash) ctx.setLineDash(NODASH);
    }
    function point(pt, k) {
      if (!facing(pt.n, pt.p)) return;
      const c = toCam(pt.p);
      if (c[2] <= NEAR) return;
      const fg = fog(c[2]), r = Math.max(0.8 * DPR, (pt.r * f) / c[2]), X = sx(c), Y = sy(c), mk = markOf(pt, k);
      if (pt.dot) { ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.fillStyle = rgba(fogTo(mix(pal.dark, pal.ink, 0.35), fg), 0.85); ctx.fill(); return; }
      const base = mix(pal.shade, pal.mark, mk);
      ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2);
      ctx.fillStyle = rgba(fogTo(base, fg, 0.9)); ctx.fill();
      ctx.strokeStyle = rgba(pal.ink, (1 - fg) * 0.7); ctx.lineWidth = DPR; ctx.stroke();
      if (r > 3 * DPR) { ctx.beginPath(); ctx.arc(X - r * 0.28, Y - r * 0.28, r * 0.55, 0, Math.PI * 2); ctx.fillStyle = rgba(fogTo(mix(pal.lit, pal.mark, mk * 0.5), fg, 0.9), 0.85); ctx.fill(); }
      if (mk > 0.01) {
        ctx.beginPath(); ctx.arc(X, Y, Math.max(r * 2, 9 * DPR), 0, Math.PI * 2);
        ctx.strokeStyle = rgba(pal.mark, mk * 0.85); ctx.lineWidth = 1.5 * DPR; ctx.setLineDash([4 * DPR, 4 * DPR]); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    function ridge(pts) {
      const base = -90, n = pts.length;
      const c = clipPoly(pts.concat([[pts[n - 1][0], base, pts[n - 1][2]], [pts[0][0], base, pts[0][2]]]).map(toCam));
      if (c.length < 3) return;
      let z = 0; for (const p of c) z += p[2]; z /= c.length;
      const fg = fog(z);
      trace(c); ctx.fillStyle = rgba(fogTo(mix(pal.shade, pal.lit, 0.35), fg)); ctx.fill();
      ctx.strokeStyle = rgba(pal.ink, (1 - fg) * 0.62); ctx.lineWidth = DPR;
      ctx.beginPath();
      let open = false;
      for (let i = 0; i < n - 1; i++) {
        const s = seg(pts[i], pts[i + 1]);
        if (!s) { open = false; continue; }
        if (!open) { ctx.moveTo(sx(s[0]), sy(s[0])); open = true; }
        ctx.lineTo(sx(s[1]), sy(s[1]));
      }
      ctx.stroke();
    }
    function sphere(s) {
      const c = toCam(s.c);
      if (c[2] <= s.r + NEAR) return;
      const X = sx(c), Y = sy(c), rad = (s.r * f) / Math.sqrt(Math.max(1, c[2] * c[2] - s.r * s.r));
      const lx = dot(L, R), ly = dot(L, U), fg = fog(c[2]);
      ctx.beginPath(); ctx.arc(X, Y, rad * 1.06, 0, Math.PI * 2); // atmosphere
      ctx.fillStyle = rgba(pal.glow, 0.35); ctx.fill();
      const g = ctx.createRadialGradient(X + lx * rad * 0.45, Y - ly * rad * 0.45, rad * 0.05, X, Y, rad);
      g.addColorStop(0, rgba(fogTo(pal.lit, fg))); g.addColorStop(0.6, rgba(fogTo(pal.shade, fg))); g.addColorStop(1, rgba(fogTo(pal.dark, fg * 0.5)));
      ctx.beginPath(); ctx.arc(X, Y, rad, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = rgba(pal.ink, 0.5); ctx.lineWidth = DPR; ctx.stroke();
    }
    function marker(p, m) {
      const c = toCam(p);
      if (c[2] <= NEAR || m < 0.01) return;
      ctx.beginPath(); ctx.arc(sx(c), sy(c), 7 * DPR, 0, Math.PI * 2);
      ctx.fillStyle = rgba(pal.mark, m); ctx.fill(); ctx.strokeStyle = rgba(pal.ink, m); ctx.lineWidth = DPR; ctx.stroke();
    }

    /* --- one frame --- */
    function draw(k) {
      if (!pal) return;
      camera(k);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      // sky: zenith, the horizon's glow, haze
      let g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, rgba(pal.sky)); g.addColorStop(0.62, rgba(pal.glow)); g.addColorStop(1, rgba(pal.haze));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // ground: glow far away, ground colour at your feet
      if (S.ground) {
        const G = S.ground, c = clipPoly([[-G, 0, -G], [G, 0, -G], [G, 0, G], [-G, 0, G]].map(toCam));
        if (c.length > 2) {
          let top = H; for (const p of c) top = Math.min(top, sy(p));
          g = ctx.createLinearGradient(0, Math.max(0, top), 0, H);
          g.addColorStop(0, rgba(pal.glow)); g.addColorStop(0.45, rgba(mix(pal.ground, mix(pal.haze, pal.glow, 0.5), 0.35))); g.addColorStop(1, rgba(pal.ground));
          trace(c); ctx.fillStyle = g; ctx.fill();
        }
      }
      if (S.spheres) for (const s of S.spheres) sphere(s);
      if (S.slabs) for (const s of S.slabs) slab(s);
      if (S.lines) for (const l of S.lines) {
        if (!facing(l.n, l.a)) continue;
        const m = l.tag ? lvl(l.tag) * k.mark : 0;
        if (m > 0.01) line(l.a, l.b, mix(pal.ink, pal.mark, Math.min(1, m * 1.2)), 0.3 + m * 0.6, 1 + m * 0.9, l.dash);
        else line(l.a, l.b, pal.ink, l.alpha || (l.dash ? 0.3 : 0.16), 1, l.dash);
      }
      if (S.rings) for (const rg of S.rings) {
        const m = lvl(rg.tag) * k.mark;
        if (m < 0.01) continue;
        const { c: rc, r } = rg, n = 56;
        for (let i = 0; i < n; i++) {
          const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
          line([rc[0] + Math.cos(a0) * r, rc[1], rc[2] + Math.sin(a0) * r], [rc[0] + Math.cos(a1) * r, rc[1], rc[2] + Math.sin(a1) * r], pal.mark, m * 0.9, 1.6, i % 2 === 1);
        }
      }
      if (S.edges && S.points) for (const [a, b, m] of S.edges) {
        if (m) { const v = lvl("subject") * k.mark; line(S.points[a].p, S.points[b].p, mix(pal.ink, pal.mark, v), 0.35 + v * 0.5, 1 + v * 0.6); }
        else line(S.points[a].p, S.points[b].p, pal.ink, 0.3, 1);
      }
      // painter's sort of everything that occludes
      const items = [];
      if (S.boxes) for (const b of S.boxes) items.push([dot(sub([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2], E), F), 0, b]);
      if (S.points) for (const p of S.points) items.push([dot(sub(p.p, E), F), 1, p]);
      if (S.ridges) for (const r of S.ridges) items.push([dot(sub(r[r.length >> 1], E), F), 2, r]);
      items.sort((a, b) => b[0] - a[0]);
      for (const it of items) it[1] === 0 ? box(it[2], k) : it[1] === 1 ? point(it[2], k) : ridge(it[2]);
      if (S.route) for (let i = 0; i < S.route.length - 1; i++) line(S.route[i], S.route[i + 1], pal.mark, 0.5 + k.mark * 0.5, 2.2, i % 2 === 1);
      if (S.stops) for (const s of S.stops) marker(s.p, lvl(s.tag) * k.mark);
      // atmosphere: glow at the top, smoke, a wash to paper at the end
      g = ctx.createLinearGradient(0, 0, 0, H * 0.4);
      g.addColorStop(0, rgba(pal.glow, 0.55)); g.addColorStop(1, rgba(pal.glow, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.4);
      if (k.smoke > 0.01 && smokeC) { ctx.globalAlpha = Math.min(1, k.smoke / SMOKE); ctx.drawImage(smokeC, 0, 0); ctx.globalAlpha = 1; }
      if (!shotMode) {
        g = ctx.createLinearGradient(0, H * 0.72, 0, H);
        g.addColorStop(0, rgba(pal.paper, 0)); g.addColorStop(1, rgba(pal.paper, 0.75));
        ctx.fillStyle = g; ctx.fillRect(0, H * 0.72, W, H * 0.28);
      }
      if (k.fade > 0.001) { ctx.fillStyle = rgba(pal.paper, k.fade); ctx.fillRect(0, 0, W, H); }
      if (o.onFrame) o.onFrame(api);
    }

    let moving = true;
    function frame(t) {
      raf = 0;
      const dt = Math.min(250, Math.max(0, t - last)), s = dt / 1000; last = t; // a long gap (throttled tab) catches up in one step
      let k;
      moving = false;
      if (shotMode) {
        for (const p in KEY0) {
          const T = fw(p, target[p]), tol = EPS * (1 + Math.abs(T));
          if (calm || (Math.abs(pos[p] - T) < tol && Math.abs(vel[p]) < tol * OMEGA)) { pos[p] = T; vel[p] = 0; continue; }
          [pos[p], vel[p]] = spring(pos[p], vel[p], T, OMEGA, s);
          moving = true;
        }
        for (const p in KEY0) cur[p] = bw(p, pos[p]);
        k = { ...cur };
      } else {
        if (calm || (Math.abs(goal - shown) < 1e-5 && Math.abs(shownV) < 1e-4)) { shown = goal; shownV = 0; }
        else { [shown, shownV] = spring(shown, shownV, goal, SCROLL_OMEGA, s); moving = true; }
        k = sample(shown);
        // establishing shot: on load the camera starts a little further out and settles in
        const open = (t - born) / OPEN_MS;
        if (!calm && open < 1) { k.dist *= 1 + Math.pow(1 - Math.max(0, open), 4) * 0.32; moving = true; }
      }
      const fade = calm ? 1 : 1 - Math.exp(-dt / 260);
      tagSet.forEach((tg) => { const want = marked.has(tg) ? 1 : 0, d = want - levels[tg]; if (Math.abs(d) > 2e-3) { levels[tg] += d * fade; moving = true; } else levels[tg] = want; });
      draw(k);
      if (moving) schedule();
    }
    function schedule() { if (!raf && onscreen && !document.hidden && pal) raf = requestAnimationFrame(frame); }

    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { onscreen = es[es.length - 1].isIntersecting; if (onscreen) last = performance.now(); schedule(); }, { rootMargin: "80px" }).observe(canvas);
    document.addEventListener("visibilitychange", () => { last = performance.now(); schedule(); });
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas); else window.addEventListener("resize", resize);

    const api = {
      setProgress(p) {
        goal = clamp(p);
        if (calm) { shown = goal; shownV = 0; }
        if (raf === 0) last = performance.now();
        schedule();
      },
      /* shot({focus, marks, yaw, pitch, dist, ...}, instant): fly to a shot; marks lists the tags to light */
      shot(s = {}, instant) {
        target = resolveShot(s);
        marked = new Set(s.marks || (s.focus ? [s.focus] : ["subject"]));
        if (instant || calm) { settle(); tagSet.forEach((tg) => (levels[tg] = marked.has(tg) ? 1 : 0)); }
        if (raf === 0) last = performance.now(); // a flight starts from rest time, not from the last frame
        schedule();
      },
      /* where a tag (or a world point) is on the canvas, in CSS pixels */
      project(t) {
        const p = typeof t === "string" ? centres[t] : t;
        if (!p || !E) return null;
        const c = toCam(p);
        if (c[2] <= NEAR) return null;
        const hidden = !!S.spheres && S.spheres.some((s) => { const n = norm(sub(p, s.c)); return dot(n, sub(E, p)) < 0; });
        return { x: sx(c) / DPR, y: sy(c) / DPR, hidden };
      },
      refresh() { readPalette(); schedule(); },
      scene: S, tags: centres,
      get progress() { return shown; },
      get size() { return [W / DPR, H / DPR]; },
      get camera() { return shotMode ? { ...cur } : sample(shown); },
    };
    resize();
    requestAnimationFrame(() => canvas.classList.add("is-ready"));
    return api;
  }

  /* ==========================================================================
     hero(el, opts): .dz-hero holds a sticky .dz-hero-pin with a canvas.dz-backdrop
     and N .dz-hero-step blocks. Scrolling through the hero shows one step at a time
     and moves the backdrop camera from its first keyframe to its last.
     ========================================================================== */
  function hero(el, o = {}) {
    const steps = [...el.querySelectorAll(".dz-hero-step")];
    el.style.setProperty("--steps", steps.length);
    const canvas = el.querySelector("canvas.dz-backdrop");
    const bd = canvas ? backdrop(canvas, o) : null;
    let cur = -1;
    track((vh) => {
      const p = progress(el, vh);
      const i = Math.min(steps.length - 1, Math.floor(p * steps.length));
      if (i !== cur) { steps.forEach((s, k) => s.classList.toggle("is-on", k === i)); cur = i; }
      if (bd) bd.setProgress(p);
    });
    return { backdrop: bd, el };
  }

  /* ==========================================================================
     Effects: run when an element turns on.
     ========================================================================== */
  /* "2-5, 8, 10-" -> test(i). 0 is the state before the first card. */
  function parseWhen(s) {
    const parts = String(s).split(",").map((x) => x.trim()).filter(Boolean).map((x) => {
      const m = x.match(/^(\d+)?\s*(-)?\s*(\d+)?$/);
      if (!m) return () => false;
      const a = m[1] != null ? +m[1] : 0, b = m[2] ? (m[3] != null ? +m[3] : Infinity) : a;
      return (i) => i >= a && i <= b;
    });
    return (i) => parts.some((t) => t(i));
  }
  function type(el) {
    if (!el.__chars) {
      const chars = [];
      const walk = (n) => [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const ch of c.textContent) { const s = document.createElement("span"); s.className = "dz-ch"; s.textContent = ch; frag.appendChild(s); chars.push(s); }
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      });
      walk(el);
      el.__chars = chars;
    }
    const chars = el.__chars;
    cancelAnimationFrame(el.__raf);
    if (reducedMotion()) { chars.forEach((c) => c.classList.add("is-in")); return; }
    chars.forEach((c) => c.classList.remove("is-in"));
    const speed = Math.min(+el.dataset.type || 24, 2200 / Math.max(1, chars.length)), t0 = performance.now() + (+el.dataset.delay || 300);
    let shownN = 0;
    const tick = (t) => {
      const n = Math.min(chars.length, Math.max(0, Math.floor((t - t0) / speed)));
      while (shownN < n) chars[shownN++].classList.add("is-in");
      if (shownN < chars.length) el.__raf = requestAnimationFrame(tick);
    };
    el.__raf = requestAnimationFrame(tick);
  }
  function count(el) {
    const raw = el.dataset.count, to = parseFloat(raw), dec = (raw.split(".")[1] || "").length;
    const fmt = (v) => (el.dataset.prefix || "") + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (el.dataset.suffix || "");
    cancelAnimationFrame(el.__raf);
    if (reducedMotion()) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = +el.dataset.dur || 1200;
    const tick = (t) => { const k = easeOut(clamp((t - t0) / dur)); el.textContent = fmt(to * k); if (k < 1) el.__raf = requestAnimationFrame(tick); };
    el.__raf = requestAnimationFrame(tick);
  }
  function countdown(el, on) {
    clearInterval(el.__iv);
    const total = +el.dataset.countdown;
    const show = (s) => { el.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
    let s = total;
    show(s);
    if (on) el.__iv = setInterval(() => { s = Math.max(0, s - 1); show(s); if (!s) clearInterval(el.__iv); }, 1000);
  }
  function each(n, sel, fn) { if (n.matches && n.matches(sel)) fn(n); n.querySelectorAll(sel).forEach(fn); }
  function activate(n) { each(n, "[data-type]", type); each(n, "[data-count]", count); each(n, "[data-countdown]", (e) => countdown(e, true)); }
  function deactivate(n) { each(n, "[data-countdown]", (e) => countdown(e, false)); }

  /* camTo(el, x, y, zoom): centre the point (x, y), given as 0..1 of the base view, at `zoom`.
     On an <svg> it tweens the viewBox (always crisp). On any other element it sets a CSS transform.
     CSS var --cam-shift-y (fraction of the view) moves the focus down, e.g. on phones where a
     panel covers the top of the screen. */
  function camTo(t, x, y, z = 1, dur = 1400) {
    if (t instanceof SVGSVGElement) {
      const base = t.__base || (t.__base = (t.getAttribute("viewBox") || "0 0 1000 1000").split(/[\s,]+/).map(Number));
      const shift = parseFloat(getComputedStyle(t).getPropertyValue("--cam-shift-y")) || 0;
      const w = base[2] / z, h = base[3] / z;
      const to = [base[0] + x * base[2] - w / 2, base[1] + y * base[3] - h / 2 - shift * h, w, h];
      const from = (t.__vb || base).slice();
      cancelAnimationFrame(t.__raf);
      const set = (vb) => { t.__vb = vb; t.setAttribute("viewBox", vb.map((v) => v.toFixed(2)).join(" ")); };
      if (reducedMotion() || !dur) { set(to); return; }
      const t0 = performance.now();
      const step = (now) => { const k = ease(clamp((now - t0) / dur)); set(from.map((v, i) => lerp(v, to[i], k))); if (k < 1) t.__raf = requestAnimationFrame(step); };
      t.__raf = requestAnimationFrame(step);
    } else {
      t.style.transformOrigin = `${x * 100}% ${y * 100}%`;
      t.style.transform = `translate(${(0.5 - x) * 100}%, ${(0.5 - y) * 100}%) scale(${z})`;
    }
  }

  /* A fake mouse that glides to an element inside the pinned screen and clicks it. */
  function makeCursor(pin) {
    const el = document.createElement("div");
    el.className = "dz-cursor"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 2.5v17l4.4-4.1 3 6.5 2.9-1.3-3-6.4 6-.3z" fill="#fff" stroke="#111115" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    pin.appendChild(el);
    let x = null, y = null, t1 = 0, t2 = 0;
    return {
      click(target) {
        const pr = pin.getBoundingClientRect(), r = target.getBoundingClientRect();
        const tx = r.left - pr.left + Math.min(r.width * 0.5, 60), ty = r.top - pr.top + r.height * 0.55;
        if (x == null) { el.style.transition = "none"; el.style.transform = `translate(${tx + 140}px, ${ty + 110}px)`; el.getBoundingClientRect(); el.style.transition = ""; }
        x = tx; y = ty;
        el.classList.add("is-on");
        el.style.transform = `translate(${x}px, ${y}px)`;
        clearTimeout(t1); clearTimeout(t2);
        t1 = setTimeout(() => {
          target.classList.add("is-pressed"); el.classList.add("is-press");
          t2 = setTimeout(() => { target.classList.remove("is-pressed"); el.classList.remove("is-press"); }, 650);
        }, reducedMotion() ? 0 : 800);
      },
      hide() { el.classList.remove("is-on"); },
    };
  }

  /* ==========================================================================
     stage(el, opts): .dz-stage > .dz-pin (sticky device) + .dz-steps (cards).
     A card becomes active when its top crosses `line` (default 62% down the
     viewport). Step numbers are 1-based per stage; 0 is the state before the
     first card. On every change:
       [data-when="1-3,6"]  inside the stage: .is-on while the step is in range (fades in/out)
       [data-hot="4-"]      inside the stage: .is-hot while in range (stays visible; for selection)
       data-cam="x y zoom"  on a step: camera for .dz-cam (or data-cam-for="#id"), held until changed
       data-click="#sel"    on a step: the cursor glides to that element and clicks it (forward only)
       data-mode="name"     on a step: sets data-mode on the stage for CSS, held until changed
       data-shot="..."      on a step, in a WORLD stage (a canvas.dz-world in the pin): fly the 3D
                            camera, held until changed. "focus=depot dist=420 yaw=20 pitch=30",
                            JSON, or a name from opts.shots. marks=a,b lights several tags.
       [data-pin="tag"]     in a world stage: an HTML label that follows that tag on screen
     The pin can hold anything: a device (default), a bare full-bleed world or map
     (data-frame="bare" on the stage), a phone (data-frame="phone"), a sheet of
     paper (data-frame="paper"). Nothing requires a screen.
     opts.onStep(i, stepEl, prev) runs after each change; opts.world = scene options.
     ========================================================================== */
  function stage(el, o = {}) {
    const pin = el.querySelector(".dz-pin");
    const steps = [...el.querySelectorAll(".dz-step")];
    const whens = [...el.querySelectorAll("[data-when]")].filter((n) => !n.classList.contains("dz-step")).map((n) => ({ n, on: false, test: parseWhen(n.dataset.when) }));
    const hots = [...el.querySelectorAll("[data-hot]")].map((n) => ({ n, on: false, test: parseWhen(n.dataset.hot) }));
    let cursor = null, cur = -1, camKey = null, shotKey = null;
    /* a 3D world as the stage */
    const worldCanvas = pin.querySelector("canvas.dz-world");
    const pins = [...pin.querySelectorAll("[data-pin]")];
    /* a label fades out when its place is hidden, off the canvas, or too near the top for the label to fit */
    const place = (bd) => {
      const [w, h] = bd.size;
      for (const p of pins) {
        const q = bd.project(p.dataset.pin);
        p.classList.toggle("is-away", !q || q.hidden === true || q.y < 44 || q.y > h || q.x < 0 || q.x > w);
        if (q) p.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
      }
    };
    const world = worldCanvas ? backdrop(worldCanvas, { ...(o.world || {}), mode: "shot", onFrame: pins.length ? place : null }) : null;
    const parseShot = (v) => {
      if (!v) return {};
      v = v.trim();
      if (v[0] === "{") { try { return JSON.parse(v); } catch (e) { return {}; } }
      if (o.shots && o.shots[v]) return o.shots[v];
      const out = {};
      for (const part of v.split(/\s+/)) { const [k, val] = part.split("="); if (val == null) continue; out[k] = k === "marks" ? val.split(",") : isNaN(+val) ? val : +val; }
      return out;
    };
    function held(attr, upto) { for (let k = upto - 1; k >= 0; k--) if (steps[k].hasAttribute(attr)) return [steps[k].getAttribute(attr), steps[k]]; return [null, null]; }
    function apply(i) {
      if (i === cur) return;
      const prev = cur;
      cur = i;
      el.dataset.step = i;
      el.dataset.mode = held("data-mode", i)[0] || "";
      for (const w of whens) { const on = w.test(i); if (on !== w.on) { w.on = on; w.n.classList.toggle("is-on", on); on ? activate(w.n) : deactivate(w.n); } }
      for (const h of hots) { const on = h.test(i); if (on !== h.on) { h.on = on; h.n.classList.toggle("is-hot", on); } }
      const [cam, camStep] = held("data-cam", i);
      const key = cam || el.dataset.camStart || "0.5 0.5 1";
      if (key !== camKey) {
        camKey = key;
        const sel = (camStep && camStep.dataset.camFor) || el.dataset.camFor;
        const target = sel ? el.querySelector(sel) : el.querySelector(".dz-cam");
        const [x, y, z] = key.split(/[\s,]+/).map(Number);
        if (target) camTo(target, x, y, z || 1, prev < 0 ? 0 : 1400);
      }
      if (world) {
        const shot = held("data-shot", i)[0] || el.dataset.shotStart || "";
        if (shot !== shotKey) {
          shotKey = shot;
          const sh = parseShot(shot), marks = sh.marks || (sh.focus ? [sh.focus] : ["subject"]);
          world.shot(sh, prev < 0);
          for (const p of pins) p.classList.toggle("is-mark", marks.includes(p.dataset.pin));
        }
      }
      steps.forEach((s, k) => s.classList.toggle("is-active", k === i - 1));
      const s = steps[i - 1];
      if (s && i > prev && prev >= 0 && s.dataset.click) {
        const t = el.querySelector(s.dataset.click);
        if (t) { cursor = cursor || makeCursor(pin); cursor.click(t); }
      }
      if (cursor && !(s && s.dataset.click && i > prev)) cursor.hide(); // the cursor only lives for its own step
      if (o.onStep) o.onStep(i, s, prev);
    }
    const line = o.line || 0.62;
    track((vh) => {
      let i = 0;
      for (let k = 0; k < steps.length; k++) {
        const c = steps[k].querySelector(".dz-card") || steps[k];
        if (c.getBoundingClientRect().top < vh * line) i = k + 1; else break;
      }
      apply(i);
    });
    return { el, world, get step() { return cur; } };
  }

  /* ==========================================================================
     map(svg, opts): procedural street map under your own marks.
       opts.seed, opts.angle (grid rotation, degrees, default -12),
       opts.river (0..1 down the view, or false), opts.road (street width, units)
     Uses the svg's viewBox (default 0 0 1000 1000). Draw zones, pins and labels in
     the same coordinates after it; they move with data-cam.
     ========================================================================== */
  function map(svg, o = {}) {
    const rnd = rng(o.seed || 3);
    if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", "0 0 1000 1000");
    const [vx, vy, vw, vh] = svg.getAttribute("viewBox").split(/[\s,]+/).map(Number);
    const pad = Math.max(vw, vh) * 0.38, ang = ((o.angle ?? -12) * Math.PI) / 180, ca = Math.cos(ang), sa = Math.sin(ang);
    const mx = vx + vw / 2, my = vy + vh / 2;
    const rx = (x, y) => mx + (x - mx) * ca - (y - my) * sa, ry = (x, y) => my + (x - mx) * sa + (y - my) * ca;
    const pt = (x, y) => `${rx(x, y).toFixed(1)} ${ry(x, y).toFixed(1)}`;
    const quad = (x0, y0, x1, y1) => `M${pt(x0, y0)}L${pt(x1, y0)}L${pt(x1, y1)}L${pt(x0, y1)}Z`;
    const cuts = (a, b) => { const out = [a]; let v = a; while (v < b) { v += 44 + rnd() * 56; out.push(v); } return out; };
    const xs = cuts(vx - pad, vx + vw + pad), ys = cuts(vy - pad, vy + vh + pad), road = o.road || 9;
    let blocks = "", bld = "", parks = "";
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const x0 = xs[i] + road / 2, x1 = xs[i + 1] - road / 2, y0 = ys[j] + road / 2, y1 = ys[j + 1] - road / 2;
      if (rnd() < 0.05) { parks += quad(x0, y0, x1, y1); continue; }
      blocks += quad(x0, y0, x1, y1);
      const ccx = rx((x0 + x1) / 2, (y0 + y1) / 2), ccy = ry((x0 + x1) / 2, (y0 + y1) / 2);
      if (ccx < vx - 80 || ccx > vx + vw + 80 || ccy < vy - 80 || ccy > vy + vh + 80) continue;
      const nx = Math.max(1, Math.round((x1 - x0) / 24)), ny = Math.max(1, Math.round((y1 - y0) / 24)), w = (x1 - x0) / nx, h = (y1 - y0) / ny;
      for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) {
        if (rnd() < 0.2) continue;
        const m = 2 + rnd() * 2.5;
        bld += quad(x0 + a * w + m, y0 + b * h + m, x0 + (a + 1) * w - m, y0 + (b + 1) * h - m);
      }
    }
    let water = "";
    if (o.river !== false) {
      const top = [], bot = [], at = o.river ?? 0.82;
      for (let t = 0; t <= 1.0001; t += 0.04) {
        const x = vx - pad + t * (vw + 2 * pad), y = vy + vh * at + Math.sin(t * 6 + 1.3) * vh * 0.05 + Math.sin(t * 13) * vh * 0.012;
        top.push(`${x.toFixed(1)} ${(y - 18).toFixed(1)}`); bot.unshift(`${x.toFixed(1)} ${(y + 18).toFixed(1)}`);
      }
      water = `M${top.join("L")}L${bot.join("L")}Z`;
    }
    let majors = "";
    for (let k = 0; k < 2; k++) {
      const y0 = vy + vh * (0.22 + k * 0.4 + rnd() * 0.08);
      majors += `M${vx - pad} ${y0.toFixed(1)}C${vx + vw * 0.3} ${(y0 + (rnd() - 0.5) * 220).toFixed(1)} ${vx + vw * 0.7} ${(y0 + (rnd() - 0.5) * 220).toFixed(1)} ${vx + vw + pad} ${(y0 + (rnd() - 0.5) * 120).toFixed(1)}`;
    }
    const x0 = vx + vw * (0.62 + rnd() * 0.1);
    majors += `M${x0.toFixed(1)} ${vy - pad}C${(x0 - 160).toFixed(1)} ${vy + vh * 0.35} ${(x0 + 120).toFixed(1)} ${vy + vh * 0.65} ${(x0 - 60).toFixed(1)} ${vy + vh + pad}`;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "ui-map-base");
    g.setAttribute("aria-hidden", "true");
    g.innerHTML = `<rect class="m-bg" x="${vx - pad}" y="${vy - pad}" width="${vw + 2 * pad}" height="${vh + 2 * pad}"/><path class="m-block" d="${blocks}"/><path class="m-park" d="${parks}"/><path class="m-bldg" d="${bld}"/>${water ? `<path class="m-water" d="${water}"/>` : ""}<path class="m-major" d="${majors}"/>`;
    svg.insertBefore(g, svg.firstChild);
    return svg;
  }

  /* graph(svg, opts): link-analysis graph.
       opts.label (centre caption), opts.seed,
       opts.rings [{n, r: 0..1 of the radius, cls: "g-a"|"g-b"|"g-c", hot: how many are flagged}]
     Nodes pop in and edges draw on when an ancestor has .is-on. */
  function graph(svg, o = {}) {
    const rnd = rng(o.seed || 5);
    if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", "0 0 300 260");
    const vb = svg.getAttribute("viewBox").split(/[\s,]+/).map(Number);
    const cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2, R = Math.min(vb[2], vb[3]) / 2 - 14;
    const rings = o.rings || [{ n: 5, r: 0.5, cls: "g-c", hot: 2 }, { n: 11, r: 0.95, cls: "g-a" }];
    const glyph = '<circle class="glyph" cy="-2.6" r="3.2"/><path class="glyph" d="M-5.6 6.6a5.6 4.8 0 0 1 11.2 0z"/>';
    let edges = "", nodes = "", i = 1;
    rings.forEach((ring) => {
      const off = rnd() * Math.PI * 2;
      for (let k = 0; k < ring.n; k++) {
        const a = off + (k / ring.n) * Math.PI * 2 + (rnd() - 0.5) * 0.3, rr = R * ring.r * (0.9 + rnd() * 0.12);
        const x = (cx + Math.cos(a) * rr).toFixed(1), y = (cy + Math.sin(a) * rr * 0.9).toFixed(1), hot = k < (ring.hot || 0) ? " is-flag" : "";
        edges += `<line class="g-edge ${ring.cls || ""}${hot}" pathLength="1" style="--i:${i}" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`;
        nodes += `<g class="g-node ${ring.cls || ""}${hot}" transform="translate(${x} ${y})"><g class="g-pop" style="--i:${i}"><circle class="bg" r="10"/>${glyph}</g></g>`;
        i++;
      }
    });
    const centre = `<g class="g-node g-centre" transform="translate(${cx} ${cy})"><g class="g-pop" style="--i:0"><circle class="bg" r="14"/><g transform="scale(1.3)">${glyph}</g></g>${o.label ? `<text class="g-label" y="27">${esc(o.label)}</text>` : ""}</g>`;
    svg.insertAdjacentHTML("beforeend", `<g class="g-edges">${edges}</g><g class="g-nodes">${nodes}</g>${centre}`);
    return svg;
  }

  /* ==========================================================================
     chapters(nav): <nav class="dz-chapnav" data-chapters="Signals|Profile|…">.
     The active chapter is the data-chapter of the last [data-chapter] element whose
     card has crossed 62% of the viewport. Hidden while the hero is on screen.
     Links with class .dz-chap and href="#ch-N" jump to chapter N.
     ========================================================================== */
  function goChapter(n) {
    const first = document.querySelector(`[data-chapter="${n}"]`);
    if (!first) return;
    const card = first.querySelector(".dz-card") || first;
    const y = card.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4;
    window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" });
  }
  function chapters(nav) {
    const names = (nav.dataset.chapters || "").split("|").map((s) => s.trim()).filter(Boolean);
    nav.setAttribute("aria-label", nav.getAttribute("aria-label") || "Chapters");
    nav.innerHTML = `<div class="dz-chapnav-plate"><span class="lbl">Chapters</span><ol>${names.map((n, i) => `<li><button type="button" data-n="${i + 1}" aria-label="Chapter ${i + 1}: ${esc(n)}"><b>${i + 1}</b><span class="t">${esc(n)}</span></button></li>`).join("")}</ol></div>`;
    const btns = [...nav.querySelectorAll("button")];
    nav.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) goChapter(b.dataset.n); });
    const marks = [...document.querySelectorAll("[data-chapter]")];
    const heroEl = document.querySelector(".dz-hero");
    let cur = -1, shown = null;
    track((vh) => {
      let c = 0;
      for (const m of marks) { const r = (m.querySelector(".dz-card") || m).getBoundingClientRect(); if (r.top < vh * 0.62) c = +m.dataset.chapter; }
      if (c !== cur) {
        cur = c;
        btns.forEach((b) => { const n = +b.dataset.n; b.classList.toggle("is-on", n === c); b.classList.toggle("is-past", n < c); if (n === c) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      }
      const show = !heroEl || heroEl.getBoundingClientRect().bottom < vh * 0.5;
      if (show !== shown) { shown = show; nav.classList.toggle("is-on", show); }
    });
  }

  /* ==========================================================================
     notes(): yellow explainer notes tucked under a card's bottom edge.
       <aside class="dz-note"><p>The short version.</p>
         <div class="dz-note-more"><h4>Sheet title</h4><p>...</p><h5>Run-in head</h5><p>...</p></div>
       </aside>
     A note with a .dz-note-more block opens it in a sheet: the note itself grows into a
     centred panel over a dark shield (a FLIP morph on a spring; the content inside is
     counter-scaled, so text never stretches), and Esc, the shield or the close button
     shrink it back into place. An <h5> followed by a <p> becomes a run-in head:
     "HEAD — text". An optional <span class="lbl"> in a note runs into its first line.
     ========================================================================== */
  function notes() {
    const all = [...document.querySelectorAll(".dz-note")];
    for (const n of all) {
      const lbl = n.querySelector(":scope > .lbl"), p = lbl && lbl.nextElementSibling;
      if (p && p.tagName === "P") p.prepend(lbl);
    }
    const list = all.filter((n) => n.querySelector(".dz-note-more"));
    for (const n of all) if (!list.includes(n)) n.querySelectorAll(".dz-note-open").forEach((b) => b.remove());
    if (!list.length) return;

    const ICON = '<svg viewBox="0 0 15 15" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="M8.5 1.5h5v5M13.5 1.5 8.5 6.5M6.5 13.5h-5v-5M1.5 13.5l5-5"/></svg>';
    const CLOSE = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13"/></svg>';
    const dlg = document.createElement("dialog");
    dlg.className = "dz-sheet";
    dlg.setAttribute("aria-labelledby", "dz-sheet-title");
    dlg.innerHTML = `<div class="dz-sheet-shield"></div><div class="dz-sheet-card"><div class="dz-sheet-in"><header class="dz-sheet-head"><h3 id="dz-sheet-title"></h3><button type="button" class="dz-sheet-close" aria-label="Close">${CLOSE}</button></header><div class="dz-sheet-body"></div></div></div>`;
    rootEl().appendChild(dlg);
    const shield = dlg.querySelector(".dz-sheet-shield"), card = dlg.querySelector(".dz-sheet-card"), inner = dlg.querySelector(".dz-sheet-in");
    const title = dlg.querySelector("h3"), body = dlg.querySelector(".dz-sheet-body");
    let note = null, ghost = null, state = "closed", pending = false, anims = [], saved = null;

    /* a damped spring from rest, 0 -> 1; zeta < 1 allows a hair of overshoot */
    const springAt = (t, w, z) => {
      if (z >= 1) return 1 - (1 + w * t) * Math.exp(-w * t);
      const wd = w * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
    };
    /* keyframes for the card (moving and scaling, corners kept round) and for its content
       (scaled the other way, so it stays its real size and is simply uncovered) */
    function morph(a, b, ms, w, z) {
      const N = Math.max(16, Math.round(ms / 14)), R = 10, card = [], content = [];
      for (let i = 0; i <= N; i++) {
        const p = i === N ? 1 : springAt((i / N) * (ms / 1000), w, z);
        const x = lerp(a.x, b.x, p), y = lerp(a.y, b.y, p), sx = Math.max(0.02, lerp(a.sx, b.sx, p)), sy = Math.max(0.02, lerp(a.sy, b.sy, p));
        card.push({ offset: i / N, transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, borderRadius: `${(R / sx).toFixed(2)}px / ${(R / sy).toFixed(2)}px` });
        content.push({ offset: i / N, transform: `scale(${(1 / sx).toFixed(4)}, ${(1 / sy).toFixed(4)})` });
      }
      return [card, content];
    }
    const rel = (r, base) => ({ x: r.left - base.left, y: r.top - base.top, sx: r.width / base.width, sy: r.height / base.height });
    const REST = { x: 0, y: 0, sx: 1, sy: 1 };
    const run = (el, frames, o) => el.animate(frames, { fill: "both", easing: "linear", ...o });

    function fill(n) {
      const more = n.querySelector(".dz-note-more").cloneNode(true), h = more.querySelector("h4"), lbl = n.querySelector(".lbl");
      title.textContent = h ? h.textContent.trim() : lbl ? lbl.textContent.trim() : "";
      if (h) h.remove();
      more.querySelectorAll("h5").forEach((h5) => {
        const p = h5.nextElementSibling;
        if (!p || p.tagName !== "P") return;
        const head = document.createElement("span");
        head.className = "dz-rh"; head.textContent = h5.textContent.trim();
        p.prepend(head); h5.remove();
      });
      body.replaceChildren(...more.childNodes);
      dlg.classList.toggle("is-untitled", !title.textContent);
      // an empty aria-labelledby would leave the dialog nameless, so an untitled sheet is named directly
      if (title.textContent) { dlg.setAttribute("aria-labelledby", "dz-sheet-title"); dlg.removeAttribute("aria-label"); }
      else { dlg.removeAttribute("aria-labelledby"); dlg.setAttribute("aria-label", "Note"); }
    }
    /* the note's own text, riding inside the growing card at its real size: it travels with the
       card and cross-fades into the sheet's content, so the note visibly becomes the sheet */
    function ghostOf(n, r) {
      const g = n.cloneNode(true);
      g.querySelectorAll(".dz-note-more, .dz-note-open").forEach((e) => e.remove());
      g.removeAttribute("id"); g.classList.remove("is-aside"); g.classList.add("dz-sheet-ghost"); g.setAttribute("aria-hidden", "true");
      Object.assign(g.style, { width: `${r.width}px`, height: `${r.height}px`, fontSize: getComputedStyle(n).fontSize, visibility: "visible" });
      card.appendChild(g);
      return g;
    }
    const GUTTER = window.CSS && CSS.supports && CSS.supports("scrollbar-gutter: stable");
    function lock(on) { // no scrolling behind the sheet, and nothing shifts when the scrollbar goes
      const h = document.documentElement;
      if (on) {
        const sw = window.innerWidth - h.clientWidth;
        saved = [h.style.overflow, h.style.paddingRight, h.style.scrollbarGutter];
        if (sw > 0) { if (GUTTER) h.style.scrollbarGutter = "stable"; else h.style.paddingRight = `${sw}px`; }
        h.style.overflow = "hidden";
      } else if (saved) { [h.style.overflow, h.style.paddingRight, h.style.scrollbarGutter] = saved; saved = null; }
    }
    function stop() { anims.forEach((a) => a.cancel()); anims = []; if (ghost) { ghost.remove(); ghost = null; } }

    function open(n) {
      if (state !== "closed") return;
      note = n; pending = false;
      fill(n);
      const r0 = n.getBoundingClientRect();
      lock(true);
      dlg.showModal();
      body.scrollTop = 0;
      const r1 = card.getBoundingClientRect();
      n.style.visibility = "hidden";
      if (reducedMotion()) { state = "open"; return; }
      state = "opening";
      ghost = ghostOf(n, r0);
      const [cf, inv] = morph(rel(r0, r1), REST, 560, 16, 0.86);
      anims = [
        run(card, cf, { duration: 560 }),
        run(inner, inv, { duration: 560 }),
        run(ghost, inv, { duration: 560 }),
        run(ghost, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: "cubic-bezier(.4,0,1,1)" }),
        run(inner, [{ opacity: 0 }, { opacity: 1 }], { duration: 230, delay: 70, easing: "cubic-bezier(.2,.8,.2,1)" }),
        run(shield, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }),
      ];
      anims[0].finished.then(() => {
        if (state !== "opening") return;
        stop(); state = "open";
        if (pending) close();
      }, () => {});
    }
    function close() {
      if (state === "opening") { pending = true; return; }
      if (state !== "open") return;
      if (reducedMotion() || !note || !note.isConnected) { done(); return; }
      state = "closing";
      const r1 = card.getBoundingClientRect(), r0 = note.getBoundingClientRect();
      if (!r0.width || r0.bottom < 0 || r0.top > window.innerHeight) { // the note is off screen (the window changed): fade out in place
        anims = [
          run(card, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translate(1.5%, 1.5%) scale(.97)" }], { duration: 220, easing: "cubic-bezier(.4,0,1,1)" }),
          run(shield, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "cubic-bezier(.4,0,.2,1)" }),
        ];
        anims[1].finished.then(() => { if (state === "closing") done(); }, () => {});
        return;
      }
      ghost = ghostOf(note, r0);
      const [cf, inv] = morph(REST, rel(r0, r1), 480, 17, 1);
      anims = [
        run(card, cf, { duration: 480 }),
        run(inner, inv, { duration: 480 }),
        run(ghost, inv, { duration: 480 }),
        run(inner, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: "cubic-bezier(.4,0,1,1)" }),
        run(ghost, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 120, easing: "cubic-bezier(.2,.8,.2,1)" }),
        run(shield, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "cubic-bezier(.4,0,.2,1)" }),
      ];
      anims[0].finished.then(() => { if (state === "closing") done(); }, () => {});
    }
    function done() { // everything back as it was, in one frame
      const n = note;
      stop();
      if (n) n.style.visibility = "";
      state = "closed"; note = null; pending = false;
      if (dlg.open) dlg.close();
      lock(false);
      const b = n && n.querySelector(".dz-note-open");
      if (b) b.focus({ preventScroll: true });
    }
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    dlg.addEventListener("close", () => { if (state !== "closed") done(); });
    dlg.addEventListener("click", (e) => { if (e.target === shield || e.target.closest(".dz-sheet-close")) close(); });

    for (const n of list) {
      let btn = n.querySelector(".dz-note-open");
      if (!btn) { btn = document.createElement("button"); btn.type = "button"; btn.className = "dz-note-open"; n.appendChild(btn); }
      const h = n.querySelector(".dz-note-more h4");
      btn.innerHTML = `<span class="t">Read more</span>${ICON}`;
      btn.setAttribute("aria-label", "Read more" + (h ? ": " + h.textContent.trim() : ""));
      btn.setAttribute("aria-haspopup", "dialog");
      n.classList.add("has-more");
      btn.addEventListener("click", (e) => { e.stopPropagation(); open(n); });
      n.addEventListener("click", (e) => { if (!e.target.closest("a, button, .dz-term")) open(n); });
    }
  }

  /* terms(): <span class="dz-term" data-def="Plain definition.">word</span> */
  function terms() {
    const list = document.querySelectorAll(".dz-term");
    if (!list.length) return;
    const tip = document.createElement("div");
    tip.className = "dz-tip"; tip.id = "dz-tip"; tip.setAttribute("role", "tooltip");
    rootEl().appendChild(tip);
    const show = (t) => {
      tip.textContent = t.dataset.def;
      tip.classList.add("is-on");
      const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = clamp(r.left + r.width / 2 - w / 2, 8, window.innerWidth - w - 8) + "px";
      tip.style.top = (r.top > h + 16 ? r.top - h - 10 : r.bottom + 10) + "px";
    };
    const hide = () => tip.classList.remove("is-on");
    list.forEach((t) => {
      t.tabIndex = 0;
      t.setAttribute("aria-describedby", "dz-tip");
      t.addEventListener("mouseenter", () => show(t));
      t.addEventListener("mouseleave", hide);
      t.addEventListener("focus", () => show(t));
      t.addEventListener("blur", hide);
      t.addEventListener("click", (e) => { e.stopPropagation(); show(t); });
    });
    window.addEventListener("scroll", hide, { passive: true });
    document.addEventListener("click", hide);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  }

  /* .dz-title words become separate ink boxes, numbered for the staggered landing */
  function splitTitles() {
    document.querySelectorAll(".dz-title").forEach((h) => {
      if (h.querySelector(".w") || h.dataset.split === "off") return;
      h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(" ");
    });
  }

  /* ==========================================================================
     init(opts): wire the page.
       opts.hero   options for the hero backdrop: {scene, seed, keys, ...scene opts}
       opts.stages {stageId: {onStep, line, world, shots}}   per-stage options
       opts.palette {key, time, accent}   (or data-key / data-time / data-accent on .dossier)
     Markup-driven widgets: <svg data-map="seed"> and <svg data-graph='{"label":"MAYA"}'>.
     ========================================================================== */
  function init(o = {}) {
    const root = rootEl();
    root.classList.add("js");
    /* palette: data-key / data-time / data-accent on .dossier, or opts.palette */
    const pk = o.palette || (root.dataset.key ? { key: root.dataset.key, time: root.dataset.time, accent: root.dataset.accent } : null);
    if (pk) applyPalette(root, pk);
    splitTitles();
    document.querySelectorAll("svg[data-map]").forEach((s) => map(s, { seed: +s.dataset.map || 3, ...(o.map || {}) }));
    document.querySelectorAll("svg[data-graph]").forEach((s) => { let cfg = {}; try { cfg = JSON.parse(s.dataset.graph || "{}"); } catch (e) { /* keep defaults */ } graph(s, cfg); });
    const heroes = [...document.querySelectorAll(".dz-hero")].map((h) => hero(h, o.hero || {}));
    const stages = [...document.querySelectorAll(".dz-stage")].map((s) => stage(s, (o.stages && o.stages[s.id]) || {}));
    document.querySelectorAll(".dz-chapnav").forEach(chapters);
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a.dz-chap[href^="#ch-"]');
      if (!a) return;
      e.preventDefault();
      goChapter(a.getAttribute("href").slice(4));
    });
    notes();
    terms();
    api.instances = { heroes, stages };
    return api.instances;
  }

  const api = { init, backdrop, scenes: SCENES, kit: KIT, palette, applyPalette, hero, stage, map, graph, chapters, notes, terms, camTo, count, type, countdown, track, progress, rng, reducedMotion };
  window.Dossier = api;
})();
