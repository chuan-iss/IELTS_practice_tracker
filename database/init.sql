CREATE TABLE IF NOT EXISTS practices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  module TEXT NOT NULL CHECK (module IN ('Listening', 'Reading')),
  book TEXT NOT NULL,
  test_number INTEGER NOT NULL DEFAULT 1,
  part INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  accuracy REAL NOT NULL,
  duration_minutes INTEGER,
  notes TEXT,
  practiced_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wrong_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  practice_id INTEGER NOT NULL,
  question_no INTEGER NOT NULL,
  question_type TEXT NOT NULL,
  primary_type TEXT,
  secondary_type TEXT,
  FOREIGN KEY (practice_id) REFERENCES practices(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS practice_question_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  practice_id INTEGER NOT NULL,
  question_no INTEGER NOT NULL,
  primary_type TEXT NOT NULL,
  secondary_type TEXT NOT NULL,
  FOREIGN KEY (practice_id) REFERENCES practices(id) ON DELETE CASCADE,
  UNIQUE (practice_id, question_no)
);

CREATE INDEX IF NOT EXISTS idx_practices_practiced_at ON practices(practiced_at);
CREATE INDEX IF NOT EXISTS idx_practices_module ON practices(module);
CREATE INDEX IF NOT EXISTS idx_wrong_answers_type ON wrong_answers(question_type);
CREATE INDEX IF NOT EXISTS idx_practice_question_types_practice ON practice_question_types(practice_id);
