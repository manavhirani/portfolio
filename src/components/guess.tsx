"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { byChance, given, hidden, sum, symbols, then, verdict } from "@/lib/guess";
import { note } from "@/lib/note";

const say = (c: string) => (c === " " ? "space" : c);

/** Each word gets its own row. A space stays at the end of its row. "on a" is one row. */
const rows = [[0, 8], [8, 13], [13, hidden.length]];

export function Guess({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const [counts, setCounts] = useState<number[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [heard, setHeard] = useState("");
  const root = useRef<HTMLElement>(null);
  const began = useRef(0);
  const at = counts.length;
  const done = at === hidden.length;

  const guess = useCallback((c: string) => {
    if (done || missed.includes(c)) return;
    if (!began.current) {
      began.current = Date.now();
      note("game_started");
    }
    if (c === hidden[at]) {
      const all = [...counts, missed.length + 1];
      setCounts(all);
      if (all.length === hidden.length)
        note("game_finished", { guesses: sum(all), first_try: all.filter((n) => n === 1).length, seconds: Math.round((Date.now() - began.current) / 1000) });
      setMissed([]);
      setHeard(`${say(c)}. yes.`);
    } else {
      setMissed([...missed, c]);
      setHeard(`not ${say(c)}.`);
    }
  }, [at, counts, done, missed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const c = e.key.toLowerCase();
      if (c.length !== 1 || !symbols.includes(c)) return;
      // The space key also presses a focused button. Here it is always a guess, except on the two links out.
      if (c === " ") {
        if (done || (e.target as Element).closest?.(".out")) return;
        e.preventDefault();
      }
      guess(c);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [guess, done]);

  useEffect(() => root.current?.focus({ preventScroll: true }), []);

  const total = sum(counts);

  return (
    <section className="guess" ref={root} tabIndex={-1} aria-label="guess the sentence" data-done={done}>
      <p className="how">
        in 1951 claude shannon hid a sentence and had someone guess it, one letter at a time. spaces count. your turn.
      </p>

      <div className="sentence">
        <p className="sr">{given + hidden.slice(0, at)}</p>
        <div className="row" aria-hidden="true"><span className="given">{given}</span></div>
        {rows.map(([from, to]) => (
          <div key={from} className="row" aria-hidden="true">
            {[...hidden.slice(from, to)].map((c, k) => {
              const i = from + k;
              if (i > at) return null;
              if (i === at) return <span key={i} className="cell now" />;
              return (
                <span key={i} className="cell" data-space={c === " "}>
                  {c === " " ? "\u00a0" : c}
                  <small>{counts[i]}{done && <i>{then[i]}</i>}</small>
                </span>
              );
            })}
          </div>
        ))}
      </div>

      {done ? (
        <div className="result" role="status">
          <p className="score">
            <span><b>{total}</b> you</span>
            <span className="old"><b>{sum(then)}</b> them, 1951</span>
            <span><b>{byChance}</b> pure luck</span>
          </p>
          <div>
            <p>{verdict(total)}</p>
            <p>
              you got {counts.filter((n) => n === 1).length} of {hidden.length} first try, without seeing them. shannon worked out how much
              of english is like that, and called what&apos;s left entropy.
              it&apos;s why files zip, and how a machine can finish your sentence.
            </p>
            <p className="out">
              <button type="button" className="go" onClick={onDone}>come in</button>
              <Link href="/blog/Understanding%20Entropy">my notes on entropy</Link>
            </p>
          </div>
        </div>
      ) : (
        <div className="keys">
          <div>
            {[...symbols].map((c) => (
              <button key={c} type="button" className={c === " " ? "space" : undefined} disabled={missed.includes(c)} onClick={() => guess(c)}>
                {say(c)}
              </button>
            ))}
          </div>
          <p className="out">
            <span>{hidden.length - at} to go</span>
            <button type="button" onClick={() => { note("game_skipped", { letters: at }); onDone(); }}>just let me in</button>
            <button type="button" onClick={() => { note("game_left", { letters: at }); onBack(); }}>back</button>
          </p>
        </div>
      )}
      <p className="sr" aria-live="polite">{heard}</p>
    </section>
  );
}
