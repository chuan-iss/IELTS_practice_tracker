export interface PracticeRow {
  id: number;
  module: "Listening" | "Reading";
  book: string;
  test_number: number;
  part: number;
  total_questions: number;
  correct_count: number;
  accuracy: number;
  duration_minutes: number | null;
  notes: string | null;
  practiced_at: string;
  created_at: string;
}

export interface WrongAnswerRow {
  id: number;
  practice_id: number;
  question_no: number;
  question_type: string;
  primary_type: string | null;
  secondary_type: string | null;
}

export interface QuestionTypeRow {
  id: number;
  practice_id: number;
  question_no: number;
  primary_type: string;
  secondary_type: string;
}
