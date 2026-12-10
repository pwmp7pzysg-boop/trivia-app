// "normal": can still be clicked
// "correct": the right answer (green)
// "wrong": the answer the player picked, and it was wrong (red)
// "locked": an answer was already picked and this one is neither of the above
export type AnswerState = "normal" | "correct" | "wrong" | "locked";

type AnswerButtonProps = {
  label: string;
  keyNumber: number; // 1–4, shown as a keyboard hint
  state: AnswerState;
  onSelect: () => void;
};

// One answer button.
export default function AnswerButton({ label, keyNumber, state, onSelect }: AnswerButtonProps) {
  return (
    <button
      type="button"
      className={`answer answer-color-${keyNumber} answer-${state}`}
      onClick={onSelect}
      disabled={state !== "normal"}
    >
      <span className="answer-key">{keyNumber}</span>
      <span className="answer-label">{label}</span>
      {state === "correct" && <span className="answer-mark">✓</span>}
      {state === "wrong" && <span className="answer-mark">✗</span>}
    </button>
  );
}
