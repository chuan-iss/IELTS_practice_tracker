import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deletePractice, getPractices } from "../api";
import { ModuleName, Practice } from "../types";

function bandScore(module: ModuleName, correctCount: number, totalQuestions: number) {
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

export default function PracticeHistory() {
  const [items, setItems] = useState<Practice[]>([]);

  const load = async () => setItems(await getPractices());

  useEffect(() => {
    void load();
  }, []);

  const remove = async (id: number) => {
    await deletePractice(id);
    await load();
  };

  if (items.length === 0) {
    return <div className="emptyState">还没有练习记录，先去记录一次吧。</div>;
  }

  return (
    <section className="panel raisedPanel glassPanel">
      <h2>历史记录</h2>
      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>日期</th>
              <th>练习</th>
              <th>雅思分数</th>
              <th>准确率</th>
              <th>错题</th>
              <th>备注</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.practiced_at}</td>
                <td>{item.book} Test {item.test_number} {item.module}</td>
                <td><span className="accuracyPill">{bandScore(item.module, item.correct_count, item.total_questions).toFixed(1)}</span></td>
                <td>{item.accuracy}%</td>
                <td>
                  {item.wrongAnswers.length === 0
                    ? "无"
                    : item.wrongAnswers.map((wrong) => `${wrong.question_no} ${wrong.secondary_type ?? wrong.question_type}`).join("；")}
                </td>
                <td>{item.notes || "-"}</td>
                <td>
                  <div className="rowActions">
                    <Link className="iconButton" to={`/practice/edit/${item.id}`} title="修改">
                      <Pencil size={16} />
                    </Link>
                    <button className="iconButton danger" onClick={() => remove(item.id)} title="删除">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
