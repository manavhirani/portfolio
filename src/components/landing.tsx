"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Scene, Tuning } from "@/components/landing-scene";
import { links } from "@/lib/profile";

const ROUNDS = 3;
const TOLERANCE = 0.035;
const HOLD_MS = 450;
const SKIP_AFTER_MS = 20000;

const controls: { name: string; icon: ReactNode }[] = [
  { name: "Number of waves", icon: <path d="M2 12q2.5-9 5 0t5 0 5 0 5 0" /> },
  { name: "Tower height", icon: <path d="M5 21V14M12 21V4M19 21V9" /> },
  { name: "Wave source", icon: <><circle cx="12" cy="12" r="9" /><path d="M12 12L18 7" /></> },
];

/** Each round adds one control. Targets stay away from the current position. */
function nextTarget(from: Tuning, round: number): Tuning {
  return from.map((v, i) => {
    if (i > round) return v;
    let t = v;
    while (Math.abs(t - v) < 0.25) t = 0.08 + Math.random() * 0.84;
    return t;
  }) as Tuning;
}

const error = (a: Tuning, b: Tuning) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

/** Two tones, one for the towers and one for the lights. They agree when the city is in tune. */
function createSound() {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0.09;
  out.connect(ctx.destination);
  const voice = (type: OscillatorType) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();
    osc.type = type;
    osc.connect(gain).connect(pan).connect(out);
    osc.start();
    return (t: Tuning) => {
      osc.frequency.setTargetAtTime(110 * 2 ** (t[0] * 2), ctx.currentTime, 0.04);
      gain.gain.setTargetAtTime(0.15 + t[1] * 0.85, ctx.currentTime, 0.04);
      pan.pan.setTargetAtTime(t[2] * 2 - 1, ctx.currentTime, 0.04);
    };
  };
  const user = voice("triangle");
  const target = voice("sine");
  return {
    set: (u: Tuning, t: Tuning) => { user(u); target(t); },
    close: () => { void ctx.close(); },
  };
}

export function Landing({ onSolved, onBack }: { onSolved: () => void; onBack: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const sound = useRef<ReturnType<typeof createSound> | null>(null);
  const [user, setUser] = useState<Tuning>([0.3, 0.45, 0.5]);
  const [target, setTarget] = useState<Tuning>([0.75, 0.45, 0.5]);
  const [round, setRound] = useState(0);
  const [ready, setReady] = useState<"loading" | "ok" | "failed">("loading");
  const [hint, setHint] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const done = round >= ROUNDS;
  const off = error(user, target);
  const inTune = off <= TOLERANCE;
  const total = user.reduce((sum, v, i) => sum + Math.abs(v - target[i]), 0);
  const sync = inTune ? 100 : Math.min(99, Math.round(100 * Math.exp(-total * 1.7)));

  useEffect(() => {
    let gone = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/components/landing-scene")
      .then(({ createScene }) => {
        if (gone || !canvas.current) return;
        scene.current = createScene(canvas.current, still);
        setReady("ok");
      })
      .catch(() => { if (!gone) setReady("failed"); });
    const skip = window.setTimeout(() => setCanSkip(true), SKIP_AFTER_MS);
    return () => {
      gone = true;
      clearTimeout(skip);
      scene.current?.dispose();
      scene.current = null;
      sound.current?.close();
      sound.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.setUser(user);
    scene.current?.setTarget(target);
    sound.current?.set(user, target);
  }, [user, target, ready, soundOn]);

  // Hold the correct tuning for a moment to close the round.
  useEffect(() => {
    if (!inTune || done || ready !== "ok") return;
    const id = window.setTimeout(() => {
      const next = round + 1;
      scene.current?.pulse();
      setRound(next);
      setHint(false);
      if (next < ROUNDS) setTarget(nextTarget(user, next));
    }, HOLD_MS);
    return () => clearTimeout(id);
  }, [inTune, done, ready, round, user]);

  const solved = useRef(onSolved);
  useEffect(() => { solved.current = onSolved; }, [onSolved]);
  useEffect(() => {
    if (!done) return;
    const a = window.setTimeout(() => scene.current?.launch(), 500);
    const b = window.setTimeout(() => solved.current(), 1900);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [done]);

  function toggleSound() {
    if (sound.current) {
      sound.current.close();
      sound.current = null;
    } else {
      sound.current = createSound();
    }
    setSoundOn(!soundOn);
  }

  return (
    <section className="landing" aria-label="Locked desktop" data-done={done}>
      <canvas ref={canvas} data-ready={ready === "ok"} aria-hidden="true" />
      <h1 className="name"><span>Manav</span> <em>Hirani</em></h1>
      <p className="note">{done ? "In tune. Stand back." : <>The desktop is locked. <br />Tune the city.</>}</p>

      <div className="tuner">
        {ready === "failed" ? (
          <p>This browser cannot draw the city. You can go in without the puzzle.</p>
        ) : (
          <>
            <div className="sync">
              <span className="locks" role="img" aria-label={`${round} of ${ROUNDS} locks open`}>
                {Array.from({ length: ROUNDS }).map((_, i) => <i key={i} data-open={i < round} />)}
              </span>
              <span>{done ? "open" : `${sync}%`}</span>
            </div>
            <div className="dials">
              {controls.map((c, i) => i <= round && (
                <label key={c.name}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">{c.icon}</svg>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={user[i]}
                    disabled={done || ready !== "ok"}
                    aria-label={c.name}
                    aria-valuetext={`${Math.round(user[i] * 100)}. The city is ${sync}% in tune`}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setUser((u) => u.map((x, k) => (k === i ? v : x)) as Tuning);
                    }}
                  />
                </label>
              ))}
            </div>
          </>
        )}
        {hint && !done && (
          <p role="status">Each red frame shows the correct height for its tower. Move the controls until every tower touches its frame.</p>
        )}
        <div className="landing-links">
          {ready !== "failed" && !done && <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)}>Hint</button>}
          {ready === "ok" && <button type="button" aria-pressed={soundOn} onClick={toggleSound}>{soundOn ? "Sound off" : "Sound on"}</button>}
          {(canSkip || ready === "failed") && !done && <button type="button" className="skip" onClick={onSolved}>Skip the puzzle</button>}
        </div>
      </div>
      <nav className="landing-nav" aria-label="Links">
          <a href={links.email}>Email</a>
          <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <button type="button" onClick={onBack}>Back to minimal</button>
      </nav>
    </section>
  );
}
