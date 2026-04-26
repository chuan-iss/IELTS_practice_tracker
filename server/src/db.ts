import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..", "..");
const dataDir = path.join(rootDir, "data");
const dbPath = path.join(dataDir, "ielts-tracker.sqlite");
const initSqlPath = path.join(rootDir, "database", "init.sql");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const initSql = fs.readFileSync(initSqlPath, "utf8");
db.exec(initSql);

const practiceColumns = db.prepare("PRAGMA table_info(practices)").all() as Array<{ name: string }>;
if (!practiceColumns.some((column) => column.name === "test_number")) {
  db.exec("ALTER TABLE practices ADD COLUMN test_number INTEGER NOT NULL DEFAULT 1");
}

const wrongAnswerColumns = db.prepare("PRAGMA table_info(wrong_answers)").all() as Array<{ name: string }>;
if (!wrongAnswerColumns.some((column) => column.name === "primary_type")) {
  db.exec("ALTER TABLE wrong_answers ADD COLUMN primary_type TEXT");
}
if (!wrongAnswerColumns.some((column) => column.name === "secondary_type")) {
  db.exec("ALTER TABLE wrong_answers ADD COLUMN secondary_type TEXT");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS practice_question_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    practice_id INTEGER NOT NULL,
    question_no INTEGER NOT NULL,
    primary_type TEXT NOT NULL,
    secondary_type TEXT NOT NULL,
    FOREIGN KEY (practice_id) REFERENCES practices(id) ON DELETE CASCADE,
    UNIQUE (practice_id, question_no)
  );
  CREATE INDEX IF NOT EXISTS idx_practice_question_types_practice ON practice_question_types(practice_id);
`);
