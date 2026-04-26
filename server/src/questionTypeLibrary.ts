export type ModuleName = "Listening" | "Reading";
export type QuestionTypeMap = Record<number, string>;

export function getPartQuestionNumbers(module: ModuleName, part: number): number[] {
  if (part === 0) {
    return Array.from({ length: 40 }, (_, index) => index + 1);
  }

  if (module === "Listening") {
    const start = (part - 1) * 10 + 1;
    return Array.from({ length: 10 }, (_, index) => start + index);
  }

  if (part === 1) return Array.from({ length: 13 }, (_, index) => index + 1);
  if (part === 2) return Array.from({ length: 13 }, (_, index) => index + 14);
  return Array.from({ length: 14 }, (_, index) => index + 27);
}

export function getPracticeLabel(module: ModuleName, book: string, testNumber: number, part: number) {
  return part === 0 ? `${book} T${testNumber} ${module}` : `${book} T${testNumber} ${module} P${part}`;
}

export function getBandScore(module: ModuleName, correctCount: number, totalQuestions: number) {
  const scaled = totalQuestions === 40 ? correctCount : Math.round((correctCount / totalQuestions) * 40);

  if (module === "Listening") {
    if (scaled >= 39) return 9;
    if (scaled >= 37) return 8.5;
    if (scaled >= 35) return 8;
    if (scaled >= 32) return 7.5;
    if (scaled >= 30) return 7;
    if (scaled >= 26) return 6.5;
    if (scaled >= 23) return 6;
    if (scaled >= 18) return 5.5;
    if (scaled >= 16) return 5;
    return 4.5;
  }

  if (scaled >= 39) return 9;
  if (scaled >= 37) return 8.5;
  if (scaled >= 35) return 8;
  if (scaled >= 33) return 7.5;
  if (scaled >= 30) return 7;
  if (scaled >= 27) return 6.5;
  if (scaled >= 23) return 6;
  if (scaled >= 19) return 5.5;
  if (scaled >= 15) return 5;
  return 4.5;
}

export function getMeta() {
  return {
    books: Array.from({ length: 20 }, (_, index) => `C${index + 1}`),
    modules: {
      Listening: {
        parts: [1, 2, 3, 4],
        types: ["填空", "单选", "多选", "匹配", "地图题"]
      },
      Reading: {
        parts: [1, 2, 3],
        primaryTypes: ["填空", "选择", "匹配"],
        secondaryTypes: ["找词填空", "选词填空", "单选题", "多选题", "判断题", "heading", "contain", "人名/地名", "sentence"]
      }
    }
  };
}
