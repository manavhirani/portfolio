"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { memes, type Meme } from "@/lib/memes";
import { links, profile, schools, work } from "@/lib/profile";
import { xPosts, xUrl, type XPost } from "@/lib/x-posts";

function Ext({ href, children, className, label }: { href: string; children: ReactNode; className?: string; label?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className} aria-label={label}>
      {children}
    </a>
  );
}

/* ---------- Terminal: about ---------- */

export function Terminal() {
  return (
    <div className="term">
      <p><b>~ $</b> whoami</p>
      <h2>{profile.name}</h2>
      <p>{profile.line}</p>
      <p><b>~ $</b> cat love.txt</p>
      <p>I love to build things. I like the moment when an idea stops being a sketch and starts to work.</p>
      <p>I love intelligent systems most: software that can plan, learn, use tools, and sometimes surprise the person who made it.</p>
      <p>Big or small, serious or silly, I want to build it. This website is one of the silly ones.</p>
      <p><b>~ $</b> build --something-new <span className="caret" aria-hidden="true" /></p>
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

const count = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const intent = (action: string, key: string, p: XPost) => `https://x.com/intent/${action}?${key}=${p.id}`;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);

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
            <p className="who"><strong>{post.name}</strong> @{post.handle} · {post.date}</p>
            <blockquote cite={xUrl(post)}>
              <Ext href={xUrl(post)} className="cover">{post.text}</Ext>
            </blockquote>
            <p className="post-foot">
              <Ext href={intent("tweet", "in_reply_to", post)} label={`Reply to ${post.name} on X`}>
                <Icon d="M3 11a8 7 0 1 1 5 6.6L4 20l.8-3.8A7 7 0 0 1 3 11Z" />
              </Ext>
              <Ext href={intent("retweet", "tweet_id", post)} label={`Repost ${post.name} on X`}>
                <Icon d="M5 9V17H15M2 11L5 8 8 11M19 15V7H9M16 13L19 16 22 13" />
              </Ext>
              <Ext href={intent("like", "tweet_id", post)} label={`Like this post on X. ${count.format(post.likes)} likes`}>
                <Icon d="M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20Z" />
                {count.format(post.likes)}
              </Ext>
              <button type="button" onClick={goLive} disabled={state === "loading"}>
                {state === "loading" ? "Loading…" : "Show live"}
              </button>
            </p>
            {state === "failed" && <p role="status">X did not send this post. Select the text to open it on X.</p>}
          </div>
        </>
      )}
      <div ref={slot} className="live" hidden={state !== "live" && state !== "loading"} />
    </article>
  );
}

export function Feed() {
  const [tab, setTab] = useState<"top" | "ai">("top");
  const ai = ["karpathy", "sama", "tobi", "ilyasut", "AuthorJMac", "iamdevloper"];
  const list = tab === "top" ? xPosts : xPosts.filter((p) => ai.includes(p.handle));
  return (
    <div className="feed">
      <div className="feed-tabs">
        <button type="button" aria-pressed={tab === "top"} onClick={() => setTab("top")}><span>Top posts</span></button>
        <button type="button" aria-pressed={tab === "ai"} onClick={() => setTab("ai")}><span>AI and code</span></button>
      </div>
      <Ext href={links.x} className="compose">
        <span className="avatar" style={{ background: "#1a62d6" }} aria-hidden="true">M</span>
        <span>What is happening?!</span>
        <b>Follow me</b>
      </Ext>
      {list.map((p) => <Post key={p.id} post={p} />)}
      <p className="feed-end">You reached the end of a feed. That never happens on the real one.</p>
    </div>
  );
}

/* ---------- Memes ---------- */

function MemePicture({ meme }: { meme: Meme }) {
  return (
    <div className="meme" style={{ aspectRatio: `${meme.w} / ${meme.h}`, "--ratio": meme.w / meme.h } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small WebP files, already the correct size */}
      <img src={`/memes/${meme.id}.webp`} alt={`${meme.name} meme`} width={meme.w} height={meme.h} loading="lazy" />
      {meme.captions.map((c, i) => (
        <p
          key={i}
          className={c.look}
          style={{ left: `${c.box[0]}%`, top: `${c.box[1]}%`, width: `${c.box[2]}%`, height: `${c.box[3]}%`, "--size": c.size ?? 6 } as CSSProperties}
        >
          <span>{c.text}</span>
        </p>
      ))}
    </div>
  );
}

export function Memes() {
  const [at, setAt] = useState(0);
  const meme = memes[at];
  const go = (d: number) => setAt((at + d + memes.length) % memes.length);
  return (
    <div className="memes">
      <figure>
        <div className="stage"><MemePicture meme={meme} /></div>
        <figcaption>
          <button type="button" onClick={() => go(-1)}>Back</button>
          <Ext href={`https://knowyourmeme.com/memes/${meme.page}`}>{meme.name}</Ext>
          <button type="button" onClick={() => go(1)}>Next</button>
        </figcaption>
      </figure>
      <ul>
        {memes.map((m, i) => (
          <li key={m.id}>
            <button type="button" aria-label={`Show meme: ${m.name}`} aria-pressed={i === at} onClick={() => setAt(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- same file as the large picture */}
              <img src={`/memes/${m.id}.webp`} alt="" width={64} height={48} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Save files: education ---------- */

export function Saves() {
  const slots = [
    { title: "Sandisk", sub: "Now playing", dates: "Current", note: "Autosave is on.", href: "https://www.sandisk.com", label: "Sandisk" },
    ...schools.map((s) => ({ title: s.degree, sub: s.name, dates: s.dates, note: "This level is complete.", href: s.href, label: s.name })),
  ];
  const [sel, setSel] = useState(0);
  const s = slots[sel];
  return (
    <div className="saves">
      <h2>Load game</h2>
      <ol>
        {slots.map((x, i) => (
          <li key={x.title}>
            <button type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>
              <span>{x.sub}</span>
              <strong>{x.title}</strong>
              <em>{x.dates}</em>
            </button>
          </li>
        ))}
      </ol>
      <p aria-live="polite">{s.note} <Ext href={s.href}>{s.label}</Ext></p>
    </div>
  );
}

/* ---------- X-Map ---------- */

const places = [
  { name: "X", x: 74, y: 104, note: "The news breaks here. So do opinions about the news." },
  { name: "Grok", x: 176, y: 58, note: "Grok reads the posts and finds the stories." },
  { name: "The map", x: 262, y: 118, note: "Each story goes to its real place on the map." },
];

export function XMap() {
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
      <h2>X-Map</h2>
      <p className="map-award">Honorable Mention, xAI Hackathon</p>
      <p>I built a live map of the news on X.</p>
      <p><Ext href={work.xmap} className="pill">Get directions to GitHub</Ext></p>
    </div>
  );
}

/* ---------- Login form: SQL injection paper ---------- */

export function Login() {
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
        This form is a joke. The research is real: I helped to teach a neural network to find this attack (Springer, 2021).{" "}
        <Ext href={work.paper}>Read the paper</Ext>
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
          <h2>CAN Combat</h2>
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
      <p>Cars have a network inside. I built a system that learns to find attacks on it. <Ext href={work.canCombat}>See the code</Ext></p>
    </div>
  );
}

/* ---------- Messages: contact ---------- */

const replies = [
  { q: "What do you like?", a: "Building things. Intelligent systems. Ideas that sound a bit too ambitious. Send me an email about yours." },
  { q: "Is this website OK?", a: "It was minimal. Then somebody solved the puzzle." },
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
