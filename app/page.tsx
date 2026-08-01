"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";

type Phase = "idle" | "playing" | "gameover";
type Feedback = "perfect" | "hit" | "miss" | null;

const GAME_TIME = 30;
const MAX_TIME = 35;
const STARTING_LIVES = 3;

function normalizeAngle(value: number) {
  return ((value % 360) + 360) % 360;
}

function angleDistance(a: number, b: number) {
  const distance = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return Math.min(distance, 360 - distance);
}

function nextGate(current: number) {
  return normalizeAngle(current + 80 + Math.random() * 200);
}

function formatScore(value: number) {
  return value.toLocaleString("ja-JP");
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [angle, setAngle] = useState(180);
  const [gateCenter, setGateCenter] = useState(18);
  const [gateWidth, setGateWidth] = useState(70);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [hits, setHits] = useState(0);
  const [perfects, setPerfects] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [message, setMessage] = useState("光がゲートに重なったらタップ");

  const phaseRef = useRef<Phase>("idle");
  const angleRef = useRef(180);
  const gateRef = useRef(18);
  const widthRef = useRef(70);
  const speedRef = useRef(105);
  const directionRef = useRef(1);
  const timeRef = useRef(GAME_TIME);
  const scoreRef = useRef(0);
  const bestRef = useRef(0);
  const comboRef = useRef(0);
  const livesRef = useRef(STARTING_LIVES);
  const hitsRef = useRef(0);
  const lockedRef = useRef(false);
  const transitionTimerRef = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const arenaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("neon-lock-best"));
    if (Number.isFinite(saved)) {
      bestRef.current = saved;
      setBestScore(saved);
    }

    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      void audioRef.current?.close();
    };
  }, []);

  function playSound(kind: "start" | "perfect" | "hit" | "miss" | "end") {
    const audio = audioRef.current ?? new AudioContext();
    audioRef.current = audio;
    if (audio.state === "suspended") void audio.resume();

    const tones = {
      start: [220, 440],
      perfect: [520, 780, 1040],
      hit: [360, 540],
      miss: [130, 92],
      end: [330, 220, 110],
    }[kind];

    tones.forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const startAt = audio.currentTime + index * 0.055;
      oscillator.type = kind === "miss" || kind === "end" ? "sawtooth" : "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.12, startAt + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.11);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.12);
    });
  }

  function finishGame(reason: "time" | "lives") {
    phaseRef.current = "gameover";
    lockedRef.current = true;
    setPhase("gameover");
    setFeedback(null);
    setMessage(reason === "time" ? "タイムアップ" : "シグナル消失");
    playSound("end");

    if (scoreRef.current > bestRef.current) {
      bestRef.current = scoreRef.current;
      setBestScore(scoreRef.current);
      setIsNewBest(true);
      window.localStorage.setItem("neon-lock-best", String(scoreRef.current));
    }

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }

  useEffect(() => {
    if (phase !== "playing") return;

    let frame = 0;
    let previous = performance.now();

    const tick = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      angleRef.current = normalizeAngle(
        angleRef.current + speedRef.current * directionRef.current * delta,
      );
      timeRef.current = Math.max(0, timeRef.current - delta);
      setAngle(angleRef.current);
      setTimeLeft(timeRef.current);

      if (timeRef.current <= 0) {
        finishGame("time");
        return;
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [phase]);

  function startGame() {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    const startingAngle = 150 + Math.random() * 80;
    const startingGate = Math.random() * 70 - 35;
    phaseRef.current = "playing";
    angleRef.current = startingAngle;
    gateRef.current = normalizeAngle(startingGate);
    widthRef.current = 70;
    speedRef.current = 105;
    directionRef.current = Math.random() > 0.5 ? 1 : -1;
    timeRef.current = GAME_TIME;
    scoreRef.current = 0;
    comboRef.current = 0;
    livesRef.current = STARTING_LIVES;
    hitsRef.current = 0;
    lockedRef.current = false;

    setPhase("playing");
    setAngle(startingAngle);
    setGateCenter(gateRef.current);
    setGateWidth(70);
    setTimeLeft(GAME_TIME);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLives(STARTING_LIVES);
    setHits(0);
    setPerfects(0);
    setIsNewBest(false);
    setFeedback(null);
    setMessage("光をゲートで止めろ");
    playSound("start");
    window.setTimeout(() => arenaRef.current?.focus(), 0);
  }

  function unlockWithNextGate(delay: number) {
    transitionTimerRef.current = window.setTimeout(() => {
      if (phaseRef.current !== "playing") return;
      gateRef.current = nextGate(gateRef.current);
      setGateCenter(gateRef.current);
      setFeedback(null);
      setMessage("次のゲートを狙え");
      lockedRef.current = false;
    }, delay);
  }

  function lockPulse() {
    if (phaseRef.current !== "playing" || lockedRef.current) return;
    lockedRef.current = true;

    const distance = angleDistance(angleRef.current, gateRef.current);
    const perfectZone = Math.max(5, widthRef.current * 0.16);
    const hitZone = widthRef.current / 2;

    if (distance <= hitZone) {
      const isPerfect = distance <= perfectZone;
      const nextCombo = comboRef.current + 1;
      const multiplier = Math.min(1 + Math.floor(nextCombo / 4), 5);
      const earned = (isPerfect ? 300 : 120) * multiplier;
      const nextHits = hitsRef.current + 1;
      const nextWidth = Math.max(28, 70 - nextHits * 2.4);

      scoreRef.current += earned;
      comboRef.current = nextCombo;
      hitsRef.current = nextHits;
      widthRef.current = nextWidth;
      speedRef.current = Math.min(270, 105 + nextHits * 8.5);
      timeRef.current = Math.min(MAX_TIME, timeRef.current + (isPerfect ? 1 : 0.55));

      if (nextHits % 3 === 0 || Math.random() > 0.72) {
        directionRef.current *= -1;
      }

      setScore(scoreRef.current);
      setCombo(nextCombo);
      setMaxCombo((current) => Math.max(current, nextCombo));
      setHits(nextHits);
      setGateWidth(nextWidth);
      setTimeLeft(timeRef.current);
      setFeedback(isPerfect ? "perfect" : "hit");
      setMessage(
        isPerfect
          ? `PERFECT +${formatScore(earned)}`
          : `LOCK +${formatScore(earned)}`,
      );
      if (isPerfect) setPerfects((current) => current + 1);
      playSound(isPerfect ? "perfect" : "hit");
      unlockWithNextGate(isPerfect ? 300 : 250);
      return;
    }

    const nextLives = livesRef.current - 1;
    livesRef.current = nextLives;
    comboRef.current = 0;
    timeRef.current = Math.max(0, timeRef.current - 1.5);
    setLives(nextLives);
    setCombo(0);
    setTimeLeft(timeRef.current);
    setFeedback("miss");
    setMessage("MISS — ライフ -1");
    playSound("miss");

    if (nextLives <= 0) {
      window.setTimeout(() => finishGame("lives"), 280);
      return;
    }

    unlockWithNextGate(360);
  }

  const timePercent = Math.min(100, (timeLeft / GAME_TIME) * 100);
  const speedLevel = Math.min(9, Math.floor((speedRef.current - 90) / 22) + 1);
  const arenaStyle = {
    "--needle-angle": `${angle}deg`,
    "--gate-angle": `${gateCenter}deg`,
    "--gate-size": `${Math.round(gateWidth * 1.32)}px`,
  } as CSSProperties;

  const rank = score >= 10000 ? "S" : score >= 6500 ? "A" : score >= 3500 ? "B" : "C";

  return (
    <main className={`game-shell phase-${phase} feedback-${feedback ?? "none"}`}>
      <div className="noise" aria-hidden="true" />
      <div className="flare flare-a" aria-hidden="true" />
      <div className="flare flare-b" aria-hidden="true" />

      <section className="game-card" aria-labelledby="game-title">
        <header className="topbar">
          <div className="brand">
            <p>ONE TAP REFLEX ARCADE</p>
            <h1 id="game-title">NEON<span>LOCK</span></h1>
          </div>
          <div className="best-chip">
            <span>BEST</span>
            <strong>{formatScore(bestScore)}</strong>
          </div>
        </header>

        {phase === "idle" && (
          <div className="intro-screen">
            <div className="demo-orbit" aria-hidden="true">
              <div className="demo-gate" />
              <div className="demo-hand"><i /></div>
              <div className="core-mark">LOCK</div>
            </div>
            <div className="intro-copy">
              <p className="kicker">光を、捕まえろ。</p>
              <h2>重なる瞬間を<br />タップするだけ。</h2>
              <p className="description">
                回転する光がネオンゲートに入った瞬間を狙え。
                連続成功するほど、速く・狭く・高得点になる。
              </p>
            </div>
            <div className="rules" aria-label="ゲームルール">
              <div><b>30</b><span>SECONDS</span></div>
              <div><b>3</b><span>LIVES</span></div>
              <div><b>×5</b><span>MAX BOOST</span></div>
            </div>
            <button className="primary-button" type="button" onClick={startGame}>
              <span>PLAY NOW</span>
              <small>音が出ます</small>
            </button>
            <p className="install-tip">
              iPhoneは <b>共有</b> → <b>ホーム画面に追加</b> で全画面プレイ
            </p>
          </div>
        )}

        {phase === "playing" && (
          <div className="play-screen">
            <div className="hud">
              <div><span>SCORE</span><strong>{formatScore(score)}</strong></div>
              <div className={combo >= 4 ? "boosting" : ""}>
                <span>COMBO</span><strong>{combo}</strong>
              </div>
              <div><span>SPEED</span><strong>LV.{speedLevel}</strong></div>
            </div>

            <div className={`time-track ${timeLeft <= 7 ? "danger" : ""}`}>
              <div style={{ width: `${timePercent}%` }} />
            </div>

            <div className="game-status">
              <div className="lives" aria-label={`残りライフ${lives}`}>
                {Array.from({ length: STARTING_LIVES }, (_, index) => (
                  <i key={index} className={index < lives ? "alive" : "lost"} />
                ))}
              </div>
              <div className="clock"><b>{Math.ceil(timeLeft)}</b><span>SEC</span></div>
            </div>

            <button
              ref={arenaRef}
              className="lock-arena"
              style={arenaStyle}
              type="button"
              onClick={lockPulse}
              aria-label="光がゲートに重なったらタップ"
            >
              <span className="orbit orbit-outer" />
              <span className="orbit orbit-inner" />
              <span className="gate-arm"><i className="gate-bar" /></span>
              <span className="needle"><i /></span>
              <span className="center-core">
                <b>{feedback === "perfect" ? "!!" : feedback === "hit" ? "OK" : "TAP"}</b>
                <small>TO LOCK</small>
              </span>
              <span className="tick tick-a" />
              <span className="tick tick-b" />
              <span className="tick tick-c" />
              <span className="tick tick-d" />
            </button>

            <div className={`message feedback-${feedback ?? "none"}`} aria-live="polite">
              <strong>{message}</strong>
              <span>ゲート中央はPERFECT</span>
            </div>
          </div>
        )}

        {phase === "gameover" && (
          <div className="result-screen">
            <p className="result-label">SIGNAL RESULT</p>
            <div className="rank-disc">
              <span>RANK</span>
              <strong>{rank}</strong>
            </div>
            <p className="end-reason">{message}</p>
            <div className="final-score">
              <span>FINAL SCORE</span>
              <strong>{formatScore(score)}</strong>
              {isNewBest && <em>NEW BEST!</em>}
            </div>
            <div className="result-stats">
              <div><span>LOCK</span><b>{hits}</b></div>
              <div><span>PERFECT</span><b>{perfects}</b></div>
              <div><span>MAX COMBO</span><b>{maxCombo}</b></div>
            </div>
            <button className="primary-button replay" type="button" onClick={startGame}>
              <span>RETRY</span>
              <small>もう一度ロックする</small>
            </button>
          </div>
        )}
      </section>

      <p className="tap-note">TAP / SPACE — TIMING IS EVERYTHING</p>
    </main>
  );
}
