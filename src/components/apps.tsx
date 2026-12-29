"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MemeArt, memes } from "@/components/memes";
import { links, stack, timeline, type TimelineItem } from "@/lib/timeline";
import { xPosts, xUrl, type XPost } from "@/lib/x-posts";

const item = (id: string) => timeline.find((t) => t.id === id) as TimelineItem;

function Ext({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  );
}

/* ---------- Terminal: current job ---------- */

export function Terminal() {
  const job = item("sandisk");
  return (
    <div className="term">
      <p><b>~ $</b> manav --current-job</p>
      <h2>{job.title}</h2>
      <p>{job.org}<br />{job.dates}</p>
      <p>{job.summary}</p>
      <p><b>~ $</b> tail duties.log</p>
      <ul>
        {job.bullets?.map((b, i) => (
          <li key={b}><i>[agent-{i + 1}]</i> {b}</li>
        ))}
      </ul>
      <p><b>~ $</b> <span className="caret" aria-hidden="true" /></p>
    </div>
  );
}

/* ---------- X feed ---------- */

type Twttr = {
  ready: (cb: (t: Twttr) => void) => void;
  widgets: {
    createTweet: (id: string, el: HTMLElement, o: Record<string, unknown>) => Promise<HTMLElement | undefined>;
  };
};
declare global {
  interface Window {
    twttr?: Twttr;
  }
}

let widgets: Promise<Twttr> | undefined;
/** Loads X's script only after a visitor asks for a live post. */
function loadWidgets() {
  widgets ??= new Promise<Twttr>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://platform.twitter.com/widgets.js";
    s.async = true;
    s.onload = () => (window.twttr ? window.twttr.ready(resolve) : reject(new Error("no twttr")));
    s.onerror = () => {
      s.remove();
      reject(new Error("blocked"));
    };
    document.head.append(s);
  }).catch((e) => {
    widgets = undefined;
    throw e;
  });
  return widgets;
}

