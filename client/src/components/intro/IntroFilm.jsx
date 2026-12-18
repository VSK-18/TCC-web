import { useEffect, useRef } from 'react';
import markUrl from '../../assets/brand/mark.png';
import wordmarkUrl from '../../assets/brand/wordmark.png';
import { INTRO_TIMING as T } from './introTiming';

/*
 * The intro film, drawn live on a 2D canvas. A gold spark appears and sends
 * circuit traces racing out to the edges of the screen; it then flies to its
 * place on the logo, which powers up around it, bulb first. The name wipes in
 * beneath, the tagline types itself out, and current keeps pulsing back along
 * the traces towards the logo until the overlay fades.
 */

const TAGLINE = 'BE CURIOUS · BUILD THE FUTURE';
const NAVY = '#012974';
const BLUE = '26, 91, 196';
const GOLD = '#DFA421';
const GOLD_RGB = '223, 164, 33';
const PAPER = '#FBF8F1';
const MARK_ASPECT = 274 / 237;
const WORD_ASPECT = 578 / 40;
// Where things sit on the mark image, as fractions of its width and height.
const STAR = [0.876, 0.41];
const BULB = [0.445, 0.46];
const C_CENTRE = [0.42, 0.5];

const clamp01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const easeOut = (x) => 1 - (1 - x) ** 3;

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Routes from near the centre to past the edge of the screen, in 45° zigzags.
function buildTraces(w, h, u) {
  const rand = rng(29);
  const reach = Math.hypot(w, h) / 2 + 30;
  const count = 26;
  const traces = [];
  for (let i = 0; i < count; i += 1) {
    const theta = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.2;
    const base = Math.round(theta / (Math.PI / 4)) * (Math.PI / 4);
    const r0 = u * (0.7 + rand() * 0.5);
    let x = Math.cos(theta) * r0;
    let y = Math.sin(theta) * r0;
    let dir = base;
    const pts = [[x, y]];
    const vias = [];
    for (let n = 0; n < 14 && Math.hypot(x, y) < reach; n += 1) {
      const len = u * (dir === base ? 0.9 + rand() * 1.9 : 0.35 + rand() * 0.9);
      x += Math.cos(dir) * len;
      y += Math.sin(dir) * len;
      pts.push([x, y]);
      if (rand() < 0.45) vias.push(pts.length - 1);
      dir = dir === base ? base + (rand() < 0.5 ? -1 : 1) * (Math.PI / 4) : base;
    }
    const cum = [0];
    for (let k = 1; k < pts.length; k += 1) {
      cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    }
    traces.push({
      pts,
      cum,
      vias,
      total: cum[cum.length - 1],
      t0: T.traces + rand() * 0.4,
      speed: reach * (1.2 + rand() * 0.5),
      pulse: i % 2 === 0,
      phase: rand(),
    });
  }
  return traces;
}

// The point a distance `s` along a trace.
function pointAt(tr, s) {
  const { pts, cum } = tr;
  let k = 1;
  while (k < pts.length - 1 && cum[k] < s) k += 1;
  const f = clamp01((s - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]));
  return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f];
}

// Add the stretch of a trace between s0 and s1 to the current path.
function tracePath(ctx, tr, s0, s1) {
  const a = pointAt(tr, s0);
  ctx.moveTo(a[0], a[1]);
  for (let k = 1; k < tr.pts.length; k += 1) {
    if (tr.cum[k] <= s0) continue;
    if (tr.cum[k] >= s1) break;
    ctx.lineTo(tr.pts[k][0], tr.pts[k][1]);
  }
  const b = pointAt(tr, s1);
  ctx.lineTo(b[0], b[1]);
}

function sparkle(ctx, x, y, r, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
  ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
  ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
  ctx.fill();
  ctx.restore();
}

