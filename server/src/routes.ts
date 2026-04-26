import { Router } from "express";
import { z } from "zod";
import { db } from "./db.js";
import { buildStats } from "./stats.js";
import { getMeta, getPartQuestionNumbers, ModuleName } from "./questionTypeLibrary.js";
import { PracticeRow, QuestionTypeRow, WrongAnswerRow } from "./types.js";

export const router = Router();

const typeAssignmentSchema = z.object({
  questionNo: z.number().int().min(1).max(40),
  primaryType: z.string().min(1).max(50),
  secondaryType: z.string().min(1).max(50)
});

const practiceSchema = z.object({
  module: z.enum(["Listening", "Reading"]),
  book: z.string().regex(/^C([1-9]|1[0-9]|20)$/),
  testNumber: z.number().int().min(1).max(4),
  part: z.number().int().min(0).max(4).default(0),
  typeAssignments: z.array(typeAssignmentSchema).length(40),
  wrongQuestions: z.array(z.number().int().min(1).max(40)).default([]),
  durationMinutes: z.number().int().min(0).max(600).nullable().optional(),
  notes: z.string().max(1000).optional(),
  practicedAt: z.string().min(8)
});

router.get("/health", (_req, res) => {
  res.json({ ok: true });
});

router.get("/meta", (_req, res) => {
  res.json(getMeta());
});

router.get("/question-types", (req, res) => {
  const module = String(req.query.module || "Listening") as ModuleName;
  const part = Number(req.query.part ?? 0);

  if (!["Listening", "Reading"].includes(module)) {
    return res.status(400).json({ message: "Invalid module" });
  }

  res.json({
    questions: getPartQuestionNumbers(module, part).map((questionNo) => ({
      questionNo,
      questionType: "未标记"
    }))
  });
});

router.get("/practices", (req, res) => {
  const module = req.query.module ? String(req.query.module) : null;
  const rows = module
    ? db.prepare("SELECT * FROM practices WHERE module = ? ORDER BY practiced_at DESC, id DESC").all(module)
    : db.prepare("SELECT * FROM practices ORDER BY practiced_at DESC, id DESC").all();

  const practices = (rows as PracticeRow[]).map((practice) => ({
    ...practice,
    wrongAnswers: db.prepare(`
      SELECT question_no, question_type, primary_type, secondary_type
      FROM wrong_answers
      WHERE practice_id = ?
      ORDER BY question_no ASC
    `).all(practice.id),
    questionTypes: db.prepare(`
      SELECT question_no, primary_type, secondary_type
      FROM practice_question_types
      WHERE practice_id = ?
      ORDER BY question_no ASC
    `).all(practice.id)
  }));

  res.json(practices);
});

router.get("/practices/:id", (req, res) => {
  const id = Number(req.params.id);
  const practice = db.prepare("SELECT * FROM practices WHERE id = ?").get(id) as PracticeRow | undefined;
  if (!practice) {
    return res.status(404).json({ message: "Practice not found" });
  }

  res.json({
    ...practice,
    wrongAnswers: db.prepare(`
      SELECT question_no, question_type, primary_type, secondary_type
      FROM wrong_answers
      WHERE practice_id = ?
      ORDER BY question_no ASC
    `).all(id),
    questionTypes: db.prepare(`
      SELECT question_no AS questionNo, primary_type AS primaryType, secondary_type AS secondaryType
      FROM practice_question_types
      WHERE practice_id = ?
      ORDER BY question_no ASC
    `).all(id)
  });
});

