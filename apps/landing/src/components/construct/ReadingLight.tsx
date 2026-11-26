// Construct Design · reading-light. Its motion is tuned by hand: leave the physics. https://www.tobiadonadon.com/projects/construct/design?block=reading-light

/**
 * READING LIGHT
 *
 * A statement you read by scrolling. The paragraph sits still, pale, and the
 * scroll moves a light through it: each word comes up to full ink as the light
 * reaches it, with a soft edge a few words wide. The phrases you mark get a
 * highlighter pulled across them, word by word, as a pen would. Scroll back
 * and the light goes back with you.
 *
 * It owns its scroll: the block is a small scroll area (wheel, touch and keys
 * all work) and nothing listens to the page. Left alone it reads itself, back
 * and forth, and stops the moment a pointer, a finger or a key arrives.
 *
 * One file, React only. It fills its parent: give the parent a size.
 *
 *   <div style={{ height: 420 }}>
 *     <ReadingLight text="We make [one thing] and we make it well." />
 *   </div>
 *
 * Props
 *   text      the paragraph; put [square brackets] round a phrase to highlight it
 *   label     the small name above it                          "Margin"
 *   note      the grey words beside the name                   "Why we built it"
 *   accent    the highlighter                                   "#ffe14a"
 *   spread    how many words wide the light's soft edge is      4
 *   autoplay  read itself while nobody is there                 true
 *   onRead    called once each time the last word is reached
 *   sound     a soft pen tick when a highlight finishes (silent under <html data-cd-mute="1">)  true
 *
 * Keyboard: focus it, then ↑/↓ (a tenth), Space/PageDown (half), Home/End.
 * Reduced motion: no autoplay and no lag; the words still follow your scroll.
 */

import { Fragment, useCallback, useEffect, useMemo, useRef, type CSSProperties } from "react";

/* ------------------------------------------------------------------ sound
   A tiny synthesized click, made in the browser (no audio files, nothing to
   load). Silent when `sound` is false, when the page sets
   <html data-cd-mute="1">, and until the visitor has interacted with the
   page. The AudioContext is created on the first sound, not before.
   To make the block silent for good, delete this hook and its calls. */
type Blip = {
  f: number; //          start frequency, Hz (for noise: the band's centre)
  to?: number; //        glide to this frequency over the sound
  d?: number; //         length in seconds (≤ 0.06)
  g?: number; //         peak gain (capped at 0.06)
  type?: OscillatorType; // "sine" | "triangle" | "square" | "sawtooth"
  noise?: boolean; //    a filtered noise burst instead of a tone (clicks, taps)
  at?: number; //        start this many seconds from now
};
function useBlip(on: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => () => void ctx.current?.close().catch(() => {}), []);
  return useCallback(
    (b: Blip) => {
      if (!on || typeof window === "undefined") return;
      if (document.documentElement.dataset.cdMute === "1") return;
      const ua = (navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation;
      if (ua && !ua.hasBeenActive) return;
      try {
        const AC =
          window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const a = (ctx.current ??= new AC());
        if (a.state === "suspended") void a.resume();
        const t = a.currentTime + (b.at ?? 0);
        const d = Math.min(b.d ?? 0.035, 0.06);
        const amp = a.createGain();
        amp.gain.setValueAtTime(0.0001, t);
        amp.gain.exponentialRampToValueAtTime(Math.min(b.g ?? 0.035, 0.06), t + 0.003);
        amp.gain.exponentialRampToValueAtTime(0.0001, t + d);
        amp.connect(a.destination);
        let src: AudioScheduledSourceNode;
        if (b.noise) {
          const buf = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
          const n = a.createBufferSource();
          n.buffer = buf;
          const bp = a.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = b.f;
          bp.Q.value = 1.4;
          n.connect(bp).connect(amp);
          src = n;
        } else {
          const o = a.createOscillator();
          o.type = b.type ?? "sine";
          o.frequency.setValueAtTime(b.f, t);
          if (b.to) o.frequency.exponentialRampToValueAtTime(b.to, t + d);
          o.connect(amp);
          src = o;
        }
        src.start(t);
        src.stop(t + d + 0.01);
      } catch {
        /* sound is a nicety; never let it break the block */
      }
    },
    [on],
  );
}

