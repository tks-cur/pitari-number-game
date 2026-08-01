"use client";

import {
  CSSProperties,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type Phase = "idle" | "playing" | "gameover";
type Outcome = "correct" | "failed" | null;

type Guess = {
  value: number;
  direction: "high" | "low";
  heat: "灼熱" | "熱い" | "近い" | "遠い";
};

const MIN = 1;
const MAX = 100;
const GAME_SECONDS = 45;
const MAX_GUESSES = 6;

function makeTarget() {
  return Math.floor(Math.random() * MAX) + MIN;
}

function heatFor(distance: number): Guess["heat"] {
  if (distance <= 5) return "灼熱";
  if (distance <= 15) return "熱い";
  if (distance <= 30) return "近い";
  return "遠い";
}

function formatScore(score: number) {
  return score.toLocaleString("ja-JP");
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [target, setTarget] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [lowerBound, setLowerBound] = useState(MIN);
  const [upperBound, setUpperBound] = useState(MAX);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [solved, setSolved] = useState(0);
  const [message, setMessage] = useState("スタートを押して挑戦しよう");
  const [outcome, setOutcome] = useState<Outcome>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem("pitari-rush-best"));
    if (Number.isFinite(saved)) setBestScore(saved);
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    const timer = window.setInterval(() => {
      setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "playing" && timeLeft === 0) {
      setOutcome(null);
      setPhase("gameover");
      setMessage("タイムアップ！");
    }
  }, [phase, timeLeft]);

  useEffect(() => {
    if (phase !== "gameover" || score <= bestScore) return;
    setBestScore(score);
    window.localStorage.setItem("pitari-rush-best", String(score));
  }, [bestScore, phase, score]);

  useEffect(() => {
    if (phase !== "playing" || outcome === null) return;

    const nextRoundTimer = window.setTimeout(() => {
      startRound();
    }, outcome === "correct" ? 850 : 1150);

    return () => window.clearTimeout(nextRoundTimer);
  }, [outcome, phase]);

  function startRound() {
    setTarget(makeTarget());
    setInput("");
    setGuesses([]);
    setLowerBound(MIN);
    setUpperBound(MAX);
    setMessage("秘密のコードを見破れ");
    setOutcome(null);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }

  function startGame() {
    setPhase("playing");
    setTimeLeft(GAME_SECONDS);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setSolved(0);
    startRound();
  }

  function submitGuess(value: number) {
    if (phase !== "playing" || target === null || outcome !== null) return;

    if (!Number.isInteger(value) || value < lowerBound || value > upperBound) {
      setMessage(`${lowerBound}〜${upperBound}の整数を入れてね`);
      return;
    }

    const attempt = guesses.length + 1;
    setInput("");

    if (value === target) {
      const multiplier = Math.min(combo + 1, 5);
      const nextCombo = combo + 1;
      const basePoints = 600 + (MAX_GUESSES - attempt) * 120;
      const earned = basePoints * multiplier;
      setScore((current) => current + earned);
      setCombo(nextCombo);
      setMaxCombo((current) => Math.max(current, nextCombo));
      setSolved((current) => current + 1);
      setTimeLeft((current) => Math.min(60, current + 3));
      setMessage(`解除成功！ +${formatScore(earned)} / +3秒`);
      setOutcome("correct");
      return;
    }

    const direction = value < target ? "low" : "high";
    const heat = heatFor(Math.abs(value - target));
    const nextGuess: Guess = { value, direction, heat };
    setGuesses((current) => [...current, nextGuess]);

    if (direction === "low") {
      setLowerBound(value + 1);
    } else {
      setUpperBound(value - 1);
    }

    if (attempt >= MAX_GUESSES) {
      setCombo(0);
      setTimeLeft((current) => Math.max(0, current - 4));
      setMessage(`コードは ${target}。-4秒で次へ！`);
      setOutcome("failed");
      return;
    }

    setMessage(
      `${heat}！ ${direction === "low" ? "もっと大きい" : "もっと小さい"}`,
    );
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitGuess(Number(input));
  }

  const quickGuesses = useMemo(() => {
    const span = upperBound - lowerBound;
    const values = [
      lowerBound + Math.round(span * 0.25),
      lowerBound + Math.round(span * 0.5),
      lowerBound + Math.round(span * 0.75),
    ];

    return [...new Set(values)]
      .filter((value) => !guesses.some((guess) => guess.value === value))
      .slice(0, 3);
  }, [guesses, lowerBound, upperBound]);

  const timerPercent = (timeLeft / 60) * 100;
  const rangeStyle = {
    "--range-start": `${lowerBound - 1}%`,
    "--range-end": `${100 - upperBound}%`,
  } as CSSProperties;

  return (
    <main className={`rush-shell phase-${phase}`}>
      <div className="ambient-grid" aria-hidden="true" />
      <div className="signal signal-one" aria-hidden="true" />
      <div className="signal signal-two" aria-hidden="true" />

      <section
        className={`rush-card outcome-${outcome ?? "none"}`}
        aria-labelledby="game-title"
      >
        <header className="rush-header">
          <div className="brand-block">
            <p className="eyebrow">NUMBER CRACKING ARCADE</p>
            <h1 id="game-title">
              ピタリ！<span>RUSH</span>
            </h1>
          </div>
          <div className="best-badge" aria-label={`ベストスコア${bestScore}`}>
            <span>BEST</span>
            <strong>{formatScore(bestScore)}</strong>
          </div>
        </header>

        {phase === "idle" && (
          <div className="start-screen">
            <div className="start-visual" aria-hidden="true">
              <span className="code-ring ring-one">?</span>
              <span className="code-ring ring-two">73</span>
              <span className="code-ring ring-three">↑</span>
            </div>
            <div className="mission-copy">
              <p className="mission-label">YOUR MISSION</p>
              <h2>45秒でコードを<br />見破り続けろ。</h2>
              <p>
                秘密の数字は1〜100。ヒントを頼りに6回以内で当てよう。
                連続正解でスコア倍率が上がる。
              </p>
            </div>
            <div className="rule-row" aria-label="ゲームルール">
              <div><strong>+3</strong><span>正解で秒追加</span></div>
              <div><strong>×5</strong><span>最大コンボ</span></div>
              <div><strong>-4</strong><span>失敗で秒減少</span></div>
            </div>
            <button className="start-button" type="button" onClick={startGame}>
              <span>RUSH START</span>
              <small>タップして開始</small>
            </button>
          </div>
        )}

        {phase === "playing" && (
          <div className="play-screen">
            <div className="scoreboard">
              <div className="score-item">
                <span>SCORE</span>
                <strong>{formatScore(score)}</strong>
              </div>
              <div className={`combo-item ${combo > 1 ? "is-hot" : ""}`}>
                <span>COMBO</span>
                <strong>×{Math.min(Math.max(combo, 1), 5)}</strong>
              </div>
              <div className="clear-item">
                <span>CRACKED</span>
                <strong>{solved}</strong>
              </div>
            </div>

            <div className={`timer-panel ${timeLeft <= 10 ? "is-danger" : ""}`}>
              <div className="timer-copy">
                <span>TIME</span>
                <strong>{timeLeft.toString().padStart(2, "0")}</strong>
              </div>
              <div
                className="timer-track"
                role="progressbar"
                aria-label="残り時間"
                aria-valuemin={0}
                aria-valuemax={60}
                aria-valuenow={timeLeft}
              >
                <span style={{ width: `${timerPercent}%` }} />
              </div>
            </div>

            <div className="code-panel">
              <div className="code-topline">
                <span>SECRET CODE</span>
                <strong>{guesses.length} / {MAX_GUESSES} TRY</strong>
              </div>
              <div className="candidate-range">
                <strong>{lowerBound}</strong>
                <div className="range-bar" style={rangeStyle}>
                  <span className="range-active" />
                  <i className="range-scan" />
                </div>
                <strong>{upperBound}</strong>
              </div>
              <p className={`game-message message-${outcome ?? "normal"}`} aria-live="polite">
                <span aria-hidden="true">
                  {outcome === "correct" ? "✦" : outcome === "failed" ? "×" : "●"}
                </span>
                {message}
              </p>
            </div>

            <form className="guess-form" onSubmit={handleSubmit}>
              <label htmlFor="guess">コードを入力</label>
              <div className="guess-row">
                <input
                  ref={inputRef}
                  id="guess"
                  name="guess"
                  type="number"
                  inputMode="numeric"
                  min={lowerBound}
                  max={upperBound}
                  placeholder="?"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  autoComplete="off"
                  enterKeyHint="go"
                  disabled={outcome !== null}
                />
                <button type="submit" disabled={outcome !== null}>
                  HIT
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            </form>

            <div className="quick-section">
              <p>QUICK GUESS</p>
              <div className="quick-buttons">
                {quickGuesses.map((value) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => submitGuess(value)}
                    disabled={outcome !== null}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <ol className="guess-log" aria-label="現在のラウンドの予想履歴">
              {guesses.length === 0 ? (
                <li className="log-empty">まだ入力なし — 真ん中から攻めよう</li>
              ) : (
                guesses.map((guess, index) => (
                  <li key={`${guess.value}-${index}`} className={`heat-${guess.heat}`}>
                    <span>{guess.value}</span>
                    <small>{guess.heat}</small>
                    <b aria-label={guess.direction === "low" ? "もっと大きい" : "もっと小さい"}>
                      {guess.direction === "low" ? "↑" : "↓"}
                    </b>
                  </li>
                ))
              )}
            </ol>
          </div>
        )}

        {phase === "gameover" && (
          <div className="gameover-screen">
            <p className="over-label">MISSION COMPLETE</p>
            <h2>TIME<br /><span>UP!</span></h2>
            <div className="final-score">
              <span>FINAL SCORE</span>
              <strong>{formatScore(score)}</strong>
              {score >= bestScore && score > 0 && <em>NEW BEST!</em>}
            </div>
            <div className="result-stats">
              <div><span>解除コード</span><strong>{solved}</strong></div>
              <div><span>最大コンボ</span><strong>×{Math.min(Math.max(maxCombo, 1), 5)}</strong></div>
              <div><span>ベスト</span><strong>{formatScore(Math.max(bestScore, score))}</strong></div>
            </div>
            <button className="start-button replay-button" type="button" onClick={startGame}>
              <span>RETRY</span>
              <small>もう一度挑戦</small>
            </button>
          </div>
        )}
      </section>

      <p className="footer-note">THINK FAST. GUESS SMART. CRACK THE CODE.</p>
    </main>
  );
}
