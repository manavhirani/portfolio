"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { CanCombat, Chat, Feed, Login, Memes, Saves, Terminal, XMap } from "@/components/apps";
import { Landing } from "@/components/landing";
import { profile } from "@/lib/profile";
import { Wallpaper } from "@/components/wallpaper";

/** calm: one checkbox. landing: the locked city. burst and mess: the desktop. */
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

const MINIMAL = "minimal";

/** Page order in tidy mode and on small screens. x and y say where a window prefers to be. */
const apps: App[] = [
  { id: "terminal", title: "About", x: 0, y: 100, w: 400, h: 430, body: <Terminal /> },
  { id: "memes", title: "Memes", x: 46, y: 30, w: 420, h: 506, body: <Memes /> },
  { id: "feed", title: "X", x: 100, y: 60, w: 370, h: 640, body: <Feed /> },
  { id: "map", title: "X-Map", x: 50, y: 0, w: 350, h: 430, body: <XMap /> },
  { id: "can", title: "CAN Combat", x: 40, y: 100, w: 430, h: 270, body: <CanCombat /> },
  { id: "login", title: "Login", x: 60, y: 100, w: 320, h: 320, body: <Login /> },
  { id: "saves", title: "Education", x: 0, y: 60, w: 400, h: 370, body: <Saves /> },
  { id: "chat", title: "Messages", x: 80, y: 100, w: 300, h: 390, body: <Chat /> },
];

const intro = { id: MINIMAL, title: "Minimal", x: 0, y: 0, w: 330, h: 262 };

/** Open at the start, if there is a free place. All other windows wait in the taskbar. */
const startWith = ["memes", "feed", "terminal"];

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
  for (const id of [MINIMAL, ...startWith]) {
    const a = id === MINIMAL ? intro : apps.find((x) => x.id === id)!;
    const p = findPlace(a, taken, width, height);
    if (!p.clear) continue;
    taken.push(p);
    pos[id] = { left: p.left, top: p.top };
  }
  return { pos, closed: apps.map((a) => a.id).filter((id) => !pos[id]) };
}

const isWide = () => window.matchMedia("(min-width: 900px)").matches;
const TASKBAR = 46;

const agentLines: Record<string, string[]> = {
  planner: ["I made a plan", "new plan", "the plan has a plan"],
  retriever: ["found a meme", "found 400 memes", "is this a source?"],
  critic: ["needs more memes", "I disagree", "LGTM (I did not look)"],
};

/** Gets the 3D code early, when a visitor is about to clear the checkbox. */
const warmUp = () => void import("@/components/landing-scene").catch(() => {});

