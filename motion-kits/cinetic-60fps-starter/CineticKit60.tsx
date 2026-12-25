/**
 * CineticKit60 — Native 60fps Silky Kinetic Typography & Motion Primitives
 * Open-sourced by Magicool Forge (MIT License)
 *
 * Highlights:
 *  - Native 60fps exponential & critically-damped curves (expoOut, expoInOut, glide, logScale)
 *  - ZERO 1px text micro-jitter: releases `transform` & `filter` to `undefined` once settled (p >= 0.998)
 *  - ZERO rectangular shadow/blur clip boxes: MaskedRiseWord60 switches `overflow` to `visible` once settled
 *  - Standalone: depends ONLY on `react` and `remotion`
 */
import React from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';

export const FPS60 = 60;
export type EaseFn = (t: number) => number;

const bz = (a: number, b: number, c: number, d: number): EaseFn => Easing.bezier(a, b, c, d);
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (p: number, from: number, to: number) => from + (to - from) * p;

export const expo = (k = 6): EaseFn => (t: number) =>
  t <= 0 ? 0 : t >= 1 ? 1 : (1 - Math.exp(-k * t)) / (1 - Math.exp(-k));

const expoOut6 = expo(6);

export const cEase = {
  out: bz(0.16, 1, 0.3, 1),
  soft: bz(0.22, 1, 0.36, 1),
  snap: bz(0.05, 0.9, 0.1, 1),
  inOut: bz(0.87, 0, 0.13, 1),
  glide: bz(0.76, 0, 0.24, 1),
  in: bz(0.7, 0, 0.84, 0),
  linear: (t: number) => t,
  expoOut: expoOut6,
  expoIn: (t: number) => 1 - expoOut6(1 - t),
  expoInOut: (t: number) =>
    t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? (1 - expoOut6(1 - 2 * t)) / 2 : 0.5 + expoOut6(2 * t - 1) / 2,
} as const;

export const cAt = (frame: number, start: number, dur: number, curve: EaseFn = cEase.out) => {
  if (dur <= 0) return frame >= start ? 1 : 0;
  return curve(clamp((frame - start) / dur));
};

export const cRand = (seed: number) => {
  const r = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return r - Math.floor(r);
};

export const logScale = (from: number, to: number, p: number) => from * Math.pow(to / from, p);

