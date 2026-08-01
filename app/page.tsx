"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Guess = {
  value: number;
  direction: "high" | "low" | "correct";
};

const MIN = 1;
const MAX = 100;

function makeTarget() {
  return Math.floor(Math.random() * MAX) + MIN;
}

export default function Home() {
  const [target, setTarget] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [message, setMessage] = useState("ひらめいた数字を入れてみよう");
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTarget(makeTarget());
  }, []);

  const lowerGuesses = guesses.filter((guess) => guess.direction === "low");
  const higherGuesses = guesses.filter((guess) => guess.direction === "high");
  const lowerBound = lowerGuesses.length
    ? Math.max(...lowerGuesses.map((guess) => guess.value)) + 1
    : MIN;
  const upperBound = higherGuesses.length
    ? Math.min(...higherGuesses.map((guess) => guess.value)) - 1
    : MAX;

  function startNewGame() {
    setTarget(makeTarget());
    setInput("");
    setGuesses([]);
    setMessage("ひらめいた数字を入れてみよう");
    setFinished(false);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = Number(input);
    if (!Number.isInteger(value) || value < MIN || value > MAX || target === null) {
      setMessage("1〜100の整数を入れてね");
      return;
    }

    if (value === target) {
      setGuesses((current) => [...current, { value, direction: "correct" }]);
      setMessage("大正解！");
      setFinished(true);
      setInput("");
      return;
    }

    const direction = value < target ? "low" : "high";
    setGuesses((current) => [...current, { value, direction }]);
    setMessage(direction === "low" ? "もっと大きい！" : "もっと小さい！");
    setInput("");
    inputRef.current?.focus();
  }

  const latestGuess = guesses.at(-1);

  return (
    <main className="game-shell">
      <div className="sun-orbit" aria-hidden="true" />
      <div className="dot-field dot-field-left" aria-hidden="true" />
      <div className="dot-field dot-field-right" aria-hidden="true" />

      <section className="game-card" aria-labelledby="game-title">
        <header className="game-header">
          <div>
            <p className="eyebrow">QUICK NUMBER GAME</p>
            <h1 id="game-title">
              <span>ピタリ！</span>数当て
            </h1>
          </div>
          <button className="reset-button" type="button" onClick={startNewGame}>
            <span aria-hidden="true">↻</span>
            はじめから
          </button>
        </header>

        <div className="range-panel">
          <div className="range-copy">
            <span>秘密の数字は</span>
            <strong>1〜100</strong>
            <span>のどれか</span>
          </div>
          <div className="range-track" aria-label={`現在の候補は${lowerBound}から${upperBound}`}>
            <span className="range-start">{lowerBound}</span>
            <span className="track-line">
              <span className="track-progress" />
              <span className="track-marker" />
            </span>
            <span className="range-end">{upperBound}</span>
          </div>
        </div>

        <div className={`message-panel ${finished ? "is-correct" : ""}`} aria-live="polite">
          <span className="message-icon" aria-hidden="true">
            {finished ? "★" : latestGuess?.direction === "low" ? "↑" : latestGuess?.direction === "high" ? "↓" : "?"}
          </span>
          <div>
            <p className="message-label">{guesses.length === 0 ? "READY?" : `TRY ${guesses.length}`}</p>
            <p className="message-text">{message}</p>
          </div>
        </div>

        {finished ? (
          <div className="result-panel">
            <p className="result-number">{target}</p>
            <p className="result-copy">
              <strong>{guesses.length}回</strong>で当てました
            </p>
            <button className="primary-button" type="button" onClick={startNewGame}>
              もう一度あそぶ
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <form className="guess-form" onSubmit={handleSubmit}>
            <label htmlFor="guess">あなたの予想</label>
            <div className="input-row">
              <input
                ref={inputRef}
                id="guess"
                name="guess"
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                min={MIN}
                max={MAX}
                placeholder="50"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                autoComplete="off"
                enterKeyHint="go"
                aria-describedby="guess-help"
              />
              <button className="primary-button" type="submit">
                決定
                <span aria-hidden="true">→</span>
              </button>
            </div>
            <p id="guess-help" className="input-help">
              半角数字で入力してください
            </p>
          </form>
        )}

        <div className="history-section">
          <div className="history-heading">
            <p>これまでの予想</p>
            <span>{guesses.length} 回</span>
          </div>
          {guesses.length > 0 ? (
            <ol className="guess-history" aria-label="予想の履歴">
              {guesses.map((guess, index) => (
                <li className={`guess-chip ${guess.direction}`} key={`${guess.value}-${index}`}>
                  <span>{guess.value}</span>
                  <small aria-label={guess.direction === "low" ? "もっと大きい" : guess.direction === "high" ? "もっと小さい" : "正解"}>
                    {guess.direction === "low" ? "↑" : guess.direction === "high" ? "↓" : "★"}
                  </small>
                </li>
              ))}
            </ol>
          ) : (
            <p className="empty-history">まだ予想はありません</p>
          )}
        </div>
      </section>

      <p className="footer-note">考えて、予想して、ピタリと当てよう。</p>
    </main>
  );
}
