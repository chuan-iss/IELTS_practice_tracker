import { EChartsOption } from "echarts";
import jsPDF from "jspdf";
import { Download, FileText, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getCsvUrl, getStats } from "../api";
import ChartPanel from "../components/ChartPanel";
import { ModuleName, ModuleStats, Stats } from "../types";

function ModuleDashboard({ data }: { data: ModuleStats }) {
  const [readingLevel, setReadingLevel] = useState<"primary" | "secondary">("secondary");
  const typeStats = data.module === "Reading" && readingLevel === "primary"
    ? data.primaryTypeAccuracyStats
    : data.secondaryTypeAccuracyStats;

  const bandOption = useMemo<EChartsOption>(() => ({
    tooltip: { trigger: "axis" },
    grid: { left: 42, right: 20, top: 30, bottom: 58 },
    xAxis: {
      type: "category",
      data: data.bandTrend.map((item) => item.label),
      axisLabel: { rotate: 24, color: "#555" }
    },
    yAxis: { type: "value", min: 4, max: 9, interval: 0.5, axisLabel: { color: "#555" } },
    series: [
      {
        name: "总分",
        data: data.bandTrend.map((item) => item.bandScore),
        type: "line",
        smooth: false,
        symbolSize: 8,
        lineStyle: { color: "#222", width: 3 },
        itemStyle: { color: "#222" },
        areaStyle: { color: "rgba(0, 0, 0, 0.10)" }
      }
    ]
  }), [data]);

  const typeAccuracyOption = useMemo<EChartsOption>(() => ({
    tooltip: { trigger: "axis" },
    grid: { left: 42, right: 20, top: 30, bottom: 86 },
    xAxis: {
      type: "category",
      data: typeStats.map((item) => item.type),
      axisLabel: { rotate: 30, interval: 0, color: "#555" }
    },
    yAxis: { type: "value", min: 0, max: 100, axisLabel: { formatter: "{value}%", color: "#555" } },
    series: [
      {
        name: "题型正确率",
        data: typeStats.map((item) => item.accuracy),
        type: "bar",
        itemStyle: { color: "#707070", borderRadius: [5, 5, 0, 0] }
      }
    ]
  }), [typeStats]);

  return (
    <section className="moduleBlock">
      <div className="moduleHeader">
        <div>
          <span className="eyebrow">{data.module}</span>
          <h2>{data.module === "Listening" ? "听力统计" : "阅读统计"}</h2>
        </div>
        <span className="scoreBadge">最近总分 {data.summary.latestBandScore || "-"}</span>
      </div>

      <div className="metricGrid">
        <div className="metric raisedPanel">
          <span>练习次数</span>
          <strong>{data.summary.practiceCount}</strong>
        </div>
        <div className="metric raisedPanel">
          <span>平均准确率</span>
          <strong>{data.summary.averageAccuracy}%</strong>
        </div>
        <div className="metric raisedPanel">
          <span>总错题数</span>
          <strong>{data.summary.totalWrong}</strong>
        </div>
        <div className="metric raisedPanel">
          <span>最近总分</span>
          <strong>{data.summary.latestBandScore || "-"}</strong>
        </div>
      </div>

      <div className="chartGrid twoCharts">
        <ChartPanel title="剑雅真题总分曲线" option={bandOption} />
        <section className="panel raisedPanel">
          <div className="sectionTitle">
            <h2>题型正确率</h2>
            {data.module === "Reading" && (
              <select className="inlineSelect" value={readingLevel} onChange={(event) => setReadingLevel(event.target.value as "primary" | "secondary")}>
                <option value="primary">一级题型</option>
                <option value="secondary">二级细分题型</option>
              </select>
            )}
          </div>
          <ChartPanel title="" option={typeAccuracyOption} />
        </section>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setStats(await getStats());
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const exportPdf = () => {
    if (!stats) return;
    const pdf = new jsPDF();
    pdf.setFontSize(16);
    pdf.text("Cambridge IELTS Practice Report", 14, 18);
    (["Listening", "Reading"] as ModuleName[]).forEach((module, moduleIndex) => {
      const top = 34 + moduleIndex * 66;
      const data = stats[module];
      pdf.setFontSize(12);
      pdf.text(module, 14, top);
      pdf.setFontSize(10);
      pdf.text(`Practice count: ${data.summary.practiceCount}`, 18, top + 10);
      pdf.text(`Average accuracy: ${data.summary.averageAccuracy}%`, 18, top + 18);
      pdf.text(`Latest band score: ${data.summary.latestBandScore || "-"}`, 18, top + 26);
    });
    pdf.save("ielts-practice-report.pdf");
  };

  if (loading) return <div className="emptyState">正在加载统计数据...</div>;
  if (!stats) return <div className="emptyState">暂无统计数据</div>;

  return (
    <div className="pageStack">
      <div className="toolbar">
        <button className="iconButton" onClick={load} title="刷新">
          <RefreshCw size={18} />
        </button>
        <a className="buttonLink" href={getCsvUrl()}>
          <Download size={18} />
          CSV
        </a>
        <button className="primaryButton" onClick={exportPdf}>
          <FileText size={18} />
          PDF
        </button>
      </div>

      <ModuleDashboard data={stats.Listening} />
      <ModuleDashboard data={stats.Reading} />
    </div>
  );
}