const rgbOf = (c: string): [number, number, number] => {
  const m = c.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  let h = c.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const mixColor = (a: string, b: string, p: number) => {
  const A = rgbOf(a);
  const B = rgbOf(b);
  const q = clamp(p);
  return `rgb(${Math.round(A[0] + (B[0] - A[0]) * q)}, ${Math.round(A[1] + (B[1] - A[1]) * q)}, ${Math.round(A[2] + (B[2] - A[2]) * q)})`;
};

// =============================================================================
// 1. GlyphSheen60 — Dual-bell specular light sweeping smoothly across glyphs
// =============================================================================
export const GlyphSheen60: React.FC<{
  text: string;
  at: number;
  dur?: number;
  fill?: string;
  light?: string;
  band?: number;
  echo?: number;
  strength?: number;
  style?: React.CSSProperties;
}> = ({
  text,
  at,
  dur = 48,
  fill = '#f8fafc',
  light = '#ffffff',
  band = 0.24,
  echo = 0.42,
  strength = 0.95,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = clamp((frame - at) / Math.max(1, dur));
  const on = frame >= at && frame < at + dur;
  const c = mix(0.25 * cEase.soft(t) + 0.75 * t, -band, 1 + band) * 100;
  const h = (band / 2) * 100;
  const e = c - 13;
  const bell = (x: number, mid: number, half: number) => Math.exp(-(((x - mid) / (half * 0.5)) ** 2));
  const isWhite = light.toLowerCase() === '#ffffff' || light.toLowerCase() === '#fff';
  const [lr, lg, lb] = isWhite ? [255, 255, 255] : rgbOf(light);
  const col = (a: number) => `rgba(${lr},${lg},${lb},${a.toFixed(3)})`;

  const stops: string[] = [];
  const lo = e - h * 1.25;
  const hi = c + h * 1.25;
  for (let i = 0; i <= 22; i++) {
    const xx = lo + ((hi - lo) * i) / 22;
    const a = Math.min(1, strength * bell(xx, c, h) + (echo > 0 ? strength * echo * 0.9 * bell(xx, e, h * 0.72) : 0));
    stops.push(`${col(a)} ${xx.toFixed(2)}%`);
  }
  const sheenGrad = `linear-gradient(90deg, ${stops.join(', ')})`;

  const baseType: React.CSSProperties = {
    display: 'inline-block',
    whiteSpace: 'pre',
    ...style,
  };
  const clipStyle = (bg: string): React.CSSProperties => ({
    backgroundImage: bg,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
  });
  const isGrad = fill.includes('gradient(');

  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{...baseType, ...(isGrad ? clipStyle(fill) : {color: fill})}}>{text}</span>
      {on && (
        <span
          aria-hidden
          style={{
            ...baseType,
            ...clipStyle(sheenGrad),
            position: 'absolute',
            left: 0,
            top: 0,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        >
          {text}
        </span>
      )}
    </span>
  );
};

// =============================================================================
// 2. BlurSweep60 — Left-to-right optical focus wave (releases transform on lock)
// =============================================================================
export const BlurSweep60: React.FC<{
  text: string;
  at: number;
  speed?: number;
  soft?: number;
  blur?: number;
  born?: string;
  color: string;
  sheenAt?: number;
  sheenDur?: number;
  style?: React.CSSProperties;
}> = ({text, at, speed = 0.28, soft = 4.2, blur = 16, born, color, sheenAt, sheenDur = 44, style}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const front = (frame - at) * speed;
  const chars = Array.from(text);
  const allDone = chars.every((_, i) => clamp((front - i) / soft) >= 0.998);

  if (allDone) {
    return (
      <GlyphSheen60
        text={text}
        at={sheenAt ?? at + 30}
        dur={sheenDur}
        fill={color}
        light="#ffffff"
        style={style}
      />
    );
  }

  return (
    <span style={{display: 'inline-flex', whiteSpace: 'pre', ...style}}>
      {chars.map((ch, i) => {
        const rawP = clamp((front - i) / soft);
        const p = cEase.out(rawP);
        const settled = rawP >= 0.998;
        const c = born && !settled ? mixColor(born, color, clamp(rawP * 1.15)) : color;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              whiteSpace: 'pre',
              color: c,
              opacity: clamp(p * 1.55),
              filter: settled ? undefined : `blur(${((1 - p) * blur).toFixed(2)}px)`,
              transform: settled
                ? undefined
                : `translate3d(${((1 - p) * 0.14).toFixed(3)}em, ${((1 - p) * 0.18).toFixed(3)}em, 0)`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

// =============================================================================
// 3. MaskedRiseWord60 — Exponential baseline-mask rise + exit sink
//    Releases both transform AND overflow once settled -> 0 jitter & 0 clip box!
// =============================================================================
const riseCurve60 = expo(4.2);

export const MaskedRiseWord60: React.FC<{
  children: React.ReactNode;
  at: number;
  dur?: number;
  leaveAt?: number;
  leaveDur?: number;
  tiltDeg?: number;
  style?: React.CSSProperties;
}> = ({children, at, dur = 24, leaveAt, leaveDur = 14, tiltDeg = 3.5, style}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const pIn = cAt(frame, at, dur, riseCurve60);
  const pOut = leaveAt !== undefined ? cAt(frame, leaveAt, leaveDur, cEase.expoIn) : 0;
  if (leaveAt !== undefined && pOut >= 0.999) return null;

  const settled = pIn >= 0.998 && pOut <= 0.001;
  const yPct = (1 - pIn) * 112 - pOut * 115;
  const rot = (1 - pIn) * tiltDeg;

  return (
    <span
      style={{
        display: 'inline-block',
        overflow: settled ? 'visible' : 'hidden',
        verticalAlign: 'bottom',
        padding: '0.06em 0.04em 0.12em',
        margin: '-0.06em -0.04em -0.12em',
        ...style,
      }}
    >
      <span
        style={{
          display: 'inline-block',
          transform: settled ? undefined : `translate3d(0, ${yPct.toFixed(2)}%, 0) rotate(${rot.toFixed(2)}deg)`,
          transformOrigin: '10% 85%',
        }}
      >
        {children}
      </span>
    </span>
  );
};

// =============================================================================
// 4. Odometer60 — Crisp 60fps Mechanical Digit Reels
// =============================================================================
export const Odometer60: React.FC<{
  value: number;
  from?: number;
  start: number;
  dur?: number;
  prefix?: string;
  suffix?: string;
  sep?: string;
  decimals?: number;
  style?: React.CSSProperties;
}> = ({value, from = 0, start, dur = 58, prefix = '', suffix = '', sep = ',', decimals = 0, style}) => {
  const frame = useCurrentFrame();
  const k10 = Math.pow(10, decimals);
  const p = cAt(frame, start, dur, cEase.out);
  const settled = p >= 0.999;
  const rawVal = mix(p, from, value) * k10;
  const cur = settled ? Math.round(value * k10) : Math.round(rawVal);
  const nDigits = Math.max(decimals + 1, String(Math.round(Math.max(Math.abs(value), Math.abs(from)) * k10)).length);
  const H = 1.12;

  const cols: React.ReactNode[] = [];
  for (let k = nDigits - 1; k >= 0; k--) {
    const scale = Math.pow(10, k);
    const needed = Math.abs(cur) >= scale || k <= decimals;
    const digit = Math.floor(((Math.abs(cur) / scale) % 10 + 10) % 10);
    const contPos = settled ? digit : ((Math.abs(rawVal) / scale) % 10 + 10) % 10;
    const lower = Math.abs(rawVal) % scale;
    const y = settled ? digit : k === 0 ? Math.floor(contPos) : lower > scale - 1 ? Math.floor(contPos) + (lower - (scale - 1)) : Math.floor(contPos);

    cols.push(
      <span
        key={k}
        style={{
          display: 'inline-block',
          height: `${H}em`,
          overflow: 'hidden',
          width: needed ? undefined : 0,
          verticalAlign: 'bottom',
        }}
      >
        <span style={{display: 'block', transform: `translate3d(0, ${(-y * H).toFixed(4)}em, 0)`}}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => (
            <span key={i} style={{display: 'block', height: `${H}em`, lineHeight: `${H}em`}}>
              {d}
            </span>
          ))}
        </span>
      </span>,
    );
    if (decimals && k === decimals) cols.push(<span key="dot">.</span>);
    else if (sep && k > decimals && (k - decimals) % 3 === 0 && Math.abs(cur) >= scale) {
      cols.push(<span key={`s${k}`}>{sep}</span>);
    }
  }

  return (
    <span style={{display: 'inline-flex', alignItems: 'baseline', fontVariantNumeric: 'tabular-nums', lineHeight: `${H}em`, ...style}}>
      {prefix && <span>{prefix}</span>}
      {cols}
      {suffix && <span>{suffix}</span>}
    </span>
  );
};

// =============================================================================
// 5. KineticBuild60 — Critically-Damped 60fps Re-Centering Word Builder
// =============================================================================
export type BuildSwap60 = {at: number; index: number; word: string};

export const KineticBuild60: React.FC<{
  words: string[];
  times: number[];
  swaps?: BuildSwap60[];
  dur?: number;
  swapDur?: number;
  born?: string;
  settle?: number;
  space?: number;
  style?: React.CSSProperties;
  wordStyle?: (i: number) => React.CSSProperties | undefined;
}> = ({words, times, swaps = [], dur = 18, swapDur = 18, born, settle = 22, space = 0.22, style, wordStyle}) => {
  const frame = useCurrentFrame();
  const ref = React.useRef<HTMLDivElement>(null);
  const [widths, setWidths] = React.useState<number[] | null>(null);
  const [handle] = React.useState(() => delayRender('measure KineticBuild60'));

  React.useLayoutEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive || !ref.current) return;
      const spans = Array.from(ref.current.querySelectorAll<HTMLSpanElement>('[data-bw]'));
      setWidths(spans.map((s) => s.offsetWidth));
      continueRender(handle);
    });
    return () => {
      alive = false;
    };
  }, [handle]);

  const n = words.length;
  const fontSize = typeof style?.fontSize === 'number' ? style.fontSize : 96;
  const gap = space * fontSize;

  const variants = (f: number, strict = false) =>
    words.map((_, i) => {
      let v = -1;
      swaps.forEach((sw, j) => {
        if (sw.index === i && (strict ? f > sw.at : f >= sw.at) && (v < 0 || sw.at >= swaps[v].at)) v = j;
      });
      return v;
    });

  const widthOf = (i: number, v: number) => (widths ? (v < 0 ? widths[i] : widths[n + v]) : 0);
  const wordOf = (i: number, v: number) => (v < 0 ? words[i] : swaps[v].word);

  const layout = (count: number, vars: number[]) => {
    if (!widths) return [] as number[];
    const ws = Array.from({length: count}, (_, i) => widthOf(i, vars[i]));
    const total = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, count - 1);
    let x = -total / 2;
    return ws.map((w) => {
      const left = x;
      x += w + gap;
      return left;
    });
  };

  const shown = times.filter((t) => frame >= t).length;
  const k = shown - 1;
  const lead = (t: number) => {
    const q = clamp(t);
    if (q >= 0.998) return 1;
    const x = q * 5.6;
    return (1 - (1 + x) * Math.exp(-x)) / (1 - 6.6 * Math.exp(-5.6));
  };

  const varsNow = variants(frame);
  let swapAt = -Infinity;
  swaps.forEach((sw) => {
    if (sw.index < shown && frame >= sw.at && sw.at > swapAt) swapAt = sw.at;
  });
  const swapping = shown > 0 && swapAt > (times[k] ?? -Infinity);
  const before = k >= 0 ? times.slice(0, shown).filter((t) => t < times[k]).length : 0;
  const p = swapping ? lead((frame - swapAt) / dur) : before >= 1 ? lead((frame - times[k]) / dur) : 1;
  const cur = layout(Math.max(0, shown), varsNow);
  const prev = swapping ? layout(shown, variants(swapAt, true)) : layout(before, varsNow);
  const shift = !swapping && before >= 1 && cur.length && prev.length ? cur[0] - prev[0] : 0;
  const xOf = (i: number) => (swapping || i < before ? mix(p, prev[i], cur[i]) : cur[i] - shift * (1 - p));

  const drawWord = (txt: string, i: number, x: number, bornAt: number, extra?: React.CSSProperties, key?: string) => {
    const ws = wordStyle?.(i);
    const targetCol = (ws?.color ?? style?.color ?? '#ffffff') as string;
    const c =
      born && frame < bornAt + settle + 1
        ? mixColor(born, targetCol, cAt(frame, bornAt, settle, cEase.inOut))
        : undefined;
    const xFinal = p >= 0.999 ? Math.round(x) : x;
    return (
      <span
        key={key}
        style={{
          position: 'absolute',
          left: '50%',
          top: 0,
          transform: `translate3d(${xFinal}px, 0, 0)`,
          whiteSpace: 'pre',
          ...ws,
          ...(c ? {color: c} : {}),
          ...extra,
        }}
      >
        {txt}
      </span>
    );
  };

  return (
    <div style={{position: 'relative', width: '100%', height: '1.22em', ...style}}>
      <div ref={ref} style={{position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', left: 0, top: 0}}>
        {[...words, ...swaps.map((sw) => sw.word)].map((w, j) => (
          <span key={j} data-bw="1" style={{display: 'inline-block', whiteSpace: 'pre', ...(wordStyle?.(j < n ? j : swaps[j - n].index))}}>
            {w}
          </span>
        ))}
      </div>
      {widths &&
        words.map((_, i) => {
          if (i >= shown) return null;
          const x = xOf(i);
          const v = varsNow[i];
          if (v >= 0 && frame < swaps[v].at + swapDur) {
            const q = cEase.inOut(clamp((frame - swaps[v].at) / swapDur));
            const old = variants(swaps[v].at, true)[i];
            const roll = (w: string, yEm: number, o: number, b: number, bornAt: number, key: string) => (
              <span key={key} style={{position: 'absolute', inset: '-0.14em 0', overflow: 'hidden', pointerEvents: 'none'}}>
                {drawWord(w, i, x, bornAt, {
                  top: '0.14em',
                  transform: `translate3d(${x}px, ${yEm.toFixed(3)}em, 0)`,
                  opacity: o,
                  filter: b > 0.35 ? `blur(${b.toFixed(1)}px)` : undefined,
                })}
              </span>
            );
            return (
              <React.Fragment key={i}>
                {roll(wordOf(i, old), -q * 1.15, 1 - q, q * 9, old < 0 ? times[i] : swaps[old].at, 'o')}
                {roll(wordOf(i, v), (1 - q) * 1.15, q, (1 - q) * 9, swaps[v].at, 'n')}
              </React.Fragment>
            );
          }
          const arrP = cAt(frame, v < 0 ? times[i] : swaps[v].at, 16, riseCurve60);
          if (arrP < 0.998 && v < 0) {
            return (
              <span key={i} style={{position: 'absolute', inset: '-0.12em 0', overflow: 'hidden', pointerEvents: 'none'}}>
                {drawWord(wordOf(i, v), i, x, times[i], {
                  top: '0.12em',
                  transform: `translate3d(${x}px, ${((1 - arrP) * 1.05).toFixed(3)}em, 0)`,
                })}
              </span>
            );
          }
          return drawWord(wordOf(i, v), i, x, v < 0 ? times[i] : swaps[v].at, undefined, String(i));
        })}
    </div>
  );
};

// =============================================================================
// 6. KineticSwap60 — Inline rolling slot
// =============================================================================
export const KineticSwap60: React.FC<{
  items: string[];
  times: number[];
  dur?: number;
  style?: React.CSSProperties;
  itemColor?: (i: number) => string | undefined;
}> = ({items, times, dur = 16, style, itemColor}) => {
  const frame = useCurrentFrame();
  let idx = 0;
  for (let i = 0; i < items.length; i++) if (frame >= times[i]) idx = i;
  const next = idx + 1 < items.length ? times[idx + 1] : Infinity;
  const switching = next !== Infinity && frame > next - dur;
  const p = switching ? cEase.inOut((frame - (next - dur)) / dur) : 0;

  const cell = (txt: string, i: number, yEm: number, o: number, b: number, abs: boolean) => (
    <span
      style={{
        position: abs ? 'absolute' : 'relative',
        left: 0,
        top: 0,
        display: 'inline-block',
        whiteSpace: 'pre',
        color: itemColor?.(i),
        transform: abs ? `translate3d(0, ${yEm.toFixed(3)}em, 0)` : undefined,
        opacity: o,
        filter: b > 0.35 ? `blur(${b.toFixed(1)}px)` : undefined,
      }}
    >
      {txt}
    </span>
  );

  return (
    <span style={{position: 'relative', display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', padding: '0.08em 0', ...style}}>
      {switching ? (
        <>
          <span style={{visibility: 'hidden', whiteSpace: 'pre'}}>{p < 0.5 ? items[idx] : items[idx + 1]}</span>
          {cell(items[idx], idx, -p * 1.15, 1 - p, p * 9, true)}
          {cell(items[idx + 1], idx + 1, (1 - p) * 1.15, p, (1 - p) * 9, true)}
        </>
      ) : (
        cell(items[idx], idx, 0, 1, 0, false)
      )}
    </span>
  );
};

// =============================================================================
// 7. Scramble60 — Cipher decode for short URLs / Latin tags (skips CJK chars)
// =============================================================================
const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*+/<>';

export const Scramble60: React.FC<{
  text: string;
  start: number;
  per?: number;
  flicker?: number;
  style?: React.CSSProperties;
}> = ({text, start, per = 1.8, flicker = 12, style}) => {
  const frame = useCurrentFrame();
  return (
    <span style={{whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums', ...style}}>
      {Array.from(text).map((c, i) => {
        const lock = start + i * per + flicker;
        if (frame < start + i * per) return <span key={i} style={{opacity: 0}}>{c}</span>;
        if (frame >= lock || c === ' ' || c === '·' || /[\u4e00-\u9fa5]/.test(c)) return <span key={i}>{c}</span>;
        const g0 = SCRAMBLE_GLYPHS[Math.floor(cRand(i * 31 + Math.floor(frame / 3) * 7) * SCRAMBLE_GLYPHS.length)];
        const g = c !== c.toUpperCase() ? g0.toLowerCase() : g0;
        return <span key={i} style={{opacity: 0.7}}>{g}</span>;
      })}
    </span>
  );
};

// =============================================================================
// 8. Marker60 — Sharp highlighter block sweeping left-to-right behind key phrase
// =============================================================================
export const Marker60: React.FC<{
  children: React.ReactNode;
  start: number;
  dur?: number;
  color?: string;
  radius?: number;
}> = ({children, start, dur = 20, color = 'rgba(255, 77, 61, 0.28)', radius = 8}) => {
  const frame = useCurrentFrame();
  const p = cAt(frame, start, dur, cEase.expoOut);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '2px 14px'}}>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          background: color,
          borderRadius: radius,
          border: p > 0.05 ? '1px solid rgba(255, 77, 61, 0.58)' : undefined,
          transformOrigin: '0% 50%',
          transform: p >= 0.998 ? undefined : `scaleX(${p.toFixed(4)})`,
        }}
      />
      <span style={{position: 'relative'}}>{children}</span>
    </span>
  );
};

