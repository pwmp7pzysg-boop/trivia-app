"use client";

import { useEffect, useState } from "react";
import { AMOUNT, fetchQuestions } from "../data/opentdb";
import { fetchAiQuestions } from "../data/openrouter";
import { LoadError, type Question } from "../data/question";
import ScoreBar from "./ScoreBar";
import ModeTabs, { type Mode } from "./ModeTabs";
import TopicForm from "./TopicForm";
import StatusFace from "./StatusFace";
import QuestionCard from "./QuestionCard";
import AnswerButton, { type AnswerState } from "./AnswerButton";
import ResultView from "./ResultView";

// Friendly words for each AI error code. The code itself shows in small text.
function aiErrorText(code: string): string {
  switch (code) {
    case "no key":
    case "no model":
      return "AI mode isn't set up on this device yet. It needs an OpenRouter key and model in .env.local.";
    case "401":
      return "The AI key didn't work. Check the key in .env.local.";
    case "402":
      return "That AI model isn't free. Pick a model whose name ends in :free.";
    case "404":
      return "That AI model couldn't be found. Check the model name in .env.local.";
    case "429":
      return "The AI is busy (too many requests). Wait a minute, then try again.";
    case "timeout":
      return "The AI took too long to answer. Try again.";
    case "offline":
      return "We couldn't reach the AI. Check your internet and try again.";
    case "messy reply":
      return "The AI's answer came back scrambled. Try again for a fresh set.";
    default:
      return "The AI couldn't write your questions this time. Try again.";
  }
}

// Holds the game state and puts the other components together.
export default function Quiz() {
  const [mode, setMode] = useState<Mode>("live");
  const [topic, setTopic] = useState(""); // what the player is typing
  const [aiTopic, setAiTopic] = useState<string | null>(null); // topic being played; null = show the topic box
  const [round, setRound] = useState(0); // goes up to load a new set of questions

  const [questions, setQuestions] = useState<Question[] | null>(null); // null = loading
  const [error, setError] = useState<LoadError | null>(null);
  const [current, setCurrent] = useState(0); // which question (0-based)
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null); // answer picked, or null
  const [finished, setFinished] = useState(false);

  const waitingForTopic = mode === "ai" && aiTopic === null;

  // Load a fresh set of questions at the start of every round.
  useEffect(() => {
    if (mode === "ai" && aiTopic === null) return; // AI mode waits for a topic
    let ignore = false;
    const load = mode === "live" ? fetchQuestions() : fetchAiQuestions(aiTopic!);
    load
      .then((loaded) => {
        if (!ignore) setQuestions(loaded); // may be [] → "empty" face
      })
      .catch((err) => {
        if (ignore) return;
        console.warn("Could not load questions:", err);
        setError(err instanceof LoadError ? err : new LoadError(String(err), "error")); // → "error" face
      });
    return () => {
      ignore = true;
    };
  }, [mode, aiTopic, round]);

  const total = questions?.length || AMOUNT;
  const question = questions?.[current];

  // Clears the game and asks for a new set of questions.
  function newRound() {
    setQuestions(null);
    setError(null);
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
    setRound((r) => r + 1);
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setAiTopic(null);
    newRound();
  }

  function startAiGame() {
    setAiTopic(topic.trim());
    newRound();
  }

  function playAgain() {
    if (mode === "ai") setAiTopic(null); // back to the topic box (topic stays typed in)
    newRound();
  }

  function selectAnswer(index: number) {
    if (!question || selected !== null) return; // already answered: ignore extra clicks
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

  function stateFor(index: number): AnswerState {
    if (!question || selected === null) return "normal";
    if (index === question.correctIndex) return "correct";
    if (index === selected) return "wrong";
    return "locked";
  }

  // Keyboard: 1–4 picks an answer, Enter goes to Next.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (finished || !question) return;
      if (event.target instanceof HTMLInputElement) return; // typing a topic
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

  function renderContent() {
    if (waitingForTopic) {
      return <TopicForm topic={topic} onTopicChange={setTopic} onSubmit={startAiGame} />;
    }
    if (finished) {
      return <ResultView score={score} total={total} onPlayAgain={playAgain} />;
    }
    if (error) {
      return mode === "live" ? (
        <StatusFace
          emoji="🚧"
          title="Oops, we spun out!"
          text="We couldn't get the questions. Check your internet and try again."
          code={error.code}
          buttonLabel="Try again"
          onButton={newRound}
          isError
        />
      ) : (
        <StatusFace
          emoji="🤖"
          title="The AI hit the wall!"
          text={aiErrorText(error.code)}
          code={error.code}
          buttonLabel="Try again"
          onButton={newRound}
          isError
        />
      );
    }
    if (questions === null) {
      return mode === "live" ? (
        <StatusFace emoji="🏎️" title="Warming up the tyres…" text="Getting your questions." spinning />
      ) : (
        <StatusFace
          emoji="✍️"
          title="Writing your questions…"
          text={`The AI is writing 5 questions about “${aiTopic}”. This can take up to a minute or two.`}
          spinning
        />
      );
    }
    if (!question) {
      return (
        <StatusFace
          emoji="🏁"
          title="Empty grid!"
          text="No questions came back this time. Try again for a new set."
          buttonLabel="Try again"
          onButton={newRound}
        />
      );
    }
    return (
      // `key` makes each new question "pop in" with an animation
      <div className="card-inner" key={`${round}-${current}`}>
        {mode === "ai" && <p className="topic-chip">🤖 {aiTopic}</p>}
        <QuestionCard question={question.question} number={current + 1} total={total} />

        <div className="answers">
          {question.answers.map((answer, index) => (
            <AnswerButton
              key={index}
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
    );
  }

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
        <ModeTabs mode={mode} onChange={switchMode} />
        {renderContent()}
      </main>
    </div>
  );
}
