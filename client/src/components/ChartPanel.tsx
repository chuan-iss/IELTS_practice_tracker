import * as echarts from "echarts";
import { useEffect, useRef } from "react";

interface ChartPanelProps {
  title: string;
  option: echarts.EChartsOption;
}

export default function ChartPanel({ title, option }: ChartPanelProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = echarts.init(ref.current);
    chart.setOption(option);
    const resize = () => chart.resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      chart.dispose();
    };
  }, [option]);

  return (
    <section className="panel raisedPanel">
      {title && <h2>{title}</h2>}
      <div className="chart" ref={ref} />
    </section>
  );
}
