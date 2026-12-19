import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const notes = [
  { name: "E", midi: 64 }, { name: "G", midi: 67 }, { name: "A", midi: 69 },
  { name: "B", midi: 71 }, { name: "D", midi: 74 }, { name: "E", midi: 76 }
];
const actions = [
  { key: "01", tag: "LISTEN", name: "Research", href: "/research", copy: "Auditory intelligence: from recognizing sounds to responding to musicians in real time." },
  { key: "02", tag: "PLAY", name: "Music", href: "/music", copy: "Songs as Nam Heeon. Guitar and production with the band Oyan." },
  { key: "03", tag: "BUILD", name: "Guitars", href: "/guitars", copy: "Hand-built instruments, starting with Pitell: a swamp-ash Tele with a P90 and a kill switch." }
];

export default function Home() {
  const audio = useRef<AudioContext | null>(null);
  const phrase = useRef<{ note: number; at: number }[]>([]);
  const lastResponse = useRef(0);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState<number[]>([]);
  const [reply, setReply] = useState<number[]>([]);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const stopSound = () => {
    const current = audio.current;
    audio.current = null;
    if (current && current.state !== "closed") void current.close().catch(() => {});
    lastResponse.current = 0;
  };
  useEffect(() => {
    const hide = () => { if (document.hidden) { stopSound(); phrase.current = []; } };
    document.addEventListener("visibilitychange", hide);
    return () => { document.removeEventListener("visibilitychange", hide); stopSound(); };
  }, []);

  const play = (index: number) => {
    const at = performance.now();
    let ctx: AudioContext | null = null;
    if (!muted) {
      try {
        ctx = audio.current || new AudioContext();
        audio.current = ctx;
        if (ctx.state === "suspended") void ctx.resume().catch(() => setAudioUnavailable(true));
      } catch { setAudioUnavailable(true); }
    }
    const tone = (pitch: number, start: number, answer = false) => {
      if (!ctx) return;
      const osc = ctx.createOscillator(), env = ctx.createGain();
      osc.type = answer ? "sine" : "triangle";
      osc.frequency.value = 440 * Math.pow(2, (pitch - 69) / 12);
      env.gain.setValueAtTime(0.001, start);
      env.gain.exponentialRampToValueAtTime(answer ? 0.19 : 0.15, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
      osc.connect(env).connect(ctx.destination);
      osc.start(start); osc.stop(start + 0.4);
    };
    if (ctx) tone(notes[index].midi, ctx.currentTime + 0.008);
    if (!phrase.current.length) setReply([]);
    const line = [...phrase.current, { note: index, at }];
    setPlayed(line.map(n => n.note));
    if (line.length < 3) { phrase.current = line; return; }
    phrase.current = [];
    const answer = [line[0].note, line[1].note, line[2].note === 0 ? 3 : 0];
    setReply(answer);
    if (ctx) {
      const start = Math.max(ctx.currentTime + 0.2, lastResponse.current);
      const gap = (a: number, b: number) => Math.min(0.55, Math.max(0.12, (line[b].at - line[a].at) / 1000));
      const middle = start + gap(0, 1), end = middle + gap(1, 2);
      tone(notes[answer[0]].midi - 12, start, true);
      tone(notes[answer[1]].midi - 12, middle, true);
      tone(notes[answer[2]].midi - 12, end, true);
      lastResponse.current = end + 0.1;
    }
  };
  const names = (line: number[]) => line.map(i => i === 5 ? "E′" : notes[i].name).join(" · ") || "—";
  return (
    <div className="fred-home">
      <header className="fred-bar">
        <Link to="/" className="fred-wordmark">FHN <span>남현욱</span></Link>
        <nav aria-label="Main navigation">
          {actions.map(a => <Link key={a.key} to={a.href}>{a.name}</Link>)}
          <Link to="/about">About</Link>
        </nav>
      </header>
      <main id="content">
        <section className="fred-hero" aria-labelledby="fred-title">
          <div>
            <p className="fred-label">AUDITORY INTELLIGENCE / MUSIC / GUITARS</p>
            <h1 id="fred-title">Fred Hyeonuk<br /><em>Nam.</em></h1>
            <p className="fred-intro">I make music and build guitars.<br />I research how machines listen and play along.</p>
            <p className="fred-now">Now at SORI, working on real-time music interaction.</p>
            <div className="fred-links"><Link to="/research">Selected research ↗</Link><Link to="/music">Listen to my music ↗</Link></div>
          </div>
          <section className="fred-duet" aria-labelledby="duet-title">
            <div className="fred-duet-top"><p className="fred-label">SOUND SKETCH 01</p>
              <button type="button" aria-pressed={muted} onClick={() => { if (!muted) stopSound(); setMuted(!muted); }}>Mute <span aria-hidden="true">{muted ? "on" : "off"}</span></button>
            </div>
            <h2 id="duet-title">Duet</h2>
            <p>Play three notes. Duet follows your rhythm and changes the ending.</p>
            <div className="fred-notes" role="group" aria-label="Six playable notes">
              {notes.map((n, i) => <button type="button" key={n.midi} onClick={() => play(i)} aria-label={i === 5 ? "High E" : n.name} className={played.includes(i) ? "picked" : ""}>{i === 5 ? "E′" : n.name}</button>)}
            </div>
            <p className="fred-readout" aria-live="polite">You: {names(played)} <span>Reply: {names(reply)}</span></p>
            <p className="fred-small">{audioUnavailable ? "Audio is unavailable here. The reply still appears above." : "Synth tones and a simple rule. No microphone, AI model, or guitar recording."}</p>
          </section>
        </section>
        <section className="fred-index" aria-label="Explore">
          {actions.map(a => <Link key={a.key} to={a.href} className="fred-card">
            <span className="fred-label">{a.key} / {a.tag}</span><h2>{a.name} <span aria-hidden="true">↗</span></h2><p>{a.copy}</p>
          </Link>)}
        </section>
      </main>
      <footer className="fred-footer"><span>FRED HYEONUK NAM</span><a href="https://scholar.google.com/citations?user=rCN5da8AAAAJ">Google Scholar</a><a href="https://kr.linkedin.com/in/fredhyeonuknam">LinkedIn</a></footer>
    </div>
  );
}
