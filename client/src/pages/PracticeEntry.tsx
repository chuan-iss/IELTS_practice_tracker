import { ArrowLeft, Save } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createPractice, getPractice, updatePractice } from "../api";
import { ModuleName, TypeAssignment } from "../types";

const today = new Date().toISOString().slice(0, 10);
const allQuestions = Array.from({ length: 40 }, (_, index) => index + 1);

const listeningTypes = ["填空", "单选", "多选", "匹配", "地图题"].map((type) => ({
  primaryType: type,
  secondaryType: type
}));

const readingTypes = [
  { primaryType: "填空", secondaryType: "找词填空" },
  { primaryType: "填空", secondaryType: "选词填空" },
  { primaryType: "选择", secondaryType: "单选题" },
  { primaryType: "选择", secondaryType: "多选题" },
  { primaryType: "选择", secondaryType: "判断题" },
  { primaryType: "匹配", secondaryType: "heading" },
  { primaryType: "匹配", secondaryType: "contain" },
  { primaryType: "匹配", secondaryType: "人名/地名" },
  { primaryType: "匹配", secondaryType: "sentence" }
];

function partLabel(questionNo: number) {
  if (questionNo <= 10) return "P1";
  if (questionNo <= 20) return "P2";
  if (questionNo <= 30) return "P3";
  return "P4";
}

