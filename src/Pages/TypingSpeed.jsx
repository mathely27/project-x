import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useAuth } from "../Context/AuthContext";
import { savePersonalBest } from "../lib/personalBests";
import "./TypingSpeed.css";

const limits = [10, 30, 60];
const vocabulary = (
  "drive track rally apex shift grip road brake speed night wheel pace turn race " +
  "dash route chase light quick lane fuel drift line steer motor start finish pedal " +
  "green smooth clean power pilot check flag run build boost focus flow jump"
).split(" ");

function makePrompt(mode, limit, round) {
  const wordCount = mode === "time" ? limit * 6 : limit;
  return Array.from({ length: wordCount }, (_, index) => {
    const offset = index * 17 + Math.floor(index / vocabulary.length) * 7 + round * 5;
    return vocabulary[offset % vocabulary.length];
  }).join(" ");
}

export default function TypingSpeed({ onBack }) {
  const { user } = useAuth();
  const [mode, setMode] = useState("time");
  const [limit, setLimit] = useState(10);
  const [round, setRound] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [result, setResult] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const input = useRef(null);
  const track = useRef(null);
  const cursor = useRef(null);
  const latestText = useRef("");
  const finished = useRef(false);
  const roundId = useRef(0);

  const prompt = makePrompt(mode, limit, round);
  const wordNumber = Math.min(limit, typed.split(" ").length);
  const progress = mode === "time" ? `${secondsLeft}s` : `${result ? limit : wordNumber}/${limit}`;

  useLayoutEffect(() => {
    if (!track.current || !cursor.current) return;
    track.current.scrollLeft = Math.max(0, cursor.current.offsetLeft - track.current.clientWidth * 0.4);
  }, [typed.length, round]);

  function resetRound(nextMode = mode, nextLimit = limit) {
    roundId.current += 1;
    latestText.current = "";
    finished.current = false;
    setMode(nextMode);
    setLimit(nextLimit);
    setRound(roundId.current);
    setTyped("");
    setStartedAt(null);
    setSecondsLeft(nextLimit);
    setResult(null);
    setSaveFailed(false);
  }

  function finishRound(text, durationMs) {
    if (finished.current) return;
    finished.current = true;
    const correct = [...text].filter((letter, index) => letter === prompt[index]).length;
    const wpm = Math.round((correct / 5) * (60000 / Math.max(1000, durationMs)));
    const accuracy = text ? Math.round(100 * correct / text.length) : 0;
    setResult({ wpm, accuracy });

    if (user && text) {
      const attempt = roundId.current;
      void savePersonalBest(user.id, "typing", wpm).then((error) => {
        if (error && roundId.current === attempt) setSaveFailed(true);
      });
    }
  }

  const finishTimedRound = useEffectEvent(() => finishRound(latestText.current, limit * 1000));

  useEffect(() => {
    if (mode !== "time" || startedAt === null || result) return;
    const deadline = startedAt + limit * 1000;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) finishTimedRound();
    }, 50);
    return () => clearInterval(timer);
  }, [mode, limit, startedAt, result]);

  function handleTyping(event) {
    const text = event.target.value;
    const now = performance.now();
    const start = startedAt ?? now;
    if (mode === "time" && now - start >= limit * 1000) {
      setSecondsLeft(0);
      finishRound(latestText.current, limit * 1000);
      return;
    }

    if (startedAt === null && text) setStartedAt(start);
    latestText.current = text;
    setTyped(text);
    if (mode === "words" && text.length === prompt.length) finishRound(text, now - start);
  }

  return (
    <main className="typing-speed">
      <section className="typing-speed-panel">
        <button type="button" className="typing-speed-back" onClick={onBack}>← Dashboard</button>
        <div className="typing-speed-heading">
          <h1>Typing Speed</h1>
          <span aria-label={mode === "time" ? `${secondsLeft} seconds left` : `Word ${wordNumber} of ${limit}`}>{progress}</span>
        </div>

        <div className="typing-speed-options">
          <div role="group" aria-label="Game mode">
            <button type="button" aria-pressed={mode === "time"} onClick={() => resetRound("time")}>Time</button>
            <button type="button" aria-pressed={mode === "words"} onClick={() => resetRound("words")}>Words</button>
          </div>
          <div role="group" aria-label={mode === "time" ? "Seconds" : "Number of words"}>
            {limits.map((option) => (
              <button key={option} type="button" aria-pressed={limit === option} onClick={() => resetRound(mode, option)}>
                {option}{mode === "time" ? "s" : ""}
              </button>
            ))}
          </div>
        </div>

        <p id="typing-speed-instruction">{mode === "time" ? "Start typing to begin the timer." : `Type all ${limit} words to finish.`}</p>
        <div className="typing-speed-entry">
          <div className="typing-speed-track" ref={track} aria-hidden="true">
            {[...prompt].map((letter, index) => (
              <span key={index} ref={index === typed.length ? cursor : undefined}
                className={index < typed.length ? (typed[index] === letter ? "correct" : "incorrect") : index === typed.length ? "current" : undefined}>
                {typed[index] ?? letter}
              </span>
            ))}
          </div>
          <span id="typing-speed-text" className="typing-speed-visually-hidden">{prompt}</span>
          <input ref={input} aria-label="Type the text" aria-describedby="typing-speed-instruction typing-speed-text"
            value={typed} onChange={handleTyping} maxLength={prompt.length} readOnly={Boolean(result)}
            autoComplete="off" autoCapitalize="off" spellCheck={false}
            onSelect={(event) => {
              const field = event.currentTarget;
              if (field.selectionStart !== field.value.length) field.setSelectionRange(field.value.length, field.value.length);
            }}
            onPaste={(event) => event.preventDefault()} onDrop={(event) => event.preventDefault()} />
        </div>

        <div className="typing-speed-footer">
          <button type="button" onClick={() => { resetRound(); input.current?.focus(); }}>
            <RotateCcw size={16} aria-hidden="true" /> {result ? "Play again" : "Restart"}
          </button>
          {result && <p role="status"><strong>{result.wpm} WPM</strong> · {result.accuracy}% accuracy</p>}
        </div>
        {saveFailed && <p role="alert">Could not save your best score.</p>}
      </section>
    </main>
  );
}