/* ----------------------------------------------------------- scroll drive
   The block owns a small scroll area, and everything in it is drawn from how
   far that area is scrolled (0 → 1). This hook reads the position once a
   frame and hands it to `frame`. While nobody is there it scrolls the area
   itself, slowly, back and forth, so the block shows what it does; a pointer,
   a wheel, a finger or a key stops that at once, and it starts again 1.8s
   after they leave. With `stops` it also settles on a stop when a scroll
   ends (the next one in the direction you were going, once you are a fifth
   of the way there), and the arrow keys walk from stop to stop.
   No window listeners: it only ever looks at its own two elements. */
type Frame = { p: number; dt: number; user: boolean; reduced: boolean };
type Drive = { auto: boolean; stops?: number; leg?: number; hold?: number; frame: (f: Frame) => void };
function useScrollDrive({ auto, stops = 0, leg = 5200, hold = 900, frame }: Drive) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const cb = useRef(frame);
  cb.current = frame;
  const go = useRef<(top: number) => void>(() => {});

  useEffect(() => {
    const el = root.current;
    const sc = scroller.current;
    if (!el || !sc) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const n = Math.max(2, stops); // the demo walks these; with no stops, just the two ends
    let visible = typeof IntersectionObserver === "undefined";
    let hover = false;
    let focus = false;
    let touching = false;
    let lastUser = -1e9; //   the last time a person moved it
    let person = false; //    a person has the scroll (until the demo takes it back)
    let glide: number | null = null; // a position we are easing to (a stop, a key press)
    let gy = 0;
    let mine = -10; //        the last position we set ourselves
    let rest = 0; //          the stop it last rested on
    let demo: { from: number; to: number; t: number; dur: number; wait: number; i: number; dir: number } | null = null;
    let raf = 0;
    let last = performance.now();
    const max = () => Math.max(1, sc.scrollHeight - sc.clientHeight);
    const put = (y: number) => {
      sc.scrollTop = y;
      mine = sc.scrollTop;
    };
    const take = () => {
      lastUser = performance.now();
      if (!person && stops > 1) rest = Math.round((sc.scrollTop / max()) * (stops - 1));
      person = true;
      demo = null;
    };
    go.current = (top) => {
      take();
      gy = sc.scrollTop;
      glide = Math.min(max(), Math.max(0, top));
      if (stops > 1) rest = Math.round((glide / max()) * (stops - 1));
    };

    const onWheel = () => {
      take();
      glide = null;
    };
    const onTouchStart = () => {
      touching = true;
      take();
      glide = null;
    };
    const onTouchEnd = () => {
      touching = false;
      lastUser = performance.now();
    };
    const onScroll = () => {
      if (person && Math.abs(sc.scrollTop - mine) > 1.5) lastUser = performance.now();
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hover = true;
      take();
    };
    const onLeave = () => {
      hover = false;
      lastUser = performance.now();
    };
    const onFocusIn = (e: FocusEvent) => {
      let keyboard = true;
      try {
        keyboard = !!(e.target as Element | null)?.matches(":focus-visible");
      } catch {
        keyboard = true;
      }
      if (!keyboard) return;
      focus = true;
      take();
    };
    const onFocusOut = () => {
      focus = false;
      lastUser = performance.now();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== sc && (e.key === " " || e.key === "Enter")) return; // a button inside keeps its keys
      const m = max();
      const y = glide ?? sc.scrollTop;
      const fwd = e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const back = e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      let to: number | null = null;
      if (e.key === "Home") to = 0;
      else if (e.key === "End") to = m;
      else if (fwd || back) {
        const d = fwd ? 1 : -1;
        if (stops > 1) to = ((Math.min(stops - 1, Math.max(0, Math.round((y / m) * (stops - 1)) + d))) / (stops - 1)) * m;
        else to = y + d * m * (e.key.length > 1 && !e.key.startsWith("Arrow") ? 0.5 : e.key === " " ? 0.5 : 0.1);
      }
      if (to === null) return;
      e.preventDefault();
      go.current(to);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const m = max();
      const reduced = mq.matches;
      const idle = !hover && !focus && !touching && now - lastUser > 1800;
      if (auto && !reduced && idle) {
        if (!demo) {
          // take over from wherever it was left
          person = false;
          glide = null;
          const y = sc.scrollTop;
          const dir = y >= m - 2 ? -1 : 1;
          const i = dir === 1 ? Math.min(n - 1, Math.floor((y / m) * (n - 1) + 0.02) + 1) : n - 2;
          const to = (i / (n - 1)) * m;
          demo = { from: y, to, t: 0, wait: 0.4, i, dir, dur: Math.max(0.4, ((leg / 1000) * Math.abs(to - y)) / (m / (n - 1))) };
        }
        const d = demo;
        if (d.wait > 0) d.wait -= dt;
        else {
          d.t = Math.min(1, d.t + dt / d.dur);
          put(d.from + (d.to - d.from) * (0.5 - 0.5 * Math.cos(Math.PI * d.t)));
          if (d.t >= 1) {
            const dir = d.i + d.dir > n - 1 || d.i + d.dir < 0 ? -d.dir : d.dir;
            const i = d.i + dir;
            demo = { from: d.to, to: (i / (n - 1)) * m, t: 0, dur: leg / 1000, wait: hold / 1000, i, dir };
          }
        }
      } else {
        demo = null;
        if (glide !== null) {
          gy += (glide - gy) * (1 - Math.exp(-dt * 13));
          if (Math.abs(glide - gy) < 0.6) {
            gy = glide;
            glide = null;
          }
          put(gy);
        } else if (stops > 1 && person && !touching && now - lastUser > 150) {
          const at = (sc.scrollTop / m) * (stops - 1);
          if (at > rest + 0.2) rest = Math.max(rest + 1, Math.round(at));
          else if (at < rest - 0.2) rest = Math.min(rest - 1, Math.round(at));
          rest = Math.min(stops - 1, Math.max(0, rest));
          const near = (rest / (stops - 1)) * m;
          if (Math.abs(near - sc.scrollTop) > 1) {
            gy = sc.scrollTop;
            glide = near;
          }
        }
      }
      cb.current({ p: Math.min(1, Math.max(0, sc.scrollTop / m)), dt, user: person, reduced });
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.15 });
      io.observe(el);
    }
    sc.addEventListener("wheel", onWheel, { passive: true });
    sc.addEventListener("touchstart", onTouchStart, { passive: true });
    sc.addEventListener("touchend", onTouchEnd, { passive: true });
    sc.addEventListener("touchcancel", onTouchEnd, { passive: true });
    sc.addEventListener("scroll", onScroll, { passive: true });
    sc.addEventListener("keydown", onKey);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      sc.removeEventListener("wheel", onWheel);
      sc.removeEventListener("touchstart", onTouchStart);
      sc.removeEventListener("touchend", onTouchEnd);
      sc.removeEventListener("touchcancel", onTouchEnd);
      sc.removeEventListener("scroll", onScroll);
      sc.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
    };
  }, [auto, stops, leg, hold]);

  return { root, scroller, go };
}

