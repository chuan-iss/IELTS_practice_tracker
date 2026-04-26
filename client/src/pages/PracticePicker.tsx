import { CheckSquare } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getPractices } from "../api";
import { ModuleName, Practice } from "../types";

function estimateBand(module: ModuleName, correctCount: number, totalQuestions: number) {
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

function latestFor(practices: Practice[], book: string, testNumber: number, module: ModuleName) {
  return practices.find((item) => item.book === book && item.test_number === testNumber && item.module === module);
}

export default function PracticePicker() {
  const [practices, setPractices] = useState<Practice[]>([]);
  const books = useMemo(() => Array.from({ length: 20 }, (_, index) => `C${20 - index}`), []);

  useEffect(() => {
    void getPractices().then(setPractices);
  }, []);

  return (
    <div className="bookBoard">
      {books.map((book) => (
        <section className="bookPanel" key={book}>
          <header className="bookHeader">
            <span>IELTS</span>
            <span>Academic</span>
            <strong>{book.replace("C", "")}</strong>
          </header>
          <div className="testGrid">
            {[1, 2, 3, 4].map((testNumber) => (
              <article className="testCard" key={`${book}-${testNumber}`}>
                <div className="testTitle">Test {testNumber}</div>
                {(["Listening", "Reading"] as ModuleName[]).map((module) => {
                  const latest = latestFor(practices, book, testNumber, module);
                  const band = latest ? estimateBand(module, latest.correct_count, latest.total_questions) : null;
                  return (
                    <Link className="skillRow" key={module} to={`/practice/${book}/${testNumber}/${module}`}>
                      <span>{module}</span>
                      <span className={latest ? "status done" : "status"}>
                        {latest && <CheckSquare size={15} />}
                        {band ? `${band}分` : "记录"}
                      </span>
                    </Link>
                  );
                })}
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
