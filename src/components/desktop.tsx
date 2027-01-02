"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Feed, Made, Memes } from "@/components/apps";
import { Guess } from "@/components/guess";
import { note } from "@/lib/note";
import { links, profile, schools } from "@/lib/profile";
import { Wallpaper } from "@/components/wallpaper";

/** calm: one checkbox. landing: the guessing game. burst and mess: the desktop. */
type Phase = "calm" | "landing" | "burst" | "mess" | "leaving";

type App = {
  id: string;
  title: string;
  /** Position as a percentage of the desktop, and size in pixels. */
  x: number;
  y: number;
  w: number;
  h: number;
  body: ReactNode;
};

const ME = "me";

/** In page order for small screens. x and y say where a window prefers to be. */
const apps: App[] = [
  { id: "made", title: "made", x: 0, y: 100, w: 430, h: 352, body: <Made /> },
  { id: "feed", title: "worth rereading", x: 100, y: 40, w: 370, h: 640, body: <Feed /> },
  { id: "memes", title: "memes", x: 52, y: 40, w: 420, h: 506, body: <Memes /> },
];

const intro = { id: ME, title: "me", x: 0, y: 0, w: 430, h: 376 };

/** Open at the start, if there is a free place. All other windows wait in the taskbar. */
const startWith = ["memes", "feed", "made"];

const GAP = 28;
type Point = { left: number; top: number };
type Rect = Point & { w: number; h: number };

/** Finds the free place nearest to the preferred one. Without a free place, "clear" is false. */
function findPlace(a: Omit<App, "body">, taken: Rect[], width: number, height: number) {
  const w = Math.min(a.w, width - GAP * 2);
  const h = Math.min(a.h, height - GAP * 2);
  const maxX = Math.max(GAP, width - w - GAP);
  const maxY = Math.max(GAP, height - h - GAP);
  const wantX = GAP + ((maxX - GAP) * a.x) / 100;
  const wantY = GAP + ((maxY - GAP) * a.y) / 100;
  let best = { left: wantX, top: wantY, clear: false, cost: Infinity };
  for (let i = 0; i <= 24; i++)
    for (let k = 0; k <= 16; k++) {
      const left = Math.round(GAP + ((maxX - GAP) * i) / 24);
      const top = Math.round(GAP + ((maxY - GAP) * k) / 16);
      const overlap = taken.reduce((sum, t) => {
        const ox = Math.min(left + w, t.left + t.w) - Math.max(left, t.left) + GAP;
        const oy = Math.min(top + h, t.top + t.h) - Math.max(top, t.top) + GAP;
        return sum + (ox > 0 && oy > 0 ? ox * oy : 0);
      }, 0);
      const cost = overlap * 1000 + Math.hypot(left - wantX, top - wantY);
      if (cost < best.cost) best = { left, top, clear: overlap === 0, cost };
    }
  return { left: best.left, top: best.top, w, h, clear: best.clear };
}

/** First layout: separate windows, and only those that have space. */
function firstLayout(width: number, height: number) {
  const pos: Record<string, Point> = {};
  const taken: Rect[] = [];
  for (const id of [ME, ...startWith]) {
    const a = id === ME ? intro : apps.find((x) => x.id === id)!;
    const p = findPlace(a, taken, width, height);
    if (!p.clear) continue;
    taken.push(p);
    pos[id] = { left: p.left, top: p.top };
  }
  return { pos, closed: apps.map((a) => a.id).filter((id) => !pos[id]) };
}

const isWide = () => window.matchMedia("(min-width: 900px)").matches;
const TASKBAR = 46;