/** A spring, stepped in small slices so a slow frame can't blow it up. */
type Spring = { x: number; v: number };
function spring(s: Spring, to: number, dt: number, k: number, c: number) {
  const steps = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (-k * (s.x - to) - c * s.v) * h;
    s.x += s.v * h;
  }
}
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

type Props = {
  text?: string;
  label?: string;
  note?: string;
  accent?: string;
  spread?: number;
  autoplay?: boolean;
  onRead?: () => void;
  sound?: boolean;
};

const TEXT =
  "Most notes are written once and never read again. Margin [reads them] for you. It [links] today's thought to the one you had last spring, and [hands both back] the moment you need them.";

const LEAD = 2; // words already lit before any scroll, so it never starts blank

type Word = { word: string; mark: boolean; last: boolean };
function parse(text: string): Word[] {
  let on = false;
  return text
    .trim()
    .split(/\s+/)
    .map((raw) => {
      if (raw.startsWith("[")) on = true;
      const mark = on;
      const closes = raw.includes("]");
      if (closes) on = false;
      return { word: raw.replace(/[[\]]/g, ""), mark, last: mark && closes };
    });
}

export default function ReadingLight({
  text = TEXT,
  label = "Margin",
  note = "Why we built it",
  accent = "#ffe14a",
  spread = 4,
  autoplay = true,
  onRead,
  sound = true,
}: Props) {
  const blip = useBlip(sound);
  const words = useMemo(() => parse(text), [text]);
  const soft = Math.max(0.5, spread);
  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const count = useRef<HTMLSpanElement>(null);
  const st = useRef({ x: 0, v: 0, shown: -1, w: [] as number[], m: [] as number[], n: -1, read: false });
  st.current.shown = -1; // a prop may have changed: paint the next frame again

  const { root, scroller } = useScrollDrive({
    auto: autoplay,
    leg: 7200,
    hold: 1200,
    frame: ({ p, dt, user, reduced }) => {
      const s = st.current;
      if (reduced) {
        s.x = p;
        s.v = 0;
      } else spring(s, p, dt, 130, 21);
      if (Math.abs(s.x - s.shown) < 0.00004) return;
      s.shown = s.x;
      const n = words.length;
      // where the light is, in words: it starts LEAD words in and ends past the last one
      const head = LEAD + clamp(s.x, 0, 1.05) * (n + soft + 1 - LEAD);
      let lit = 0;
      for (let i = 0; i < n; i++) {
        const el = spans.current[i];
        if (!el) continue;
        const w = Math.round(clamp((head - i) / soft) * 250) / 250;
        if (w > 0.5) lit++;
        if (w !== s.w[i]) {
          s.w[i] = w;
          el.style.setProperty("--w", String(w));
        }
        if (!words[i].mark) continue;
        const m = Math.round(clamp(head - i - soft) * 250) / 250; // the pen follows one word behind the light
        if (m !== s.m[i]) {
          if (user && words[i].last && m >= 1 && (s.m[i] ?? 1) < 1) blip({ f: 2600, noise: true, d: 0.022, g: 0.034 });
          s.m[i] = m;
          el.style.setProperty("--m", String(m));
        }
      }
      if (lit !== s.n) {
        s.n = lit;
        if (count.current) count.current.textContent = String(lit);
      }
      root.current?.style.setProperty("--p", clamp(s.x).toFixed(4));
      if (p > 0.995 && !s.read) {
        s.read = true;
        if (user) onRead?.();
      } else if (p < 0.6) s.read = false;
    },
  });

  return (
    <>
      <style>{css}</style>
      <div ref={root} className="rlt" style={{ "--rlt-accent": accent } as CSSProperties}>
        <div ref={scroller} className="rlt-scroll" tabIndex={0} role="group" aria-label={`${label}: ${note}. Scroll to read.`}>
          <div className="rlt-pin">
            <div className="rlt-head">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <rect x="0.75" y="0.75" width="12.5" height="12.5" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M4.5 3.5v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <b>{label}</b>
              <span>{note}</span>
            </div>
            <p className="rlt-text">
              {words.map((w, i) => {
                const joined = w.mark && !w.last; // the highlight runs through the space to the next word
                return (
                  <Fragment key={i}>
                    <span
                      ref={(el) => {
                        spans.current[i] = el;
                      }}
                      className="rlt-w"
                      data-mark={w.mark || undefined}
                      style={{ "--w": clamp((LEAD - i) / soft) } as CSSProperties}
                    >
                      {w.word}
                      {joined ? " " : ""}
                    </span>
                    {joined ? "" : " "}
                  </Fragment>
                );
              })}
            </p>
            <div className="rlt-foot" aria-hidden>
              <i className="rlt-bar" />
              <span className="rlt-count">
                <span ref={count}>{LEAD}</span> of {words.length} words
              </span>
              <span className="rlt-hint">
                Scroll
                <svg width="10" height="12" viewBox="0 0 10 12">
                  <path d="M5 1v9M1.5 6.8 5 10.3l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>
          <div className="rlt-run" aria-hidden />
        </div>
      </div>
    </>
  );
}

