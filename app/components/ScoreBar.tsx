type ScoreBarProps = {
  score: number;
  total: number;
};

// The score strip shown at the top of the page at all times.
export default function ScoreBar({ score, total }: ScoreBarProps) {
  return (
    <header className="score-bar">
      <span className="brand">
        <span className="brand-accent">F1</span> Trivia
      </span>
      <span className="score" aria-live="polite">
        Score: {score} / {total}
      </span>
    </header>
  );
}