function glow(ctx, x, y, r, rgb, alpha) {
  if (alpha <= 0.002) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function layout(w, h) {
  const u = Math.min(w / 8.4, h / 9);
  const mh = Math.min(2.6 * u, 236);
  const mw = mh * MARK_ASPECT;
  const ww = Math.min(6.8 * u, w * 0.84, 600);
  const wh = ww / WORD_ASPECT;
  const tag = Math.max(10.5, Math.min(15, 0.24 * u));
  const g1 = 0.5 * u;
  const g2 = 0.36 * u;
  const g3 = 0.46 * u;
  const total = mh + g1 + wh + g2 + g3 + tag;
  const top = -total / 2 - 0.15 * u;
  const mark = { x: -mw / 2, y: top, w: mw, h: mh };
  const word = { x: -ww / 2, y: top + mh + g1, w: ww, h: wh };
  const lineY = word.y + wh + g2;
  return {
    u,
    mark,
    word,
    lineY,
    tag: { y: lineY + g3 + tag / 2, size: tag },
    star: [mark.x + STAR[0] * mw, mark.y + STAR[1] * mh],
    starR: 0.074 * mh,
    bulb: [mark.x + BULB[0] * mw, mark.y + BULB[1] * mh],
    cCentre: [mark.x + C_CENTRE[0] * mw, mark.y + C_CENTRE[1] * mh],
    clear: [Math.max(ww, mw) / 2 + 1.1 * u, total / 2 + 0.9 * u],
  };
}

export default function IntroFilm({ reduced = false, onReady }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let L = null;
    let traces = [];
    let raf = 0;
    let start = 0;
    let alive = true;
    const mark = new Image();
    const word = new Image();

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      L = layout(w, h);
      traces = buildTraces(w, h, L.u);
    };

    const draw = (t) => {
      const { u } = L;
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      glow(ctx, w * 0.86, h * 0.1, Math.max(w, h) * 0.5, '42, 123, 219', 0.1);
      glow(ctx, w * 0.08, h * 0.92, Math.max(w, h) * 0.42, GOLD_RGB, 0.09);
      ctx.translate(w / 2, h / 2);

      // Circuit traces, racing out from the spark.
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const dim = 1 - 0.35 * seg(t, T.mark, T.mark + 0.8);
      for (const tr of traces) {
        const drawn = Math.min(tr.total, Math.max(0, (t - tr.t0) * tr.speed));
        if (drawn <= 0) continue;
        ctx.beginPath();
        tracePath(ctx, tr, 0, drawn);
        ctx.strokeStyle = `rgba(${BLUE}, ${0.3 * dim})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = `rgba(${BLUE}, ${0.5 * dim})`;
        ctx.lineWidth = 1.3;
        for (const k of tr.vias) {
          if (tr.cum[k] > drawn) break;
          ctx.beginPath();
          ctx.arc(tr.pts[k][0], tr.pts[k][1], 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (drawn < tr.total) {
          const [hx, hy] = pointAt(tr, drawn);
          glow(ctx, hx, hy, 9, GOLD_RGB, 0.45);
          ctx.fillStyle = GOLD;
          ctx.beginPath();
          ctx.arc(hx, hy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        // Current flowing back in to power the logo.
        if (tr.pulse && t > T.fly + 0.4) {
          const speed = u * 7;
          const period = tr.total / speed + 0.5;
          const local = ((t - T.fly - 0.4) / period + tr.phase) % 1;
          const s = tr.total - local * period * speed;
          if (s > 0 && s < drawn) {
            const fade = seg(t, T.fly + 0.4, T.fly + 0.8);
            ctx.beginPath();
            tracePath(ctx, tr, Math.max(0, s), Math.min(drawn, s + u * 0.9));
            ctx.strokeStyle = `rgba(${GOLD_RGB}, ${0.85 * fade})`;
            ctx.lineWidth = 2.2;
            ctx.stroke();
          }
        }
      }

      // A clearing for the logo, so the traces stay behind it.
      const clear = ease(seg(t, T.fly, T.mark + 0.3));
      if (clear > 0) {
        const [rx, ry] = L.clear;
        ctx.save();
        ctx.scale(rx / ry, 1);
        const g = ctx.createRadialGradient(0, 0, ry * 0.45, 0, 0, ry);
        g.addColorStop(0, `rgba(251, 248, 241, ${0.94 * clear})`);
        g.addColorStop(1, 'rgba(251, 248, 241, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(-ry, -ry, ry * 2, ry * 2);
        ctx.restore();
      }

      // A slow push in once everything is on screen.
      const push = 1 + 0.025 * ease(seg(t, T.tagline, T.end + 0.6));
      ctx.scale(push, push);

      // Shockwave when the spark is born.
      const wave = seg(t, 0.12, 1.0);
      if (wave > 0 && wave < 1) {
        ctx.beginPath();
        ctx.arc(0, 0, easeOut(wave) * 3.4 * u, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${GOLD_RGB}, ${0.5 * (1 - wave)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // The logo powers up: bulb glow first, then the mark sweeps in from the star.
      const m = L.mark;
      const reveal = easeOut(seg(t, T.mark, T.mark + 0.6));
      const flash = seg(t, T.mark + 0.2, T.mark + 0.42) * (1 - 0.55 * seg(t, T.mark + 0.42, T.mark + 1.1));
      const breathe = flash * (0.92 + 0.08 * Math.sin(t * 3.2));
      glow(ctx, L.bulb[0], L.bulb[1] - m.h * 0.04, m.h * 0.62, '255, 201, 77', 0.6 * breathe);
      if (reveal > 0 && mark.naturalWidth) {
        const [cx, cy] = L.cCentre;
        const a0 = Math.atan2(L.star[1] - cy, L.star[0] - cx);
        const s = 0.95 + 0.05 * reveal;
        ctx.save();
        ctx.globalAlpha = seg(t, T.mark, T.mark + 0.12);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, Math.hypot(m.w, m.h), a0 + 0.2, a0 + 0.2 - Math.PI * 2 * reveal, true);
        ctx.closePath();
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.drawImage(mark, m.x - cx, m.y - cy, m.w, m.h);
        ctx.restore();
      }
      const ring = seg(t, T.mark, T.mark + 0.7);
      if (ring > 0 && ring < 1) {
        ctx.beginPath();
        ctx.arc(L.star[0], L.star[1], easeOut(ring) * 1.8 * u, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${GOLD_RGB}, ${0.55 * (1 - ring)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // The spark: born at the centre, pulsing, then flying to the logo's star.
      const born = easeOut(seg(t, 0, 0.35));
      const fly = ease(seg(t, T.fly, T.mark));
      const gone = seg(t, T.mark + 0.3, T.mark + 0.55);
      const at = (p) => {
        const [sx, sy] = L.star;
        const kx = sx * 0.15;
        const ky = sy - 1.7 * u;
        const q = 1 - p;
        return [2 * q * p * kx + p * p * sx, 2 * q * p * ky + p * p * sy];
      };
      if (born > 0 && gone < 1) {
        const pulse = 1 + 0.12 * Math.sin(t * 13) * (1 - fly);
        const r = (0.42 * u * (1 - fly) + L.starR * fly) * born * pulse;
        const [x, y] = at(fly);
        if (fly > 0 && fly < 1) {
          for (let k = 1; k <= 10; k += 1) {
            const [tx, ty] = at(ease(seg(t - k * 0.022, T.fly, T.mark)));
            ctx.fillStyle = `rgba(${GOLD_RGB}, ${0.4 * (1 - k / 11)})`;
            ctx.beginPath();
            ctx.arc(tx, ty, r * (0.45 - k * 0.03), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1 - gone;
        glow(ctx, x, y, r * 3.2, GOLD_RGB, 0.5);
        ctx.fillStyle = GOLD;
        sparkle(ctx, x, y, r, (1 - fly) * Math.sin(t * 2) * 0.35);
        ctx.globalAlpha = 1;
      }

      // The name wipes in under the mark, then a gold rule.
      const wp = easeOut(seg(t, T.wordmark, T.wordmark + 0.6));
      if (wp > 0 && word.naturalWidth) {
        const wd = L.word;
        ctx.save();
        ctx.globalAlpha = seg(t, T.wordmark, T.wordmark + 0.2);
        ctx.beginPath();
        ctx.rect(wd.x - 4, wd.y - 10, (wd.w + 8) * wp, wd.h + 20);
        ctx.clip();
        ctx.drawImage(word, wd.x, wd.y + (1 - wp) * 8, wd.w, wd.h);
        // The small "THE" that sits over the name, as in the logo.
        const small = Math.max(8, wd.h * 0.3);
        ctx.font = `600 ${small}px "Sora Variable", system-ui, sans-serif`;
        if ('letterSpacing' in ctx) ctx.letterSpacing = `${(small * 0.12).toFixed(1)}px`;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';
        ctx.fillStyle = GOLD;
        ctx.fillText('THE', wd.x + wd.w * 0.005, wd.y - small * 0.35 + (1 - wp) * 8);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
        ctx.restore();
      }
      const rule = easeOut(seg(t, T.wordmark + 0.35, T.wordmark + 0.85));
      if (rule > 0) {
        const half = L.word.w * 0.16 * rule;
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.roundRect?.(-half, L.lineY - 1.5, half * 2, 3, 1.5);
        if (!ctx.roundRect) ctx.rect(-half, L.lineY - 1.5, half * 2, 3);
        ctx.fill();
      }

      // The tagline types itself out.
      const typed = Math.round(seg(t, T.tagline, T.tagline + 0.7) * TAGLINE.length);
      if (typed > 0) {
        ctx.font = `600 ${L.tag.size}px "JetBrains Mono Variable", ui-monospace, monospace`;
        if ('letterSpacing' in ctx) ctx.letterSpacing = `${(L.tag.size * 0.28).toFixed(1)}px`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        const full = ctx.measureText(TAGLINE).width;
        const text = TAGLINE.slice(0, typed);
        ctx.fillStyle = NAVY;
        ctx.globalAlpha = 0.72;
        ctx.fillText(text, -full / 2, L.tag.y);
        ctx.globalAlpha = 1;
        if (typed < TAGLINE.length || Math.sin(t * 9) > 0) {
          const x = -full / 2 + ctx.measureText(text).width + 2;
          ctx.fillStyle = GOLD;
          ctx.fillRect(x, L.tag.y - L.tag.size * 0.55, Math.max(2, L.tag.size * 0.14), L.tag.size * 1.1);
        }
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      }
    };

    const loop = (now) => {
      if (!alive) return;
      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };

    const load = (img, src) =>
      new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
        img.src = src;
      });
    const font = document.fonts
      ? Promise.race([
          Promise.all([document.fonts.load('600 14px "JetBrains Mono Variable"'), document.fonts.load('600 14px "Sora Variable"')]),
          new Promise((r) => setTimeout(r, 1200)),
        ])
      : Promise.resolve();

    Promise.all([load(mark, markUrl), load(word, wordmarkUrl), font]).then(() => {
      if (!alive) return;
      size();
      start = performance.now();
      if (reduced) draw(T.end);
      else raf = requestAnimationFrame(loop);
      onReady?.();
    });

    const onResize = () => {
      if (!L) return;
      size();
      if (reduced) draw(T.end);
    };
    window.addEventListener('resize', onResize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced, onReady]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
