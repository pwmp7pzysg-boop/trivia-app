// AI mode: an AI model on OpenRouter writes 5 questions about any topic.
import { LoadError, makeQuestion, type Question, type RawQuestion } from "./question";

// Both values come from .env.local, which is NOT pushed to GitHub.
// (Next.js only lets the browser see settings whose names start with NEXT_PUBLIC_.)
const API_KEY = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
const MODEL = process.env.NEXT_PUBLIC_OPENROUTER_MODEL;

const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const AMOUNT = 5;
const TIMEOUT_MS = 120_000; // free models can be slow (often 30–60 s); give up after 2 minutes

// The hidden instructions. The player never sees these; they're sent with
// every topic so the model answers in the exact shape the game needs.
export const HIDDEN_INSTRUCTIONS = `You write questions for a trivia quiz game.
The user message is the topic. Write exactly ${AMOUNT} multiple-choice questions about that topic.

Rules:
- Each question has exactly ONE correct answer and exactly THREE wrong answers.
- Wrong answers must be believable but definitely wrong. No "all of the above" or "none of the above".
- Only use facts you are sure are true. Keep each question under 25 words and each answer under 8 words.
- If the topic is unusual or very local, still write your best ${AMOUNT} questions about it or the closest well-known subject.
- Write in the same language as the topic.

Reply with JSON only: no markdown, no code fences, no explanation before or after.
Use exactly this shape:
{"questions":[{"question":"...","correct_answer":"...","incorrect_answers":["...","...","..."]}]}`;

// ---------- Reading the AI's reply (it isn't always clean) ----------

// Finds the JSON inside a reply that may have ```json fences or chatty text around it.
function extractJson(text: string): unknown {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Fall back to the part between the first { or [ and the last } or ].
    const start = cleaned.search(/[[{]/);
    const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

// Keeps only questions that really have a question, 1 right answer and 3
// different wrong answers. Anything broken is dropped instead of crashing.
function toRawQuestions(parsed: unknown): RawQuestion[] {
  const list = Array.isArray(parsed)
    ? parsed
    : (parsed as { questions?: unknown } | null)?.questions;
  if (!Array.isArray(list)) return [];

  const good: RawQuestion[] = [];
  for (const item of list) {
    const q = item as Partial<RawQuestion> | null;
    if (!q || !isText(q.question) || !isText(q.correct_answer)) continue;
    if (!Array.isArray(q.incorrect_answers)) continue;
    const correct = q.correct_answer.trim();
    const wrong = [...new Set(q.incorrect_answers.filter(isText).map((a) => a.trim()))].filter(
      (a) => a !== correct,
    );
    if (wrong.length < 3) continue;
    good.push({ question: q.question.trim(), correct_answer: correct, incorrect_answers: wrong.slice(0, 3) });
  }
  return good.slice(0, AMOUNT);
}

// ---------- Asking OpenRouter ----------

async function request(topic: string): Promise<Question[]> {
  if (!API_KEY) throw new LoadError("No OpenRouter key in .env.local", "no key");
  if (!MODEL) throw new LoadError("No model name in .env.local", "no model");

  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        "X-Title": "trivia-app",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: HIDDEN_INSTRUCTIONS },
          { role: "user", content: topic },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new LoadError("Could not reach OpenRouter", timedOut ? "timeout" : "offline");
  }

  if (!response.ok) {
    throw new LoadError("OpenRouter said no", String(response.status));
  }

  // The reply can still be arriving when the time limit runs out, so reading
  // it can time out too: report that as "timeout", not as an empty reply.
  let data;
  try {
    data = await response.json();
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new LoadError("Could not read the AI's reply", timedOut ? "timeout" : "messy reply");
  }
  const text: unknown = data?.choices?.[0]?.message?.content;
  // Sometimes OpenRouter answers 200 but puts an error inside the reply.
  if (!isText(text)) {
    console.warn("AI reply had no text:", data);
    throw new LoadError("Empty reply from the AI", String(data?.error?.code ?? "empty reply"));
  }

  const questions = toRawQuestions(extractJson(text)).map(makeQuestion);
  if (questions.length === 0) {
    console.warn("AI reply we couldn't read:", text);
    throw new LoadError("The AI's reply wasn't readable", "messy reply");
  }
  return questions;
}

// Shares one request if it is asked for twice at once (React does this in
// development), so one game uses one of your ~50 free requests a day, not two.
let inFlight: { topic: string; promise: Promise<Question[]> } | null = null;

export function fetchAiQuestions(topic: string): Promise<Question[]> {
  if (inFlight?.topic !== topic) {
    const promise = request(topic).finally(() => {
      if (inFlight?.promise === promise) inFlight = null;
    });
    inFlight = { topic, promise };
  }
  return inFlight.promise;
}
