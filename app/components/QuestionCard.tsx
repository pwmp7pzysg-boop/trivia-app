type QuestionCardProps = {
  question: string;
  number: number; // 1-based, e.g. 3
  total: number; // e.g. 5
};

// Shows the progress line ("Question 3 of 5") and the question text.
export default function QuestionCard({ question, number, total }: QuestionCardProps) {
  return (
    <div className="question-card">
      <p className="progress">
        Question {number} of {total}
      </p>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${(number / total) * 100}%` }}>
          <span className="progress-car" aria-hidden="true">🏎️</span>
        </div>
      </div>
      <h2 className="question-text">{question}</h2>
    </div>
  );
}
