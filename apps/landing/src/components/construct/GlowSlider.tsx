// Construct Design · glow-slider. Its motion is tuned by hand: leave the physics. https://www.tobiadonadon.com/projects/construct/design?block=glow-slider

/**
 * GLOW SLIDER
 *
 * A slider that is its own tile: two lines of label, a large thin number, a
 * hairline track and a small triangle under it. Drag anywhere on the tile:
 * the marker follows your finger, the bar fills behind it, and the tile's
 * colour goes from a cool dusk to hot as the value climbs, a soft light
 * sliding across with it. Left alone, it glides between a few values.
 *
 * One file, React only. Paste it anywhere in a React 18+ project.
 *
 *   <GlowSlider label="Move goal" note="Minutes a day" min={20} max={90} step={5} onChange={(v) => setGoal(v)} />
 *
 * Props
 *   label     the first line                                   "Move goal"
 *   note      the second, dimmer line                          "Minutes a day"
 *   min       the lowest value                                 20
 *   max       the highest value                                90
 *   step      what one notch is worth                          5
 *   value     where it starts                                  45
 *   hot       the colour the tile reaches at the top           "#c2452a"
 *   size      1 is the tile as it sits in a phone (182×104)    1.75
 *   onChange  called with the value on every real change
 *   sound     a tick per notch, higher as the value climbs     true
 *   autoplay  it glides by itself, silently, while nobody is
 *             on it (never calls onChange)                     true
 *
 * Keyboard: Tab to the tile; Left/Down and Right/Up move one notch, Page
 * Up/Down five, Home and End go to the ends. Reduced motion: the colour
 * holds still and the marker jumps instead of gliding.
 */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from "react";

type Props = {
  label?: string;
  note?: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  hot?: string;
  size?: number;
  onChange?: (value: number) => void;
  sound?: boolean;
  autoplay?: boolean;
};

/* ------------------------------------------------------------------ sound
   Tiny synthesized sounds, made in the browser. Silent when `sound` is
   false, when the page sets <html data-cd-mute="1">, and until the visitor
   has touched the page. The AudioContext is created on the first sound.
   To make the block silent for good, delete this hook and its calls. */
type Blip = { f: number; to?: number; d?: number; g?: number; type?: OscillatorType; at?: number };
function useBlip(on: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => () => void ctx.current?.close().catch(() => {}), []);
  return useCallback(
    (list: Blip[]) => {
      if (!on || typeof window === "undefined") return;
      if (document.documentElement.dataset.cdMute === "1") return;
      const ua = (navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation;
      if (ua && !ua.hasBeenActive) return;
      try {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const a = (ctx.current ??= new AC());
        if (a.state === "suspended") void a.resume();
        for (const b of list) {
          const t = a.currentTime + (b.at ?? 0);
          const d = Math.min(b.d ?? 0.035, 0.06);
          const amp = a.createGain();
          amp.gain.setValueAtTime(0.0001, t);
          amp.gain.exponentialRampToValueAtTime(Math.min(b.g ?? 0.035, 0.06), t + 0.003);
          amp.gain.exponentialRampToValueAtTime(0.0001, t + d);
          amp.connect(a.destination);
          const o = a.createOscillator();
          o.type = b.type ?? "sine";
          o.frequency.setValueAtTime(b.f, t);
          if (b.to) o.frequency.exponentialRampToValueAtTime(b.to, t + d);
          o.connect(amp);
          o.start(t);
          o.stop(t + d + 0.01);
        }
      } catch {
        /* sound is a nicety; never let it break the block */
      }
    },
    [on],
  );
}