const css = `
.rlt {
  --rlt-accent: #ffe14a;
  --rlt-ink: #17181a;
  --p: 0;
  position: relative;
  box-sizing: border-box;
  width: 100%; height: 100%;
  min-width: 280px; min-height: 300px;
  container-type: size;
  color: var(--rlt-ink);
  font-family: inherit;
  -webkit-tap-highlight-color: transparent;
}
.rlt *, .rlt *::before, .rlt *::after { box-sizing: border-box; }
.rlt svg { display: block; flex: none; }

/* the scroll area: the picture is pinned, the empty run below it is the travel */
.rlt-scroll {
  position: absolute; inset: 0;
  overflow-x: hidden; overflow-y: auto;
  scrollbar-width: none;
  outline: none;
  border-radius: inherit;
}
.rlt-scroll::-webkit-scrollbar { display: none; }
.rlt-scroll:focus-visible { box-shadow: inset 0 0 0 2px var(--rlt-ink); border-radius: 14px; }
.rlt-pin {
  position: sticky; top: 0;
  height: 100%;
  display: flex; flex-direction: column;
  padding: clamp(20px, 6cqh, 38px) clamp(26px, 7cqw, 50px) clamp(16px, 5cqh, 30px);
}
.rlt-run { height: 260%; }

.rlt-head {
  display: flex; align-items: center; gap: 7px;
  font-size: 12.5px; line-height: 1;
  color: #737270;
}
.rlt-head b { font-weight: 500; color: var(--rlt-ink); }
.rlt-head svg { color: var(--rlt-ink); margin-right: 1px; }

.rlt-text {
  display: block;
  margin: auto 0;
  padding: clamp(10px, 3cqh, 20px) 0;
  font-size: clamp(18px, min(5.5cqw, 7.1cqh), 38px);
  line-height: 1.24;
  font-weight: 500;
  letter-spacing: -0.022em;
  text-wrap: pretty;
}
/* one word: --w is how far the light has reached it (0 → 1) */
.rlt-w {
  --w: 0; --m: 0;
  opacity: calc(.15 + var(--w) * .85);
}
/* a marked word: the pen is a strip of colour that grows from the left */
.rlt-w[data-mark] {
  background: linear-gradient(var(--rlt-accent), var(--rlt-accent)) no-repeat 0 72% / calc(var(--m) * 100%) 52%;
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
  opacity: calc(.15 + max(var(--w), var(--m)) * .85);
}

.rlt-foot {
  position: relative;
  display: flex; align-items: center; justify-content: space-between;
  padding-top: 12px;
  font-size: 11.5px; line-height: 1;
  color: #8b8a87;
  font-variant-numeric: tabular-nums;
}
.rlt-foot::before, .rlt-bar {
  content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1.5px; border-radius: 2px;
}
.rlt-foot::before { background: rgb(23 24 26 / .1); }
.rlt-bar { background: var(--rlt-ink); transform-origin: 0 50%; transform: scaleX(var(--p)); }
.rlt-hint {
  display: inline-flex; align-items: center; gap: 5px;
  opacity: calc(1 - var(--p) * 6);
}
.rlt-hint svg { animation: rlt-nudge 1.6s cubic-bezier(.5, 0, .3, 1) infinite; }
@keyframes rlt-nudge { 0%, 100% { transform: translateY(-1.5px); } 50% { transform: translateY(1.5px); } }

@media (prefers-reduced-motion: reduce) {
  .rlt-hint svg { animation: none; }
}
`;