export function Desktop() {
  const [phase, setPhase] = useState<Phase>("calm");
  const [order, setOrder] = useState<string[]>([...apps.map((a) => a.id), MINIMAL]);
  const [closed, setClosed] = useState<string[]>([]);
  const [pos, setPos] = useState<Record<string, Point>>({});
  const [tidy, setTidy] = useState(false);
  const [agents, setAgents] = useState(false);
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
      setTidy(false);
      setAgents(false);
      setOrder([...apps.map((a) => a.id), MINIMAL]);
      window.scrollTo(0, 0);
    }, 450);
  }, []);

  const enterLanding = useCallback(() => {
    clearTimeout(timer.current);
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
      if (e.deltaY > 8 && !e.ctrlKey) enterLanding();
    };
    let y0 = 0;
    const onStart = (e: TouchEvent) => { y0 = e.touches[0].clientY; };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && y0 - e.touches[0].clientY > 40) enterLanding();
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
    if (closed.includes(id) && isWide() && !tidy) {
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
      ...(tidy ? undefined : pos[a.id]),
    } as CSSProperties;
    return (
      <section
        key={a.id}
        id={`win-${a.id}`}
        className={`win win-${a.id}`}
        style={style}
        hidden={!tidy && closed.includes(a.id)}
        aria-label={a.title}
        tabIndex={-1}
        onPointerDownCapture={() => raise(a.id)}
        onFocusCapture={() => raise(a.id)}
      >
        <header className="bar" onPointerDown={(e) => drag(a.id, e)}>
          <span>{a.title}</span>
          <button type="button" aria-label={`Close ${a.title}`} onClick={() => { setTidy(false); setClosed((c) => [...c, a.id]); }}>
            <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
        </header>
        <div className="body">{body}</div>
      </section>
    );
  }

  const isMess = phase === "burst" || phase === "mess";
  const loose = phase === "mess" && !tidy;

  return (
    <main className="desk" data-phase={phase} data-tidy={tidy}>
      {(phase === "landing" || phase === "burst") && <Landing onSolved={unleash} onBack={calm} />}
      <Wallpaper />
      <div className="area" ref={desk}>
        {frame(
          intro,
          0,
          <div className="intro">
            <h1 className="name" aria-label={profile.name}><span>Manav</span> <em>Hirani</em></h1>
            <p>Computer scientist, <br />currently at Sandisk. <br />I love to build things.</p>
            <label className="keep">
              <input type="checkbox" checked={!isMess && phase !== "landing"} onChange={(e) => (e.target.checked ? calm() : enterLanding())} onPointerEnter={warmUp} onFocus={warmUp} />
              Keep this website minimal
            </label>
          </div>
        )}
        {apps.map((a, i) => frame(a, i + 1, a.body))}
        {loose && agents && <AgentCursors />}
        {loose && agents && <Popups />}
      </div>
      <nav className="taskbar" aria-label="Windows">
        <div className="tasks">
          {apps.map((a) => (
            <button key={a.id} type="button" data-closed={closed.includes(a.id)} onClick={() => openApp(a.id)}>
              {a.title}
            </button>
          ))}
          <Link href="/blog">Blog</Link>
        </div>
        <div className="tray">
          <button type="button" className="only-wide" aria-pressed={tidy} onClick={() => { setTidy(!tidy); window.scrollTo(0, 0); }}>
            {tidy ? "Show less" : "Show all"}
          </button>
          <button type="button" className="only-wide only-motion" aria-pressed={!agents} onClick={() => setAgents(!agents)}>
            {agents ? "Fire the agents" : "Hire the agents"}
          </button>
          <button type="button" className="calm" onClick={calm}>Minimal</button>
        </div>
      </nav>
    </main>
  );
}

/** Three "agents" that move around and help nobody. */
function AgentCursors() {
  const names = Object.keys(agentLines);
  const [at, setAt] = useState(() => names.map((_, i) => ({ x: 20 + i * 28, y: 40, line: 0 })));
  useEffect(() => {
    let n = 0;
    const id = setInterval(() => {
      const who = n++ % 3;
      setAt((all) =>
        all.map((c, i) =>
          i === who ? { x: 4 + Math.random() * 80, y: 5 + Math.random() * 80, line: (c.line + 1) % 3 } : c
        )
      );
    }, 1500);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="agents" aria-hidden="true">
      {names.map((n, i) => (
        <div key={n} className={`agent agent-${n}`} style={{ transform: `translate(${at[i].x}cqw, ${at[i].y}cqh)` }}>
          <svg viewBox="0 0 16 18" width="20"><path d="M1 1L15 9 8.5 10.5 5.5 17Z" fill="currentColor" stroke="#fff" strokeWidth="1.4" /></svg>
          <span><b>{n}</b> {agentLines[n][at[i].line]}</span>
        </div>
      ))}
    </div>
  );
}

/** Each "Stop" starts one more agent. The visitor wins after five. */
function Popups() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setCount(1), 3500);
    return () => clearTimeout(id);
  }, []);
  if (count < 1) return null;
  const last = count >= 5;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="popup" role={i === count - 1 ? "alertdialog" : undefined} aria-hidden={i !== count - 1} aria-label="Agent warning" style={{ "--n": i } as CSSProperties}>
          <header className="bar"><span>Agent warning</span></header>
          <div>
            <p>{i === 4 ? "The agents formed a union. They want a coffee break." : i === 0 ? "An agent started another agent." : `You stopped it. It started agent ${i + 1}.`}</p>
            {i === count - 1 && (
              <p>
                {last ? (
                  <button type="button" onClick={() => setCount(-1)}>Approve the break</button>
                ) : (
                  <>
                    <button type="button" onClick={() => setCount(count + 1)}>Stop it</button>
                    <button type="button" onClick={() => setCount(-1)}>Let it cook</button>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
