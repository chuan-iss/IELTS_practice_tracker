import { NavLink, Route, Routes } from "react-router-dom";
import { BarChart3, CalendarDays, ChevronLeft, ChevronRight, ClipboardList, History, PenLine } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Dashboard from "./pages/Dashboard";
import PracticeEntry from "./pages/PracticeEntry";
import PracticeHistory from "./pages/PracticeHistory";
import PracticePicker from "./pages/PracticePicker";

const examDateKey = "ielts_exam_date";

function daysUntil(dateText: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateText}T00:00:00`);
  return Math.ceil((target.getTime() - today.getTime()) / 86400000);
}

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [examDate, setExamDate] = useState(() => localStorage.getItem(examDateKey) ?? "");
  const [draftExamDate, setDraftExamDate] = useState(examDate);
  const [showExamDialog, setShowExamDialog] = useState(false);

  useEffect(() => {
    if (!examDate) setShowExamDialog(true);
  }, [examDate]);

  const countdown = useMemo(() => (examDate ? daysUntil(examDate) : null), [examDate]);

  const saveExamDate = () => {
    if (!draftExamDate) return;
    localStorage.setItem(examDateKey, draftExamDate);
    setExamDate(draftExamDate);
    setShowExamDialog(false);
  };

  return (
    <div className={collapsed ? "appShell sidebarCollapsed" : "appShell"}>
      <aside className="sidebar glassPanel">
        <button className="collapseButton" type="button" onClick={() => setCollapsed((value) => !value)} title={collapsed ? "展开" : "收起"}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
        <div className="brand">
          <span className="brandMark">C</span>
          {!collapsed && (
            <div>
              <strong>IELTS Tracker</strong>
              <small>Cambridge practice log</small>
            </div>
          )}
        </div>
        <nav className="nav">
          <NavLink to="/" end title="统计">
            <BarChart3 size={18} />
            <span>统计</span>
          </NavLink>
          <NavLink to="/practice" title="记录练习">
            <PenLine size={18} />
            <span>记录练习</span>
          </NavLink>
          <NavLink to="/history" title="历史">
            <History size={18} />
            <span>历史</span>
          </NavLink>
        </nav>
      </aside>

      <main className="main">
        <header className="topbar layeredSurface glassPanel">
          <div>
            <span className="eyebrow">Cambridge IELTS</span>
            <h1>剑桥雅思练习记录</h1>
            <p>C1-C20 每本 4 套 Test，分别记录 Listening 与 Reading 的练习表现。</p>
          </div>
          <ClipboardList className="topIcon" size={28} />
          <button className="countdownCard" type="button" onClick={() => setShowExamDialog(true)}>
            <CalendarDays size={20} />
            <span>考试倒计时</span>
            <strong>{countdown === null ? "设置日期" : countdown >= 0 ? `${countdown} 天` : "已结束"}</strong>
          </button>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/practice" element={<PracticePicker />} />
          <Route path="/practice/:book/:testNumber/:module" element={<PracticeEntry />} />
          <Route path="/practice/edit/:id" element={<PracticeEntry />} />
          <Route path="/history" element={<PracticeHistory />} />
        </Routes>
      </main>

      {showExamDialog && (
        <div className="modalBackdrop">
          <div className="modalCard glassPanel">
            <h2>设置考试日期</h2>
            <p>首次进入需要设置考试日期，用来显示倒计时。</p>
            <input type="date" value={draftExamDate} onChange={(event) => setDraftExamDate(event.target.value)} />
            <div className="formActions">
              {examDate && <button className="buttonLink" type="button" onClick={() => setShowExamDialog(false)}>取消</button>}
              <button className="primaryButton" type="button" onClick={saveExamDate}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
