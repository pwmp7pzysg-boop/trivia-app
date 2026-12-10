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

function resultEmoji(score: number, total: number): string {
  if (score === total) return "🏆";
  if (score === total - 1) return "🥈";
  if (score >= Math.ceil(total / 2)) return "🏁";
  return "🔧";
}

// Fixed confetti pieces (colour, left position %, delay in seconds).
const CONFETTI = [
  ["#4d9cff", 5, 0], ["#ffc93c", 15, 1.2], ["#a66cff", 25, 0.4], ["#ff8a3d", 35, 2],
  ["#3ddc84", 45, 0.8], ["#ff4fa3", 55, 1.6], ["#4d9cff", 65, 0.2], ["#ffc93c", 75, 1.4],
  ["#a66cff", 85, 0.6], ["#ff8a3d", 95, 1.8], ["#3ddc84", 10, 2.4], ["#ff4fa3", 50, 2.6],
] as const;

// The finish screen: final score, a message, and a Play again button.
export default function ResultView({ score, total, onPlayAgain }: ResultViewProps) {
  const celebrate = score >= Math.ceil(total / 2);

  return (
    <div className="result card-inner">
      {celebrate && (
        <div className="confetti" aria-hidden="true">
          {CONFETTI.map(([color, left, delay], i) => (
            <span
              key={i}
              style={{ background: color, left: `${left}%`, animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      )}

      <div className="flag-row" aria-hidden="true">
        <div className="checkered" />
        <div className="trophy">{resultEmoji(score, total)}</div>
        <div className="checkered" />
      </div>
      <p className="result-label">Chequered flag! Your final score</p>
      <p className="result-score">
        {score} / {total}
      </p>
      <h2 className="result-message">{resultMessage(score, total)}</h2>
      <button type="button" className="primary-button" onClick={onPlayAgain} autoFocus>
        Play again
      </button>
    </div>
  );
}
