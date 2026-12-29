"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { CanCombat, Chat, Feed, Label, Login, Memes, Saves, Terminal, XMap } from "@/components/apps";
import { Wallpaper } from "@/components/wallpaper";

type Phase = "calm" | "burst" | "mess" | "leaving";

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

/** Array order is the arrival order, and the page order on small screens. */
const apps: App[] = [
  { id: "terminal", title: "work — zsh", x: 1.5, y: 2, w: 450, h: 474, body: <Terminal /> },
  { id: "map", title: "X-Map", x: 57, y: 2, w: 360, h: 510, body: <XMap /> },
  { id: "memes", title: "Memes", x: 24, y: 52, w: 460, h: 440, body: <Memes /> },
  { id: "feed", title: "X", x: 99, y: 4, w: 330, h: 620, body: <Feed /> },
  { id: "can", title: "CAN Combat", x: 32, y: 100, w: 430, h: 300, body: <CanCombat /> },
  { id: "login", title: "login.exe", x: 60, y: 100, w: 320, h: 314, body: <Login /> },
  { id: "saves", title: "Education.sav", x: 2, y: 100, w: 420, h: 366, body: <Saves /> },
  { id: "label", title: "stack.txt", x: 44, y: 30, w: 250, h: 365, body: <Label /> },
  { id: "chat", title: "Messages", x: 68, y: 62, w: 300, h: 390, body: <Chat /> },
];

/** Stack order at the start, from back to front. */
const firstOrder = ["label", "saves", "can", "terminal", "login", "map", "chat", "feed", "memes", MINIMAL];

const agentLines: Record<string, string[]> = {
  planner: ["I made a plan", "new plan", "the plan has a plan"],
  retriever: ["found a meme", "found 400 memes", "is this a source?"],
  critic: ["needs more memes", "I disagree", "LGTM (I did not look)"],
};

export function Desktop() {
  const [phase, setPhase] = useState<Phase>("calm");
  const [order, setOrder] = useState<string[]>(firstOrder);
  const [closed, setClosed] = useState<string[]>([]);
  const [pos, setPos] = useState<Record<string, { left: number; top: number }>>({});
  const [tidy, setTidy] = useState(false);
  const [agents, setAgents] = useState(true);
  const desk = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);

  const unleash = useCallback(() => {
    clearTimeout(timer.current);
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
      setAgents(true);
      setOrder(firstOrder);
      window.scrollTo(0, 0);
    }, 450);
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
      if (e.deltaY > 8 && !e.ctrlKey) unleash();
    };
    let y0 = 0;
    const onStart = (e: TouchEvent) => { y0 = e.touches[0].clientY; };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length === 1 && y0 - e.touches[0].clientY > 40) unleash();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
    };
  }, [phase, unleash]);

  const raise = (id: string) =>
    setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id]));

  function openApp(id: string) {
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
      "--x": `${a.x}%`,
      "--y": `${a.y}%`,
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
        hidden={closed.includes(a.id)}
        aria-label={a.title}
        tabIndex={-1}
        onPointerDownCapture={() => raise(a.id)}
        onFocusCapture={() => raise(a.id)}
      >
        <header className="bar" onPointerDown={(e) => drag(a.id, e)}>
          <span>{a.title}</span>
          <button type="button" aria-label={`Close ${a.title}`} onClick={() => setClosed((c) => [...c, a.id])}>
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
      <Wallpaper />
      <div className="area" ref={desk}>
        {frame(
          { id: MINIMAL, title: "minimal.txt", x: 33, y: 3, w: 330, h: 236 },
          0,
          <div className="intro">
            <h1>Manav Hirani</h1>
            <p>Software Architect at Sandisk. I build multi-agent systems.</p>
            <label className="keep">
              <input type="checkbox" checked={!isMess} onChange={(e) => (e.target.checked ? calm() : unleash())} />
              Keep this website minimal
            </label>
          </div>
        )}
        {apps.map((a, i) => frame(a, i + 1, a.body))}
        {loose && agents && <AgentCursors />}
        {loose && <Popups />}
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
            {tidy ? "Untidy" : "Tidy up"}
          </button>
          <button type="button" className="only-wide only-motion" aria-pressed={!agents} onClick={() => setAgents(!agents)}>
            {agents ? "Fire the agents" : "Hire the agents"}
          </button>
          <button type="button" className="calm" onClick={calm}>Make it stop</button>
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