function Post({ post }: { post: XPost }) {
  const slot = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"card" | "loading" | "live" | "failed">("card");

  async function goLive() {
    const el = slot.current;
    if (!el) return;
    setState("loading");
    el.replaceChildren();
    try {
      const embed = async () => (await loadWidgets()).widgets.createTweet(post.id, el, { dnt: true, theme: "dark", conversation: "none" });
      const timeout = new Promise<undefined>((r) => setTimeout(r, 10000));
      const made = await Promise.race([embed(), timeout]);
      setState(made ? "live" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <article className="post">
      {state !== "live" && (
        <>
          <span className="avatar" style={{ background: `hsl(${post.hue} 70% 38%)` }} aria-hidden="true">
            {post.name[0].toUpperCase()}
          </span>
          <div>
            <p className="who"><strong>{post.name}</strong> @{post.handle}</p>
            <blockquote cite={xUrl(post)}>{post.text}</blockquote>
            <p className="post-foot">
              <span>{post.date}</span>
              <Ext href={xUrl(post)}>Open on X</Ext>
              <button type="button" onClick={goLive} disabled={state === "loading"}>
                {state === "loading" ? "Loading…" : "Show live"}
              </button>
            </p>
            {state === "failed" && <p role="status">X did not send this post. Use “Open on X”.</p>}
          </div>
        </>
      )}
      <div ref={slot} className="live" hidden={state !== "live" && state !== "loading"} />
    </article>
  );
}

export function Feed() {
  return (
    <div className="feed">
      <h2>For you <small>(chosen by hand)</small></h2>
      {xPosts.map((p) => <Post key={p.id} post={p} />)}
      <p className="feed-end">
        You reached the end of a feed. <Ext href={links.x}>Follow @manavhirani</Ext>
      </p>
    </div>
  );
}

/* ---------- Memes ---------- */

export function Memes() {
  const [at, setAt] = useState(0);
  const meme = memes[at];
  const go = (d: number) => setAt((at + d + memes.length) % memes.length);
  return (
    <div className="memes">
      <figure>
        <MemeArt meme={meme} />
        <figcaption>
          <button type="button" onClick={() => go(-1)}>Back</button>
          <Ext href={`https://knowyourmeme.com/memes/${meme.id}`}>{meme.format}</Ext>
          <button type="button" onClick={() => go(1)}>Next</button>
        </figcaption>
      </figure>
      <ul>
        {memes.map((m, i) => (
          <li key={m.id}>
            <button type="button" aria-label={`Show meme: ${m.format}`} aria-pressed={i === at} onClick={() => setAt(i)}>
              <MemeArt meme={m} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Save files: education and career path ---------- */

export function Saves() {
  const slots = ["sandisk", "syracuse", "nmims"].map(item);
  const [sel, setSel] = useState(0);
  const s = slots[sel];
  return (
    <div className="saves">
      <h2>Load game</h2>
      <ol>
        {slots.map((x, i) => (
          <li key={x.id}>
            <button type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>
              <span>Slot {slots.length - i}</span>
              <strong>{x.title}</strong>
              <em>{x.dates}</em>
            </button>
          </li>
        ))}
      </ol>
      <p aria-live="polite">
        {s.org}. {sel === 0 ? "Autosave is on." : "This level is complete."}{" "}
        {s.links && <Ext href={s.links[0].href}>{s.links[0].label}</Ext>}
      </p>
    </div>
  );
}

/* ---------- X-Map ---------- */

const places = [
  { name: "X", x: 74, y: 104, note: "The news breaks here. So do opinions about the news." },
  { name: "Grok", x: 176, y: 58, note: "Grok turns the posts into structured stories." },
  { name: "The map", x: 262, y: 118, note: "MapLibre puts each story in its real location, with the live posts attached." },
];

export function XMap() {
  const p = item("x-map");
  const [at, setAt] = useState(0);
  return (
    <div className="xmap">
      <div className="map">
        <svg viewBox="0 0 340 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="340" height="170" fill="#eceae4" />
          <path d="M0 128C60 110 90 150 150 140S260 150 340 132V170H0Z" fill="#9bd3ea" />
          <path d="M205 0H300V44L236 60 205 40Z" fill="#b9dfae" />
          <g stroke="#fff" fill="none">
            <path d="M-5 60L345 30M-5 96L345 84M40 0V150M120 0L132 150M212 0L196 150M300 0V150" strokeWidth="7" />
            <path d="M0 24L340 4M80 0V140M160 0V140M250 40V140M0 78H340" strokeWidth="3" />
          </g>
          <path d="M74 104L128 100 124 60 176 58 210 55 206 90 262 118" fill="none" stroke="#3b78e7" strokeWidth="5" strokeLinejoin="round" strokeDasharray="1 9" strokeLinecap="round" />
        </svg>
        {places.map((pl, i) => (
          <button
            key={pl.name}
            type="button"
            className="pin"
            aria-pressed={i === at}
            style={{ left: `${(pl.x / 340) * 100}%`, top: `${(pl.y / 170) * 100}%` }}
            onClick={() => setAt(i)}
          >
            <span>{pl.name}</span>
          </button>
        ))}
      </div>
      <p className="map-note" aria-live="polite">{places[at].note}</p>
      <h2>{p.title}</h2>
      <p className="map-award">Honorable Mention, xAI Hackathon</p>
      <p>{p.bullets?.[0]}</p>
      <p><Ext href={p.links![0].href} className="pill">Get directions to GitHub</Ext></p>
    </div>
  );
}

/* ---------- Login form: SQL injection paper ---------- */

export function Login() {
  const p = item("publication");
  const [value, setValue] = useState("' OR 1=1 --");
  const [out, setOut] = useState<"" | "attack" | "ok">("");
  function submit(e: FormEvent) {
    e.preventDefault();
    setOut(/('|--|;|\/\*|\bunion\b|\bdrop\b|\bor\b\s+\S+\s*=)/i.test(value) ? "attack" : "ok");
  }
  return (
    <form className="login" onSubmit={submit}>
      <label htmlFor="login-user">User name</label>
      <input id="login-user" value={value} autoComplete="off" spellCheck={false} onChange={(e) => { setValue(e.target.value); setOut(""); }} />
      <button type="submit">Log in</button>
      <p role="status">
        {out === "attack" && <strong>SQL injection detected. Nice try.</strong>}
        {out === "ok" && "No attack found. You are a polite visitor."}
        {!out && "We typed a user name for you. Log in to see what happens."}
      </p>
      <p>
        This form uses one regex. The real paper uses a convolutional neural network: Falor, Hirani, et al., {p.org}, 2021.{" "}
        <Ext href={p.links![0].href}>Read the paper</Ext>
      </p>
    </form>
  );
}

/* ---------- Car dashboard: CAN Combat ---------- */

const attacks = {
  none: { angle: -60, msg: "All frames look normal.", light: "OK" },
  DoS: { angle: 118, msg: "Attack: DoS. One ID floods the bus.", light: "DoS" },
  Fuzzy: { angle: 40, msg: "Attack: fuzzy. The frames are random noise.", light: "FUZZY" },
  Impersonation: { angle: -118, msg: "Attack: impersonation. A fake ECU sends the frames.", light: "FAKE ECU" },
} as const;

export function CanCombat() {
  const p = item("can-combat");
  const [mode, setMode] = useState<keyof typeof attacks>("none");
  const a = attacks[mode];
  return (
    <div className="can" data-attack={mode !== "none"}>
      <div className="dash">
        <svg viewBox="0 0 160 140" aria-hidden="true">
          <circle cx="80" cy="72" r="62" fill="#0c0e12" stroke="#3a404b" strokeWidth="4" />
          {Array.from({ length: 13 }).map((_, i) => (
            <path key={i} d="M80 16V26" stroke={i > 9 ? "#ff5340" : "#e8eaee"} strokeWidth="3" transform={`rotate(${-120 + i * 20} 80 72)`} />
          ))}
          <g className={mode === "Fuzzy" ? "needle fuzzy" : "needle"} style={{ transform: `rotate(${a.angle}deg)` }}>
            <path d="M77 78L80 24 83 78Z" fill="#ff9d1f" />
          </g>
          <circle cx="80" cy="72" r="8" fill="#ff9d1f" />
          <text x="80" y="108" textAnchor="middle" fontSize="11" fill="#e8eaee">{a.light}</text>
        </svg>
        <div>
          <h2>{p.title}</h2>
          <p role="status">{a.msg}</p>
          <div className="attack-buttons">
            {(Object.keys(attacks) as (keyof typeof attacks)[]).map((k) => (
              <button key={k} type="button" aria-pressed={k === mode} onClick={() => setMode(k)}>
                {k === "none" ? "Drive normally" : k}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p>{p.bullets?.[0]} <Ext href={p.links![0].href}>See the code</Ext></p>
    </div>
  );
}

/* ---------- Ingredients label: stack ---------- */

export function Label() {
  return (
    <div className="label">
      <h2>Ingredients</h2>
      <p>1 engineer per container</p>
      <p><strong>Contains:</strong> {stack.join(", ")}.</p>
      <p><strong>May contain traces of YAML.</strong></p>
      <p>Store away from Friday deployments.</p>
    </div>
  );
}

/* ---------- Messages: contact ---------- */

const replies = [
  { q: "Do you want a job?", a: "I like to talk about agent systems, ML platforms and hard infrastructure problems. Send me an email." },
  { q: "Is this website OK?", a: "It was minimal. Then somebody cleared the checkbox." },
  { q: "Send your best meme", a: "They are all in the Memes window. I cannot choose. They are my children." },
];

export function Chat() {
  const [log, setLog] = useState<{ me: boolean; text: string }[]>([]);
  const [asked, setAsked] = useState<number[]>([]);
  const end = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight;
  }, [log]);

  function ask(i: number) {
    setAsked((a) => [...a, i]);
    setLog((l) => [...l, { me: true, text: replies[i].q }]);
    timers.current.push(window.setTimeout(() => setLog((l) => [...l, { me: false, text: replies[i].a }]), 700));
  }
  const left = replies.map((_, i) => i).filter((i) => !asked.includes(i));

  return (
    <div className="chat">
      <div className="bubbles" ref={end} aria-live="polite">
        <p className="them">Hello. This is an automatic reply. The human is on email.</p>
        {log.map((m, i) => <p key={i} className={m.me ? "me" : "them"}>{m.text}</p>)}
      </div>
      {left.length > 0 && (
        <div className="quick">
          {left.map((i) => <button key={i} type="button" onClick={() => ask(i)}>{replies[i].q}</button>)}
        </div>
      )}
      <p className="chat-links">
        <a href={links.email} className="send">Email Manav</a>
        <Ext href={links.linkedin}>LinkedIn</Ext>
        <Ext href={links.github}>GitHub</Ext>
        <Ext href={links.scholar}>Scholar</Ext>
      </p>
    </div>
  );
}