// =============================================================================
// 9. SliceShift60 — 1px hairlines slice & slip a full-frame visual
// =============================================================================
export const SliceShift60: React.FC<{
  at: number;
  pairs?: number;
  dur?: number;
  sink?: number;
  lineColor?: string;
  seed?: number;
  children: React.ReactNode;
}> = ({at, pairs = 3, dur = 38, sink = 0.085, lineColor = 'rgba(255, 110, 92, 0.72)', seed = 7, children}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const rest = Array.from({length: pairs}, (_, i) =>
    H * (0.14 + (0.34 * (i + 0.5)) / pairs + (cRand(seed * 13 + i) - 0.5) * 0.05),
  );
  const ys: number[] = [];
  rest.forEach((y, i) => {
    const p = cEase.out(clamp((frame - at - i * 5) / 14));
    if (p <= 0) return;
    ys.push(y * p, H - y * p);
  });
  const cuts = [0, ...ys.sort((a, b) => a - b), H];
  const slip = cEase.inOut(clamp((frame - at - 12) / dur));

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {cuts.slice(0, -1).map((y0, i) => {
        const y1 = cuts[i + 1];
        const mid = (y0 + y1) / 2 / H;
        const amt = i === 0 ? 0 : sink * H * slip * (1 - Math.abs(mid - 0.5) * 1.15) * (0.45 + 0.55 * cRand(seed * 29 + i));
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: y0, width: W, height: Math.max(0, y1 - y0), overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: -y0 + amt, width: W, height: H}}>{children}</div>
          </div>
        );
      })}
      {ys.map((y, i) => (
        <div
          key={`l${i}`}
          style={{
            position: 'absolute',
            left: 0,
            top: y - 0.75,
            width: W,
            height: 1.5,
            background: lineColor,
            boxShadow: '0 0 12px rgba(255, 77, 61, 0.5)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
