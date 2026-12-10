"use client";

import { useEffect, useState } from "react";
import { questions } from "../data/questions";
import ScoreBar from "./ScoreBar";
import QuestionCard from "./QuestionCard";
import AnswerButton, { type AnswerState } from "./AnswerButton";
import ResultView from "./ResultView";

// Holds the game state and puts the other components together.
export default function Quiz() {
  const [current, setCurrent] = useState(0); // which question (0-based)
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null); // answer picked, or null
  const [finished, setFinished] = useState(false);

  const total = questions.length;
  const question = questions[current];

  function selectAnswer(index: number) {
    if (selected !== null) return; // already answered: ignore extra clicks
    setSelected(index);
    if (index === question.correctIndex) {
      setScore((s) => s + 1); // score only goes up when right
    }
  }

  function next() {
    if (selected === null) return;
    if (current + 1 < total) {
      setCurrent(current + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  function playAgain() {
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
  }

  function stateFor(index: number): AnswerState {
    if (selected === null) return "normal";
    if (index === question.correctIndex) return "correct";
    if (index === selected) return "wrong";
    return "locked";
  }

  // Keyboard: 1–4 picks an answer, Enter goes to Next.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (finished) return;
      const n = Number(event.key);
      if (n >= 1 && n <= 4) {
        selectAnswer(n - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="page">
      {/* Decorations only: floating clouds and bubbles behind the quiz */}
      <div className="sky" aria-hidden="true">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
        <div className="cloud cloud-3" />
        <div className="bubble bubble-1" />
        <div className="bubble bubble-2" />
        <div className="bubble bubble-3" />
      </div>

      <ScoreBar score={score} total={total} />

      <main className="card">
        {finished ? (
          <ResultView score={score} total={total} onPlayAgain={playAgain} />
        ) : (
          // `key` makes each new question "pop in" with an animation
          <div className="card-inner" key={current}>
            <QuestionCard question={question.question} number={current + 1} total={total} />

            <div className="answers">
              {question.answers.map((answer, index) => (
                <AnswerButton
                  key={answer}
                  label={answer}
                  keyNumber={index + 1}
                  state={stateFor(index)}
                  onSelect={() => selectAnswer(index)}
                />
              ))}
            </div>

            <div className="footer">
              {selected === null ? (
                <p className="hint">Click an answer or press 1–4</p>
              ) : (
                <>
                  <p className={selected === question.correctIndex ? "feedback good" : "feedback bad"}>
                    {selected === question.correctIndex ? "Correct!" : "Not quite."}
                  </p>
                  <button type="button" className="primary-button" onClick={next} autoFocus>
                    {current + 1 < total ? "Next" : "See results"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
