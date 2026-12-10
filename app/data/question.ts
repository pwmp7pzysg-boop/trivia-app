// The question shape the game uses, shared by live mode and AI mode.
// `correctIndex` is the position (0–3) of the right answer in `answers`.
export type Question = {
  question: string;
  answers: string[];
  correctIndex: number;
};

// The shape both sources send us: one right answer, three wrong ones.
export type RawQuestion = {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Mixes the right answer in with the wrong ones, so it lands in a random place.
export function makeQuestion(raw: RawQuestion): Question {
  const answers = shuffle([raw.correct_answer, ...raw.incorrect_answers]);
  return {
    question: raw.question,
    answers,
    correctIndex: answers.indexOf(raw.correct_answer),
  };
}

// An error that remembers a short code (like 401 or 429) to show on screen.
export class LoadError extends Error {
  constructor(
    message: string,
    public code: string,
  ) {
    super(message);
  }
}
