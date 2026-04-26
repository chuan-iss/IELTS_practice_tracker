import axios from "axios";
import { ModuleName, Practice, QuestionTypeItem, Stats, TypeAssignment } from "./types";

export const api = axios.create({
  baseURL: "/api"
});

export async function getQuestionTypes(module: ModuleName, book: string, testNumber: number, part: number) {
  const response = await api.get<{ questions: QuestionTypeItem[] }>("/question-types", {
    params: { module, book, testNumber, part }
  });
  return response.data.questions;
}

export async function createPractice(payload: {
  module: ModuleName;
  book: string;
  testNumber: number;
  part: number;
  typeAssignments: TypeAssignment[];
  wrongQuestions: number[];
  durationMinutes: number | null;
  notes: string;
  practicedAt: string;
}) {
  const response = await api.post("/practices", payload);
  return response.data;
}

export async function updatePractice(id: number, payload: {
  module: ModuleName;
  book: string;
  testNumber: number;
  part: number;
  typeAssignments: TypeAssignment[];
  wrongQuestions: number[];
  durationMinutes: number | null;
  notes: string;
  practicedAt: string;
}) {
  const response = await api.put(`/practices/${id}`, payload);
  return response.data;
}

export async function getPractice(id: number) {
  const response = await api.get<Practice>(`/practices/${id}`);
  return response.data;
}

export async function getPractices() {
  const response = await api.get<Practice[]>("/practices");
  return response.data;
}

export async function deletePractice(id: number) {
  await api.delete(`/practices/${id}`);
}

export async function getStats() {
  const response = await api.get<Stats>("/stats");
  return response.data;
}

export function getCsvUrl() {
  return "/api/export/csv";
}
