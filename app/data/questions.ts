// Backup questions: used only if Open Trivia DB can't be reached
// (see opentdb.ts). Each question needs exactly 4 answers; `correctIndex`
// is the position (0, 1, 2 or 3) of the right answer in the `answers` list.

export type Question = {
  question: string;
  answers: string[];
  correctIndex: number;
};

export const backupQuestions: Question[] = [
  {
    question: "In which year was the first Formula 1 World Championship race held?",
    answers: ["1946", "1950", "1958", "1962"],
    correctIndex: 1,
  },
  {
    question: "Which team has won the most Constructors' Championships?",
    answers: ["McLaren", "Williams", "Mercedes", "Ferrari"],
    correctIndex: 3,
  },
  {
    question: "Which circuit is nicknamed \"The Temple of Speed\"?",
    answers: ["Monza", "Silverstone", "Spa-Francorchamps", "Suzuka"],
    correctIndex: 0,
  },
  {
    question: "How many World Drivers' Championships did Michael Schumacher win?",
    answers: ["5", "6", "7", "8"],
    correctIndex: 2,
  },
  {
    question: "What does a waved blue flag tell a driver?",
    answers: [
      "The race has been stopped",
      "Let a faster car behind you pass",
      "The track is slippery ahead",
      "This is the last lap",
    ],
    correctIndex: 1,
  },
];
