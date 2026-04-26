import { getBandScore, getPracticeLabel, ModuleName } from "./questionTypeLibrary.js";
import { PracticeRow, QuestionTypeRow, WrongAnswerRow } from "./types.js";

interface TypeAccuracyItem {
  type: string;
  accuracy: number;
  correct: number;
  total: number;
  wrong: number;
}

function emptyModuleStats(module: ModuleName) {
  return {
    module,
    summary: {
      practiceCount: 0,
      totalQuestions: 0,
      totalWrong: 0,
      averageAccuracy: 0,
      latestAccuracy: 0,
      latestBandScore: 0
    },
    bandTrend: [] as Array<{
      id: number;
      date: string;
      label: string;
      bandScore: number;
      correctCount: number;
      totalQuestions: number;
    }>,
    typeAccuracyStats: [] as TypeAccuracyItem[],
    primaryTypeAccuracyStats: [] as TypeAccuracyItem[],
    secondaryTypeAccuracyStats: [] as TypeAccuracyItem[]
  };
}

function toTypeStats(typeTotals: Map<string, { total: number; wrong: number }>) {
  return Array.from(typeTotals.entries())
    .map(([type, value]) => {
      const correct = value.total - value.wrong;
      return {
        type,
        accuracy: value.total ? Number(((correct / value.total) * 100).toFixed(1)) : 0,
        correct,
        total: value.total,
        wrong: value.wrong
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
}

function addTotal(map: Map<string, { total: number; wrong: number }>, type: string) {
  const current = map.get(type) ?? { total: 0, wrong: 0 };
  current.total += 1;
  map.set(type, current);
}

function addWrong(map: Map<string, { total: number; wrong: number }>, type: string) {
  const current = map.get(type) ?? { total: 0, wrong: 0 };
  current.wrong += 1;
  map.set(type, current);
}

function buildModuleStats(
  module: ModuleName,
  practices: PracticeRow[],
  wrongAnswers: WrongAnswerRow[],
  questionTypes: QuestionTypeRow[]
) {
  const modulePractices = practices
    .filter((practice) => practice.module === module)
    .sort((a, b) => a.practiced_at.localeCompare(b.practiced_at) || a.id - b.id);
  const ids = new Set(modulePractices.map((practice) => practice.id));
  const moduleWrongAnswers = wrongAnswers.filter((wrong) => ids.has(wrong.practice_id));
  const moduleQuestionTypes = questionTypes.filter((item) => ids.has(item.practice_id));

  const totalQuestions = modulePractices.reduce((sum, item) => sum + item.total_questions, 0);
  const totalCorrect = modulePractices.reduce((sum, item) => sum + item.correct_count, 0);
  const averageAccuracy = totalQuestions ? Number(((totalCorrect / totalQuestions) * 100).toFixed(1)) : 0;
  const latest = modulePractices.at(-1);

  const primaryTotals = new Map<string, { total: number; wrong: number }>();
  const secondaryTotals = new Map<string, { total: number; wrong: number }>();

  for (const item of moduleQuestionTypes) {
    addTotal(primaryTotals, item.primary_type);
    addTotal(secondaryTotals, item.secondary_type);
  }

  for (const wrong of moduleWrongAnswers) {
    if (wrong.primary_type) addWrong(primaryTotals, wrong.primary_type);
    addWrong(secondaryTotals, wrong.secondary_type ?? wrong.question_type);
  }

  const stats = emptyModuleStats(module);
  stats.summary = {
    practiceCount: modulePractices.length,
    totalQuestions,
    totalWrong: moduleWrongAnswers.length,
    averageAccuracy,
    latestAccuracy: latest?.accuracy ?? 0,
    latestBandScore: latest ? getBandScore(latest.module, latest.correct_count, latest.total_questions) : 0
  };

  stats.bandTrend = modulePractices.map((item) => ({
    id: item.id,
    date: item.practiced_at,
    label: getPracticeLabel(item.module, item.book, item.test_number, item.part),
    bandScore: getBandScore(item.module, item.correct_count, item.total_questions),
    correctCount: item.correct_count,
    totalQuestions: item.total_questions
  }));

  stats.primaryTypeAccuracyStats = toTypeStats(primaryTotals);
  stats.secondaryTypeAccuracyStats = toTypeStats(secondaryTotals);
  stats.typeAccuracyStats = module === "Reading" ? stats.secondaryTypeAccuracyStats : stats.primaryTypeAccuracyStats;

  return stats;
}

export function buildStats(practices: PracticeRow[], wrongAnswers: WrongAnswerRow[], questionTypes: QuestionTypeRow[]) {
  return {
    Listening: buildModuleStats("Listening", practices, wrongAnswers, questionTypes),
    Reading: buildModuleStats("Reading", practices, wrongAnswers, questionTypes)
  };
}
