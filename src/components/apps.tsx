"use client";

import { useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { memes, type Meme } from "@/lib/memes";
import { note } from "@/lib/note";
import { work } from "@/lib/profile";
import { xPosts, xUrl, type XPost } from "@/lib/x-posts";

function Ext({ href, children, className, label }: { href: string; children: ReactNode; className?: string; label?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className} aria-label={label}>
      {children}
    </a>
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
    note("post_loaded", { post: `${post.handle}/${post.id}` });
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
              <Ext href={intent("like", "tweet_id", post)} label={`like it on x. ${count.format(post.likes)} likes`}>
                <Icon d="M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20Z" />
                {count.format(post.likes)}
              </Ext>
              <button type="button" onClick={goLive} disabled={state === "loading"}>
                {state === "loading" ? "one sec" : "see it on x"}
              </button>
            </p>
            {state === "failed" && <p role="status">x didn&apos;t answer. click the text to open the post there.</p>}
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
      {xPosts.map((p) => <Post key={p.id} post={p} />)}
      <p className="feed-end">that&apos;s all of them.</p>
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
  const show = (i: number) => {
    note("meme_viewed", { meme: memes[i].id });
    setAt(i);
  };
  const go = (d: number) => show((at + d + memes.length) % memes.length);
  return (
    <div className="memes">
      <figure>
        <div className="stage"><MemePicture meme={meme} /></div>
        <figcaption>
          <button type="button" onClick={() => go(-1)}>back</button>
          <Ext href={`https://knowyourmeme.com/memes/${meme.page}`}>{meme.name}</Ext>
          <button type="button" onClick={() => go(1)}>next</button>
        </figcaption>
      </figure>
      <ul>
        {memes.map((m, i) => (
          <li key={m.id}>
            <button type="button" aria-label={`meme: ${m.name}`} aria-pressed={i === at} onClick={() => show(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- same file as the large picture */}
              <img src={`/memes/${m.id}.webp`} alt="" width={64} height={48} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- X-Map ---------- */

const places = [
  { name: "x", x: 74, y: 104, note: "something happens. people post about it before anyone writes it up." },
  { name: "reader", x: 176, y: 58, note: "a model reads the posts and works out which ones are the same story." },
  { name: "map", x: 262, y: 118, note: "the story lands where it happened." },
];

function XMap() {
  const [at, setAt] = useState(0);
  return (
    <div className="xmap">
      <div className="map">
        <svg viewBox="0 20 340 118" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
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
            style={{ left: `${(pl.x / 340) * 100}%`, top: `${((pl.y - 20) / 118) * 100}%` }}
            onClick={() => setAt(i)}
          >
            <span>{pl.name}</span>
          </button>
        ))}
      </div>
      <p className="map-note" aria-live="polite">{places[at].note}</p>
      <p>the news, on a map, while it&apos;s still happening. got an honorable mention at a hackathon. <Ext href={work.xmap}>code</Ext></p>
    </div>
  );
}

/* ---------- Login form: SQL injection paper ---------- */

function Login() {
  const [value, setValue] = useState("' OR 1=1 --");
  const [out, setOut] = useState<"" | "attack" | "ok">("");
  function submit(e: FormEvent) {
    e.preventDefault();
    setOut(/('|--|;|\/\*|\bunion\b|\bdrop\b|\bor\b\s+\S+\s*=)/i.test(value) ? "attack" : "ok");
  }
  return (
    <form className="login" onSubmit={submit}>
      <label htmlFor="login-user">user name</label>
      <input id="login-user" value={value} autoComplete="off" spellCheck={false} onChange={(e) => { setValue(e.target.value); setOut(""); }} />
      <button type="submit">log in</button>
      <p role="status">
        {out === "attack" && <strong>caught it. that was an sql injection.</strong>}
        {out === "ok" && "nothing wrong with that one. try being worse."}
        {!out && "i filled in the user name. go on."}
      </p>
      <p>
        the form is fake. the paper isn&apos;t: i helped teach a network to catch this. springer, 2021.{" "}
        <Ext href={work.paper}>read it</Ext>
      </p>
    </form>
  );
}

/* ---------- Car dashboard: CAN Combat ---------- */

const attacks = {
  none: { angle: -60, msg: "everyone on the wire is who they say they are.", light: "ok" },
  flood: { angle: 118, msg: "one part won't stop talking. nobody else gets a word in.", light: "flood" },
  noise: { angle: 40, msg: "someone is sending noise to see what twitches.", light: "noise" },
  liar: { angle: -118, msg: "that isn't the engine. it just says it is.", light: "liar" },
} as const;

function CanCombat() {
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
          <g className={mode === "noise" ? "needle fuzzy" : "needle"} style={{ transform: `rotate(${a.angle}deg)` }}>
            <path d="M77 78L80 24 83 78Z" fill="#ff9d1f" />
          </g>
          <circle cx="80" cy="72" r="8" fill="#ff9d1f" />
          <text x="80" y="108" textAnchor="middle" fontSize="11" fill="#e8eaee">{a.light}</text>
        </svg>
        <div>
          <p role="status">{a.msg}</p>
          <div className="attack-buttons">
            {(Object.keys(attacks) as (keyof typeof attacks)[]).map((k) => (
              <button key={k} type="button" aria-pressed={k === mode} onClick={() => setMode(k)}>
                {k === "none" ? "just drive" : k}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p>a car is a network where every part trusts every other part. i built something that learns to notice when one of them is lying. <Ext href={work.canCombat}>code</Ext></p>
    </div>
  );
}

/* ---------- Things I made ---------- */

const made = [
  { id: "map", name: "news map", body: <XMap /> },
  { id: "can", name: "lying car", body: <CanCombat /> },
  { id: "login", name: "bad login", body: <Login /> },
];

export function Made() {
  const [at, setAt] = useState(0);
  return (
    <div className="made">
      <div className="made-tabs">
        {made.map((m, i) => <button key={m.id} type="button" aria-pressed={i === at} onClick={() => { note("project_viewed", { project: m.name }); setAt(i); }}>{m.name}</button>)}
      </div>
      <div className={`made-body made-${made[at].id}`}>{made[at].body}</div>
    </div>
  );
}
