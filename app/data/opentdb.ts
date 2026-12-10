// One quiz question. `correctIndex` is the position (0–3) of the right
// answer in `answers`.
export type Question = {
  question: string;
  answers: string[];
  correctIndex: number;
};

// Open Trivia DB settings. Change CATEGORY to use another topic.
// Full list: https://opentdb.com/api_category.php  (21 = Sports, 28 = Vehicles)
export const CATEGORY = 21;
export const AMOUNT = 5;

const API_URL =
  `https://opentdb.com/api.php?amount=${AMOUNT}&category=${CATEGORY}` +
  `&type=multiple&encode=url3986`;

// Codes the API sends back in `response_code`:
// 0 = OK, 1 = no questions found, 5 = too many requests (1 per 5 seconds).
const NO_RESULTS = 1;
const RATE_LIMITED = 5;
const WAIT_MS = 5500;

type ApiResult = {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

type ApiResponse = {
  response_code: number;
  results: ApiResult[];
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Turns one API result into our Question shape, with answers in random order.
function toQuestion(result: ApiResult): Question {
  const correct = decodeURIComponent(result.correct_answer);
  const answers = shuffle([correct, ...result.incorrect_answers.map(decodeURIComponent)]);
  return {
    question: decodeURIComponent(result.question),
    answers,
    correctIndex: answers.indexOf(correct),
  };
}

async function request(attempt: number): Promise<Question[]> {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error(`Open Trivia DB replied ${response.status}`);
  const data: ApiResponse = await response.json();

  if (data.response_code === RATE_LIMITED && attempt < 2) {
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
    return request(attempt + 1);
  }
  if (data.response_code === NO_RESULTS) {
    return []; // the app shows its "empty" face
  }
  if (data.response_code !== 0) {
    throw new Error(`Open Trivia DB error code ${data.response_code}`);
  }
  return data.results.map(toQuestion);
}

// Returns the questions, or [] if none came back. Throws if the request fails
// (the app then shows its "error" face).
// Shares one request if it is asked for twice at once (React does this in
// development), so we don't trip the 5-second limit.
let inFlight: Promise<Question[]> | null = null;

export function fetchQuestions(): Promise<Question[]> {
  if (!inFlight) {
    inFlight = request(0).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}
