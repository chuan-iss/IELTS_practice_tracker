export type ModuleName = "Listening" | "Reading";

export interface QuestionTypeItem {
  questionNo: number;
  questionType: string;
}

export interface TypeAssignment {
  questionNo: number;
  primaryType: string;
  secondaryType: string;
}

export interface WrongAnswer {
  question_no: number;
  question_type: string;
  primary_type?: string | null;
  secondary_type?: string | null;
}

export interface Practice {
  id: number;
  module: ModuleName;
  book: string;
  test_number: number;
  part: number;
  total_questions: number;
  correct_count: number;
  accuracy: number;
  duration_minutes: number | null;
  notes: string;
  practiced_at: string;
  wrongAnswers: WrongAnswer[];
  questionTypes?: TypeAssignment[];
}

export interface ModuleStats {
  module: ModuleName;
  summary: {
    practiceCount: number;
    totalQuestions: number;
    totalWrong: number;
    averageAccuracy: number;
    latestAccuracy: number;
    latestBandScore: number;
  };
  accuracyTrend: Array<{
    id: number;
    date: string;
    label: string;
    accuracy: number;
    correctCount: number;
    totalQuestions: number;
  }>;
  bandTrend: Array<{
    id: number;
    date: string;
    label: string;
    bandScore: number;
    correctCount: number;
    totalQuestions: number;
  }>;
  typeAccuracyStats: Array<{
    type: string;
    accuracy: number;
    correct: number;
    total: number;
    wrong: number;
  }>;
  primaryTypeAccuracyStats: Array<{
    type: string;
    accuracy: number;
    correct: number;
    total: number;
    wrong: number;
  }>;
  secondaryTypeAccuracyStats: Array<{
    type: string;
    accuracy: number;
    correct: number;
    total: number;
    wrong: number;
  }>;
}

export type Stats = Record<ModuleName, ModuleStats>;
