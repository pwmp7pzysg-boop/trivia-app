// Live mode: questions from Open Trivia DB (opentdb.com).
import { LoadError, makeQuestion, type Question, type RawQuestion } from "./question";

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

type ApiResponse = {
  response_code: number;
  results: RawQuestion[];
};

// The text arrives URL-encoded (so quotes don't turn into &quot;): decode it,
// then shuffle the answers.
function toQuestion(result: RawQuestion): Question {
  return makeQuestion({
    question: decodeURIComponent(result.question),
    correct_answer: decodeURIComponent(result.correct_answer),
    incorrect_answers: result.incorrect_answers.map(decodeURIComponent),
  });
}

async function request(attempt: number): Promise<Question[]> {
  const response = await fetch(API_URL);
  const data: ApiResponse | null = response.ok ? await response.json() : null;

  // "Too many requests" can arrive as HTTP status 429 or as response_code 5.
  // Either way: wait a few seconds and try again by ourselves (up to 2 times).
  const tooMany = response.status === 429 || data?.response_code === RATE_LIMITED;
  if (tooMany && attempt < 2) {
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
    return request(attempt + 1);
  }

  if (!data) throw new LoadError("Open Trivia DB failed", String(response.status));
  if (tooMany) throw new LoadError("Still too many requests after waiting", "429");
  if (data.response_code === NO_RESULTS) {
    return []; // the app shows its "empty" face
  }
  if (data.response_code !== 0) {
    throw new LoadError("Open Trivia DB error", `code ${data.response_code}`);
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