router.post("/practices", (req, res) => {
  const result = practiceSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "Invalid payload", issues: result.error.issues });
  }

  const payload = result.data;
  const allQuestionNumbers = getPartQuestionNumbers(payload.module, 0);
  const assignmentByQuestion = new Map(payload.typeAssignments.map((item) => [item.questionNo, item]));

  const missingAssignments = allQuestionNumbers.filter((questionNo) => !assignmentByQuestion.has(questionNo));
  if (missingAssignments.length > 0) {
    return res.status(400).json({ message: `以下题号还没有记录题型：${missingAssignments.join(", ")}` });
  }

  const uniqueWrongQuestions = [...new Set(payload.wrongQuestions)].sort((a, b) => a - b);
  const totalQuestions = 40;
  const correctCount = totalQuestions - uniqueWrongQuestions.length;
  const accuracy = Number(((correctCount / totalQuestions) * 100).toFixed(1));

  const insertPractice = db.prepare(`
    INSERT INTO practices (module, book, test_number, part, total_questions, correct_count, accuracy, duration_minutes, notes, practiced_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertQuestionType = db.prepare(`
    INSERT INTO practice_question_types (practice_id, question_no, primary_type, secondary_type)
    VALUES (?, ?, ?, ?)
  `);
  const insertWrong = db.prepare(`
    INSERT INTO wrong_answers (practice_id, question_no, question_type, primary_type, secondary_type)
    VALUES (?, ?, ?, ?, ?)
  `);

  const createPractice = db.transaction(() => {
    const info = insertPractice.run(
      payload.module,
      payload.book,
      payload.testNumber,
      0,
      totalQuestions,
      correctCount,
      accuracy,
      payload.durationMinutes ?? null,
      payload.notes ?? "",
      payload.practicedAt
    );

    for (const assignment of payload.typeAssignments) {
      insertQuestionType.run(info.lastInsertRowid, assignment.questionNo, assignment.primaryType, assignment.secondaryType);
    }

    for (const questionNo of uniqueWrongQuestions) {
      const assignment = assignmentByQuestion.get(questionNo);
      if (assignment) {
        insertWrong.run(info.lastInsertRowid, questionNo, assignment.secondaryType, assignment.primaryType, assignment.secondaryType);
      }
    }

    return info.lastInsertRowid;
  });

  const id = createPractice();
  res.status(201).json({ id, totalQuestions, correctCount, accuracy });
});

router.put("/practices/:id", (req, res) => {
  const id = Number(req.params.id);
  const result = practiceSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: "Invalid payload", issues: result.error.issues });
  }

  const existing = db.prepare("SELECT id FROM practices WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ message: "Practice not found" });
  }

  const payload = result.data;
  const allQuestionNumbers = getPartQuestionNumbers(payload.module, 0);
  const assignmentByQuestion = new Map(payload.typeAssignments.map((item) => [item.questionNo, item]));
  const missingAssignments = allQuestionNumbers.filter((questionNo) => !assignmentByQuestion.has(questionNo));
  if (missingAssignments.length > 0) {
    return res.status(400).json({ message: `以下题号还没有记录题型：${missingAssignments.join(", ")}` });
  }

  const uniqueWrongQuestions = [...new Set(payload.wrongQuestions)].sort((a, b) => a - b);
  const totalQuestions = 40;
  const correctCount = totalQuestions - uniqueWrongQuestions.length;
  const accuracy = Number(((correctCount / totalQuestions) * 100).toFixed(1));

  const update = db.transaction(() => {
    db.prepare(`
      UPDATE practices
      SET module = ?, book = ?, test_number = ?, part = ?, total_questions = ?, correct_count = ?,
          accuracy = ?, duration_minutes = ?, notes = ?, practiced_at = ?
      WHERE id = ?
    `).run(
      payload.module,
      payload.book,
      payload.testNumber,
      0,
      totalQuestions,
      correctCount,
      accuracy,
      payload.durationMinutes ?? null,
      payload.notes ?? "",
      payload.practicedAt,
      id
    );

    db.prepare("DELETE FROM practice_question_types WHERE practice_id = ?").run(id);
    db.prepare("DELETE FROM wrong_answers WHERE practice_id = ?").run(id);

    const insertQuestionType = db.prepare(`
      INSERT INTO practice_question_types (practice_id, question_no, primary_type, secondary_type)
      VALUES (?, ?, ?, ?)
    `);
    const insertWrong = db.prepare(`
      INSERT INTO wrong_answers (practice_id, question_no, question_type, primary_type, secondary_type)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const assignment of payload.typeAssignments) {
      insertQuestionType.run(id, assignment.questionNo, assignment.primaryType, assignment.secondaryType);
    }

    for (const questionNo of uniqueWrongQuestions) {
      const assignment = assignmentByQuestion.get(questionNo);
      if (assignment) {
        insertWrong.run(id, questionNo, assignment.secondaryType, assignment.primaryType, assignment.secondaryType);
      }
    }
  });

  update();
  res.json({ id, totalQuestions, correctCount, accuracy });
});

router.delete("/practices/:id", (req, res) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM practices WHERE id = ?").run(id);
  res.status(204).send();
});

router.get("/stats", (_req, res) => {
  const practices = db.prepare("SELECT * FROM practices ORDER BY practiced_at ASC, id ASC").all() as PracticeRow[];
  const wrongAnswers = db.prepare("SELECT * FROM wrong_answers").all() as WrongAnswerRow[];
  const questionTypes = db.prepare("SELECT * FROM practice_question_types").all() as QuestionTypeRow[];
  res.json(buildStats(practices, wrongAnswers, questionTypes));
});

router.get("/export/csv", (_req, res) => {
  const rows = db.prepare(`
    SELECT p.id, p.practiced_at, p.module, p.book, p.test_number, p.part, p.total_questions, p.correct_count, p.accuracy,
           p.duration_minutes, p.notes,
           GROUP_CONCAT(w.question_no || ':' || COALESCE(w.secondary_type, w.question_type), '; ') AS wrong_answers
    FROM practices p
    LEFT JOIN wrong_answers w ON w.practice_id = p.id
    GROUP BY p.id
    ORDER BY p.practiced_at DESC, p.id DESC
  `).all() as Record<string, unknown>[];

  const headers = ["id", "practiced_at", "module", "book", "test_number", "part", "total_questions", "correct_count", "accuracy", "duration_minutes", "notes", "wrong_answers"];
  const escapeCsv = (value: unknown) => `"${String(value ?? "").replaceAll("\"", "\"\"")}"`;
  const csv = [headers.join(","), ...rows.map((row) => headers.map((header) => escapeCsv(row[header])).join(","))].join("\n");

  res.header("Content-Type", "text/csv; charset=utf-8");
  res.attachment("ielts-practice-report.csv");
  res.send(`\uFEFF${csv}`);
});