export default function PracticeEntry() {
  const params = useParams();
  const navigate = useNavigate();
  const editId = params.id ? Number(params.id) : null;
  const routeBook = params.book ?? "C20";
  const routeTestNumber = Number(params.testNumber ?? 1);
  const routeModule = (params.module ?? "Listening") as ModuleName;

  const [meta, setMeta] = useState({ book: routeBook, testNumber: routeTestNumber, module: routeModule });
  const [typeAssignments, setTypeAssignments] = useState<Record<number, TypeAssignment>>({});
  const [typeSelection, setTypeSelection] = useState<number[]>([]);
  const [wrongQuestions, setWrongQuestions] = useState<number[]>([]);
  const [durationMinutes, setDurationMinutes] = useState<number | "">("");
  const [practicedAt, setPracticedAt] = useState(today);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editId) return;
    void getPractice(editId).then((practice) => {
      setMeta({ book: practice.book, testNumber: practice.test_number, module: practice.module });
      const nextAssignments: Record<number, TypeAssignment> = {};
      for (const item of practice.questionTypes ?? []) {
        nextAssignments[item.questionNo] = item;
      }
      setTypeAssignments(nextAssignments);
      setWrongQuestions(practice.wrongAnswers.map((item) => item.question_no));
      setDurationMinutes(practice.duration_minutes ?? "");
      setPracticedAt(practice.practiced_at);
      setNotes(practice.notes ?? "");
    });
  }, [editId]);

  const typeOptions = meta.module === "Reading" ? readingTypes : listeningTypes;
  const correctCount = 40 - wrongQuestions.length;
  const accuracy = ((correctCount / 40) * 100).toFixed(1);
  const assignedCount = Object.keys(typeAssignments).length;
  const selectedRangeText = useMemo(() => {
    if (typeSelection.length === 0) return "未选择题号";
    const min = Math.min(...typeSelection);
    const max = Math.max(...typeSelection);
    return min === max ? `第 ${min} 题` : `第 ${min}-${max} 题`;
  }, [typeSelection]);

  const toggleTypeSelection = (questionNo: number) => {
    setTypeSelection((current) =>
      current.includes(questionNo)
        ? current.filter((item) => item !== questionNo)
        : [...current, questionNo].sort((a, b) => a - b)
    );
  };

  const applyType = (primaryType: string, secondaryType: string) => {
    if (typeSelection.length === 0) return;
    const start = Math.min(...typeSelection);
    const end = Math.max(...typeSelection);
    setTypeAssignments((current) => {
      const next = { ...current };
      for (let questionNo = start; questionNo <= end; questionNo += 1) {
        next[questionNo] = { questionNo, primaryType, secondaryType };
      }
      return next;
    });
    setTypeSelection([]);
  };

  const toggleWrongQuestion = (questionNo: number) => {
    setWrongQuestions((current) =>
      current.includes(questionNo)
        ? current.filter((item) => item !== questionNo)
        : [...current, questionNo].sort((a, b) => a - b)
    );
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const assignments = allQuestions.map((questionNo) => typeAssignments[questionNo]).filter(Boolean);
    if (assignments.length !== 40) {
      setError("请先给 1-40 题全部标记题型。");
      return;
    }

    const payload = {
      module: meta.module,
      book: meta.book,
      testNumber: meta.testNumber,
      part: 0,
      typeAssignments: assignments,
      wrongQuestions,
      durationMinutes: durationMinutes === "" ? null : durationMinutes,
      notes,
      practicedAt
    };

    try {
      if (editId) {
        await updatePractice(editId, payload);
      } else {
        await createPractice(payload);
      }
      navigate("/history");
    } catch (err) {
      const apiError = err as { response?: { data?: { message?: string } } };
      setError(apiError.response?.data?.message ?? "保存失败");
    }
  };

  return (
    <form className="pageStack" onSubmit={submit}>
      <section className="panel raisedPanel">
        <div className="entryHeader">
          <Link className="buttonLink" to={editId ? "/history" : "/practice"}>
            <ArrowLeft size={18} />
            返回
          </Link>
          <div>
            <span className="eyebrow">{meta.book} · Test {meta.testNumber}</span>
            <h2>{editId ? "修改记录" : meta.module}</h2>
          </div>
          <span className="scoreBadge">{correctCount}/40 · {accuracy}%</span>
        </div>

        <div className="formGrid compactFormGrid">
          <label>
            日期
            <input type="date" value={practicedAt} onChange={(event) => setPracticedAt(event.target.value)} />
          </label>
          <label>
            用时（分钟）
            <input type="number" min="0" value={durationMinutes} onChange={(event) => setDurationMinutes(event.target.value === "" ? "" : Number(event.target.value))} />
          </label>
        </div>
      </section>

      <section className="panel raisedPanel">
        <div className="sectionTitle">
          <h2>1. 记录题型</h2>
          <span>{assignedCount}/40 · {selectedRangeText}</span>
        </div>

        <div className="typeActionGrid">
          {typeOptions.map((item) => (
            <button
              type="button"
              key={`${item.primaryType}-${item.secondaryType}`}
              className="typeButton"
              onClick={() => applyType(item.primaryType, item.secondaryType)}
            >
              <span>{item.primaryType}</span>
              <strong>{item.secondaryType}</strong>
            </button>
          ))}
        </div>

        <div className="questionGrid typeGrid">
          {allQuestions.map((questionNo) => {
            const assignment = typeAssignments[questionNo];
            return (
              <button
                type="button"
                key={questionNo}
                className={[
                  "questionTile",
                  typeSelection.includes(questionNo) ? "selected" : "",
                  assignment ? "assigned" : ""
                ].join(" ")}
                onClick={() => toggleTypeSelection(questionNo)}
              >
                <strong>{questionNo}</strong>
                <small>{partLabel(questionNo)}</small>
                <span>{assignment?.secondaryType ?? "未标记"}</span>
              </button>
            );
          })}
        </div>
        <p className="hintText">连续题型可点击首尾题号后选择题型，例如点击 1、6，再点“找词填空”，即可标记 1-6。</p>
      </section>

      <section className="panel raisedPanel">
        <div className="sectionTitle">
          <h2>2. 选择错题号</h2>
          <span>错题 {wrongQuestions.length} 题</span>
        </div>
        <div className="questionGrid">
          {allQuestions.map((questionNo) => (
            <button
              type="button"
              key={questionNo}
              className={wrongQuestions.includes(questionNo) ? "questionTile selected" : "questionTile"}
              onClick={() => toggleWrongQuestion(questionNo)}
            >
              <strong>{questionNo}</strong>
              <span>{typeAssignments[questionNo]?.secondaryType ?? "未标记"}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel raisedPanel">
        <h2>备注</h2>
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="例如：判断题定位慢，heading 容易被同义替换干扰" />
        <div className="formActions">
          {error && <span className="errorText">{error}</span>}
          <button className="primaryButton" type="submit">
            <Save size={18} />
            保存
          </button>
        </div>
      </section>
    </form>
  );
}
