export enum ViewMode {
  CREATE = 'create',
  FLASHCARDS = 'flashcards',
  QUIZ = 'quiz',
  SAVED = 'saved',
  ANALYTICS = 'analytics',
  SUMMARY = 'summary',
}

export interface SrsData {
  stage: number; // Index in an interval array, e.g., 0 for 1 day, 1 for 3 days
  dueDate: string; // ISO string for the next review date
}

export interface Flashcard {
  front: string;
  back: string;
  srs: SrsData;
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'multiple-choice',
  TRUE_FALSE = 'true-false',
  FILL_IN_BLANK = 'fill-in-blank',
  MULTI_SELECT = 'multi-select', // Cumulative questions
}

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // For multiple choice, fill-in-blank distractors
  answer: string | string[]; // string for most, string[] for multi-select
  explanation?: string; // Optional feedback
}

export interface Quiz {
  title: string;
  questions: Question[];
}

export interface QuizAttempt {
  id: string;
  date: string; // ISO string
  score: number; // Number of correct answers
  timeTaken: number; // in seconds
  results: Array<{
    questionId: string;
    isCorrect: boolean;
  }>;
}

export interface Deck {
  id:string;
  title: string;
  flashcards: Flashcard[];
  quiz: Quiz;
  summary: string;
  quizAttempts: QuizAttempt[];
}

// Fix: Add Settings interface for use in SettingsModal.tsx
export interface Settings {
  useOpenRouter: boolean;
  openRouterApiKey: string;
}