export default function GlowSlider({
  label = "Move goal",
  note = "Minutes a day",
  min = 20,
  max = 90,
  step = 5,
  value = 45,
  hot = "#c2452a",
  size = 1.75,
  onChange,
  sound = true,
  autoplay = true,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const blip = useBlip(sound);
  const [live, setLive] = useState(true);
  const [calm, setCalm] = useState(false); // prefers-reduced-motion
  const [v, setV] = useState(value);
  const [held, setHeld] = useState(false);
  const [dip, setDip] = useState(false);
  const now = useRef(value);
  const touched = useRef(-1e9);
  const dipTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(dipTimer.current), []);
  useEffect(() => {
    setV((now.current = value));
  }, [value]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setCalm(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, []);

  const span = Math.max(1e-6, max - min);
  const go = useCallback(
    (next: number, quiet = false) => {
      const n = Math.max(min, Math.min(max, min + Math.round((next - min) / step) * step));
      if (n === now.current) return;
      now.current = n;
      setV(n);
      if (quiet) return;
      onChange?.(n);
      blip([{ f: 900 + ((n - min) / span) * 900, d: 0.016, g: 0.022 }]);
    },
    [min, max, step, span, onChange, blip],
  );
  const drag = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(); // the track runs from 12 to 170 of the tile's 182
    go(min + Math.max(0, Math.min(1, (((e.clientX - r.left) / r.width) * 182 - 12) / 158)) * span);
  };
  const key = (e: RKeyboardEvent<HTMLDivElement>) => {
    const d =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : e.key === "PageUp" ? step * 5 : e.key === "PageDown" ? -step * 5 : 0;
    if (d) go(now.current + d);
    else if (e.key === "Home") go(min);
    else if (e.key === "End") go(max);
    else return;
    e.preventDefault();
  };

  /* a new hot colour is shown at once: the marker glides up near the top, where the tile turns it
     (quietly: no tick, no onChange), and holds there a moment before the glide goes on */
  const shownHot = useRef(hot);
  useEffect(() => {
    if (shownHot.current === hot) return;
    shownHot.current = hot;
    if (calm) return;
    touched.current = performance.now() - 3200;
    go(min + 0.86 * span, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hot]);

  // Left alone: it glides between three places. Silent, and it waits six seconds after any touch.
  useEffect(() => {
    if (!autoplay || !live || calm) return;
    let n = 0;
    const stops = [0.79, 0.14, 0.36];
    const play = () => {
      if (performance.now() - touched.current < 6000) return;
      setDip(true);
      clearTimeout(dipTimer.current);
      dipTimer.current = setTimeout(() => setDip(false), 170);
      go(min + stops[n++ % stops.length] * span, true);
    };
    const first = setTimeout(play, 1400);
    const id = setInterval(play, 3000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [autoplay, live, calm, go, min, span]);

  return (
    <div
      ref={root}
      className="gls-root"
      data-live={live}
      style={{ "--gls-k": size, "--gls-hot": hot } as CSSProperties}
      onPointerDownCapture={() => (touched.current = performance.now())}
      onKeyDownCapture={() => (touched.current = performance.now())}
    >
      <style>{css}</style>
      <div
        className="gls-tile"
        style={{ "--gls-v": (v - min) / span } as CSSProperties}
        role="slider"
        tabIndex={0}
        aria-label={`${label}, ${note}`}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={v}
        data-held={held}
        data-dip={dip}
        onKeyDown={key}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(true);
          drag(e);
        }}
        onPointerMove={(e) => {
          touched.current = performance.now();
          if (held) drag(e);
        }}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
      >
        <span className="gls-in">
          <span className="gls-bg" aria-hidden>
            <i />
            <i />
            <i />
            <span className="gls-grain" />
          </span>
          <span className="gls-label">
            <b>{label}</b>
            <span>{note}</span>
          </span>
          <span className="gls-val">{v}</span>
          <span className="gls-track" aria-hidden>
            <span className="gls-fill" />
            <svg className="gls-thumb" viewBox="0 0 12 9" width="12" height="9">
              <path d="M6 .6 11.2 8.4H.8Z" />
            </svg>
          </span>
        </span>
      </div>
    </div>
  );
}

const css = `
.gls-root {
  --gls-k: 1.75; --gls-hot: #c2452a; --gls-r: 22px;
  --gls-spring: cubic-bezier(.3,1.4,.5,1); --gls-out: cubic-bezier(.2,.8,.2,1);
  position: relative; width: calc(182px * var(--gls-k)); height: calc(104px * var(--gls-k)); font-family: inherit;
  -webkit-font-smoothing: antialiased; user-select: none; -webkit-user-select: none;
}
.gls-root[data-live="false"] * { animation-play-state: paused !important; }
/* drawn at the size it has in a phone, then scaled as one piece */
.gls-tile { --gls-v: .36; position: absolute; left: 0; top: 0; display: block; width: 182px; height: 104px; border-radius: var(--gls-r);
  color: #fff; font-weight: 500; cursor: ew-resize; touch-action: pan-y; -webkit-tap-highlight-color: transparent;
  transform: scale(var(--gls-k)); transform-origin: 0 0; }
.gls-tile:focus-visible { outline: calc(2px / var(--gls-k)) solid #fff; outline-offset: calc(3px / var(--gls-k)); }
.gls-tile:focus:not(:focus-visible) { outline: none; }
.gls-in { position: absolute; inset: 0; display: block; border-radius: inherit; overflow: hidden; isolation: isolate; transition: scale 420ms var(--gls-spring); }
.gls-in::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(255,255,255,.1), inset 0 1px 0 rgba(255,255,255,.16); pointer-events: none; z-index: 3; }
.gls-tile[data-held="true"] .gls-in, .gls-tile[data-dip="true"] .gls-in { scale: .97; transition-duration: 100ms; }

/* dusk rose: a cool mauve that heats up with the value. --gls-v runs from 0 to 1 */
.gls-bg { position: absolute; inset: 0; z-index: -1; }
.gls-bg i { position: absolute; border-radius: 50%; will-change: transform; animation: gls-drift-a 9s ease-in-out infinite alternate; }
.gls-bg i:nth-child(2) { animation-name: gls-drift-b; animation-duration: 11s; }
.gls-bg i:nth-child(3) { animation-name: gls-drift-c; animation-duration: 13s; }
@keyframes gls-drift-a { from { transform: translate3d(-10px, 6px, 0) scale(1); } to { transform: translate3d(14px, -10px, 0) scale(1.12); } }
@keyframes gls-drift-b { from { transform: translate3d(8px, -8px, 0) scale(1.08); } to { transform: translate3d(-12px, 12px, 0) scale(.94); } }
@keyframes gls-drift-c { from { transform: translate3d(0, 10px, 0) scale(.96); } to { transform: translate3d(6px, -14px, 0) scale(1.1); } }
.gls-bg { background: color-mix(in srgb, var(--gls-hot) calc(var(--gls-v) * 100%), #5d5674); transition: background-color 500ms ease; }
.gls-bg i:nth-child(1) { left: -80px; top: -20px; width: 220px; height: 170px; background: radial-gradient(closest-side, color-mix(in srgb, color-mix(in srgb, var(--gls-hot) 45%, #ffa25e) calc(var(--gls-v) * 100%), #c9799a) 0 22%, transparent 100%); translate: calc(var(--gls-v) * 150px) 0; transition: translate 600ms var(--gls-out); }
.gls-bg i:nth-child(2) { left: 80px; top: -60px; width: 190px; height: 170px; background: radial-gradient(closest-side, rgba(70,62,96,.9) 0 30%, transparent 100%); }
.gls-bg i:nth-child(3) { left: -40px; top: 44px; width: 260px; height: 130px; background: radial-gradient(closest-side, color-mix(in srgb, color-mix(in srgb, var(--gls-hot) 18%, #ffdc94) calc(var(--gls-v) * 80%), rgba(226,160,178,.9)) 0 6%, transparent 100%); opacity: .55; }
.gls-tile[data-held="true"] .gls-bg i:nth-child(1) { transition-duration: 120ms; }
.gls-grain { position: absolute; inset: 0; opacity: .34; mix-blend-mode: overlay; pointer-events: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.1 -.1'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>"); }

.gls-label { position: absolute; left: 13px; top: 12px; display: grid; font-size: 13.5px; line-height: 1.16; letter-spacing: -.008em; }
.gls-label b { font-weight: 600; }
.gls-label span { font-weight: 500; color: rgba(255,255,255,.56); }
.gls-val { position: absolute; right: 13px; top: 9px; font-size: 26px; font-weight: 300; letter-spacing: -.02em; line-height: 1.1; font-variant-numeric: tabular-nums; }

/* the track, the fill behind the marker, and the marker itself */
.gls-track { position: absolute; left: 12px; right: 12px; top: 70px; height: 3px; border-radius: 2px; background: rgba(255,255,255,.22); }
.gls-fill { position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--gls-v) * 100%); border-radius: 2px; background: linear-gradient(90deg, rgba(255,255,255,0), #ffe2c4 70%, #fff); transition: width 600ms var(--gls-out); }
.gls-thumb { position: absolute; left: calc(var(--gls-v) * 100%); top: 7px; margin-left: -6px; fill: #fff; filter: drop-shadow(0 2px 6px rgba(0,0,0,.35)); transition: left 600ms var(--gls-out), scale 300ms var(--gls-spring); transform-origin: 50% 0; }
.gls-tile[data-held="true"] .gls-fill, .gls-tile[data-held="true"] .gls-thumb { transition-duration: 60ms, 300ms; }
.gls-tile[data-held="true"] .gls-thumb { scale: 1.35; }

@media (prefers-reduced-motion: reduce) {
  .gls-bg i { animation: none !important; }
  .gls-in, .gls-fill, .gls-thumb, .gls-bg, .gls-bg i { transition-duration: 1ms !important; }
}
`;