export function Desktop() {
  const [phase, setPhase] = useState<Phase>("calm");
  const [order, setOrder] = useState<string[]>([...apps.map((a) => a.id), ME]);
  const [closed, setClosed] = useState<string[]>([]);
  const [pos, setPos] = useState<Record<string, Point>>({});
  const desk = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);

  const unleash = useCallback(() => {
    clearTimeout(timer.current);
    if (isWide()) {
      const first = firstLayout(window.innerWidth, window.innerHeight - TASKBAR);
      setPos(first.pos);
      setClosed(first.closed);
    }
    setPhase("burst");
    timer.current = window.setTimeout(() => setPhase("mess"), 1900);
  }, []);

  const calm = useCallback(() => {
    clearTimeout(timer.current);
    setPhase("leaving");
    timer.current = window.setTimeout(() => {
      setPhase("calm");
      setClosed([]);
      setPos({});
      setOrder([...apps.map((a) => a.id), ME]);
      window.scrollTo(0, 0);
    }, 450);
  }, []);

  const enterLanding = useCallback((how: "checkbox" | "scroll") => {
    clearTimeout(timer.current);
    note("left_first_page", { how });
    setPhase("landing");
  }, []);

  // /#mess opens the full desktop directly (for example, from the blog).
  useEffect(() => {
    if (window.location.hash === "#mess") unleash();
    return () => clearTimeout(timer.current);
  }, [unleash]);

  // Visitors who scroll look for more. They get more.
  useEffect(() => {
    if (phase !== "calm") return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 8 && !e.ctrlKey) enterLanding("scroll");
    };
    let y0 = 0;
    const onStart = (e: TouchEvent) => { y0 = e.touches[0].clientY; };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && y0 - e.touches[0].clientY > 40) enterLanding("scroll");
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
    };
  }, [phase, enterLanding]);

  const raise = (id: string) =>
    setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id]));

  function openApp(id: string) {
    note("window_opened", { window: id });
    if (closed.includes(id) && isWide()) {
      const all = [...apps, intro];
      const taken = all
        .filter((a) => a.id !== id && !closed.includes(a.id) && pos[a.id])
        .map((a) => ({ ...pos[a.id], w: a.w, h: a.h }));
      const p = findPlace(all.find((a) => a.id === id)!, taken, window.innerWidth, window.innerHeight - TASKBAR);
      setPos({ ...pos, [id]: { left: p.left, top: p.top } });
    }
    setClosed((c) => c.filter((x) => x !== id));
    raise(id);
    requestAnimationFrame(() => {
      const el = document.getElementById(`win-${id}`);
      el?.focus({ preventScroll: true });
      const stacked = desk.current && getComputedStyle(desk.current).getPropertyValue("--stacked").trim() === "1";
      if (stacked) el?.scrollIntoView({ block: "start" });
    });
  }

  function drag(id: string, e: PointerEvent<HTMLElement>) {
    if ((e.target as Element).closest("button") || e.button !== 0) return;
    const root = desk.current;
    const win = e.currentTarget.closest<HTMLElement>(".win");
    if (!root || !win || getComputedStyle(win).position !== "absolute") return;
    const bar = e.currentTarget;
    const area = root.getBoundingClientRect();
    const r = win.getBoundingClientRect();
    const dx = e.clientX - r.left;
    const dy = e.clientY - r.top;
    bar.setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => {
      const left = Math.min(Math.max(ev.clientX - area.left - dx, 80 - r.width), area.width - 80);
      const top = Math.min(Math.max(ev.clientY - area.top - dy, 0), area.height - 80);
      setPos((p) => ({ ...p, [id]: { left, top } }));
    };
    const stop = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", stop);
      bar.removeEventListener("pointercancel", stop);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
  }

  function frame(a: Omit<App, "body">, i: number, body: ReactNode) {
    const style = {
      "--w": `${a.w}px`,
      "--h": `${a.h}px`,
      "--i": i,
      zIndex: order.indexOf(a.id) + 1,
      ...pos[a.id],
    } as CSSProperties;
    return (
      <section
        key={a.id}
        id={`win-${a.id}`}
        className={`win win-${a.id}`}
        style={style}
        hidden={closed.includes(a.id)}
        aria-label={a.title}
        tabIndex={-1}
        onPointerDownCapture={() => raise(a.id)}
        onFocusCapture={() => raise(a.id)}
      >
        <header className="bar" onPointerDown={(e) => drag(a.id, e)}>
          <span>{a.title}</span>
          <button type="button" aria-label={`close ${a.title}`} onClick={() => { note("window_closed", { window: a.id }); setClosed((c) => [...c, a.id]); }}>
            <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
        </header>
        <div className="body">{body}</div>
      </section>
    );
  }

  const isMess = phase === "burst" || phase === "mess";

  return (
    <main className="desk" data-phase={phase}>
      {phase === "landing" && <Guess onDone={unleash} onBack={calm} />}
      <Wallpaper />
      <div className="area" ref={desk}>
        {frame(
          intro,
          0,
          <div className="intro">
            <h1 className="name" aria-label={profile.name}><span>Manav</span> <em>Hirani</em></h1>
            <p className="line">computer scientist, <br />currently at sandisk. <br />i build things to <br />see if they work.</p>
            <div className="more">
              <p>the ones i like best figure something out on their own. better still if it wasn&apos;t what i had in mind.</p>
              <p className="before">
                {schools.map((x) => <span key={x.name}>{x.name}, {x.degree}, {x.year}</span>)}
              </p>
              <p className="reach">
                <a href={links.email}>email</a>
                <a href={links.github} target="_blank" rel="noreferrer">github</a>
                <a href={links.linkedin} target="_blank" rel="noreferrer">linkedin</a>
                <a href={links.x} target="_blank" rel="noreferrer">x</a>
                <a href={links.scholar} target="_blank" rel="noreferrer">papers</a>
              </p>
            </div>
            <label className="keep">
              <input type="checkbox" checked={!isMess && phase !== "landing"} onChange={(e) => (e.target.checked ? calm() : enterLanding("checkbox"))} />
              leave it like this
            </label>
          </div>
        )}
        {apps.map((a, i) => frame(a, i + 1, a.body))}
      </div>
      <nav className="taskbar" aria-label="windows">
        <div className="tasks">
          {[intro, ...apps].map((a) => (
            <button key={a.id} type="button" data-closed={closed.includes(a.id)} onClick={() => openApp(a.id)}>
              {a.title}
            </button>
          ))}
          <Link href="/blog">writing</Link>
        </div>
        <a href={links.email} className="mail">say hi</a>
      </nav>
    </main>
  );
}
