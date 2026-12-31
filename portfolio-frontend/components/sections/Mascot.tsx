"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/i18n/LanguageProvider";

/**
 * Pixel-art Asilbek who strolls along the bottom of the home page.
 * The sprite strip (public/mascot/asilbek-walk.webp) holds 16 frames, all facing right:
 * 0 and 12–15 stand, 1–3 walk, 4–8 jump and land, 9–11 get back up.
 */

const SRC = "/mascot/asilbek-walk.webp";
const FRAMES = 16;
const W = 76; // displayed frame size; the strip is drawn at 2x
const H = 88;
const SPEED = 55; // px per second
const EDGE = 16;
const HIDE_KEY = "asilbek.mascot.hidden";

type Mode = "idle" | "walk" | "jump";

const SEQ: Record<Mode, number[]> = {
  idle: [0, 0, 0, 15, 15, 14, 14, 15, 15, 0, 0, 13],
  walk: [1, 2, 3, 2],
  jump: [4, 5, 6, 7, 8, 9, 10, 11, 0],
};
const FRAME_MS: Record<Mode, number> = { idle: 240, walk: 130, jump: 110 };

/** Random number between a and b. */
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Runs the animation; desktop only, and still for visitors who prefer reduced motion. */
export default function Mascot() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [frame, setFrame] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [bubble, setBubble] = useState(false);

  const box = useRef<HTMLDivElement>(null);
  const s = useRef({
    x: EDGE,
    target: EDGE,
    dir: 1 as 1 | -1,
    mode: "idle" as Mode,
    step: 0,
    frameAt: 0,
    idleUntil: 0,
  });

  // Decide on the client only: stored preference and reduced motion.
  useEffect(() => {
    try {
      if (localStorage.getItem(HIDE_KEY) === "1") return;
    } catch {
      // Storage blocked — show the mascot; an uncaught error would take the page down.
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    s.current.x = Math.max(EDGE, window.innerWidth * 0.15);
    setVisible(true);
  }, []);

  /** Writes the position straight to the DOM to avoid a render per frame. */
  const place = () => {
    if (box.current) box.current.style.transform = `translateX(${s.current.x}px)`;
  };

  /** Starts a jump unless one is already running. */
  const startJump = useCallback(() => {
    const st = s.current;
    if (st.mode === "jump") return;
    st.mode = "jump";
    st.step = 0;
    st.frameAt = 0;
  }, []);

  useEffect(() => {
    if (!visible) return;
    /** Rightmost position that keeps the sprite on screen. */
    const maxX = () => Math.max(EDGE, window.innerWidth - W - EDGE);

    if (reduced) {
      s.current.x = maxX() - 40;
      place();
      setFrame(0);
      return;
    }

    let raf = 0;
    let last = performance.now();
    s.current.idleUntil = last + rand(800, 2000);

    /** Advances movement and sprite frame by one animation frame. */
    const tick = (now: number) => {
      const st = s.current;
      const dt = Math.min(64, now - last) / 1000;
      last = now;

      if (st.mode === "idle" && now >= st.idleUntil) {
        st.target = rand(EDGE, maxX());
        if (Math.abs(st.target - st.x) > 60) {
          st.dir = st.target > st.x ? 1 : -1;
          setDir(st.dir);
          st.mode = "walk";
          st.step = 0;
        } else {
          st.idleUntil = now + rand(1500, 3000);
        }
      }

      if (st.mode === "walk") {
        st.x += st.dir * SPEED * dt;
        const arrived = st.dir === 1 ? st.x >= st.target : st.x <= st.target;
        if (arrived) {
          st.x = st.target;
          if (Math.random() < 0.25) {
            st.mode = "jump";
            st.step = 0;
          } else {
            st.mode = "idle";
            st.step = 0;
            st.idleUntil = now + rand(1800, 4500);
          }
        }
      } else if (st.mode === "jump" && st.step >= 1 && st.step <= 4) {
        st.x += st.dir * SPEED * 1.6 * dt; // carry forward while airborne
      }
      st.x = Math.min(maxX(), Math.max(EDGE, st.x));

      if (now - st.frameAt >= FRAME_MS[st.mode]) {
        st.frameAt = now;
        const seq = SEQ[st.mode];
        if (st.mode === "jump" && st.step >= seq.length) {
          st.mode = "idle";
          st.step = 0;
          st.idleUntil = now + rand(1500, 3500);
        }
        const cur = SEQ[st.mode];
        setFrame(cur[st.step % cur.length]);
        st.step += 1;
      }

      place();
      raf = requestAnimationFrame(tick);
    };

    place();
    raf = requestAnimationFrame(tick);
    /** Keeps the mascot on screen when the window shrinks. */
    const onResize = () => {
      s.current.x = Math.min(maxX(), s.current.x);
      s.current.target = Math.min(maxX(), s.current.target);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [visible, reduced]);

  useEffect(() => {
    if (!bubble) return;
    const id = window.setTimeout(() => setBubble(false), 1800);
    return () => window.clearTimeout(id);
  }, [bubble]);

  if (!visible) return null;

  /** Says hi and jumps. */
  const onClick = () => {
    setBubble(true);
    if (!reduced) startJump();
  };

  /** Hides the mascot and remembers the choice. */
  const hide = () => {
    try {
      localStorage.setItem(HIDE_KEY, "1");
    } catch {
      // Storage blocked — it stays hidden until the next visit.
    }
    setVisible(false);
  };

  return (
    <div className="hidden md:block fixed bottom-0 left-0 z-40 pointer-events-none">
      <div ref={box} className="relative will-change-transform" style={{ width: W, height: H }}>
        {bubble && (
          <span
            role="status"
            className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-ink px-3 py-1.5 text-[13px] font-semibold text-white shadow-lift"
          >
            {t.home.mascotHi}
          </span>
        )}
        <button
          type="button"
          onClick={onClick}
          aria-label={t.home.mascotLabel}
          title={t.home.mascotLabel}
          className="pointer-events-auto block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          style={{
            width: W,
            height: H,
            backgroundImage: `url(${SRC})`,
            backgroundSize: `${W * FRAMES}px ${H}px`,
            backgroundPosition: `-${frame * W}px 0`,
            backgroundRepeat: "no-repeat",
            transform: dir === -1 ? "scaleX(-1)" : undefined,
          }}
        />
        <button
          type="button"
          onClick={hide}
          aria-label={t.home.mascotHide}
          title={t.home.mascotHide}
          className="pointer-events-auto absolute -top-1 -right-2 w-6 h-6 grid place-items-center rounded-full border border-line bg-surface text-[12px] leading-none text-ink-muted opacity-60 hover:opacity-100 focus-visible:opacity-100 transition-opacity"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
