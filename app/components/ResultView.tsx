type ResultViewProps = {
  score: number;
  total: number;
  onPlayAgain: () => void;
};

function resultMessage(score: number, total: number): string {
  if (score === total) return "World Champion!";
  if (score === total - 1) return "Podium finish!";
  if (score >= Math.ceil(total / 2)) return "Points finish. Solid race!";
  return "Back to the pit lane";
}

// The finish screen: final score, a message, and a Play again button.
export default function ResultView({ score, total, onPlayAgain }: ResultViewProps) {
  return (
    <div className="result">
      <div className="checkered" aria-hidden="true" />
      <p className="result-label">Chequered flag</p>
      <p className="result-score">
        {score} / {total}
      </p>
      <h2 className="result-message">{resultMessage(score, total)}</h2>
      <button type="button" className="primary-button" onClick={onPlayAgain} autoFocus>
        Play again
      </button>
      <div className="checkered" aria-hidden="true" />
    </div>
  );
}
