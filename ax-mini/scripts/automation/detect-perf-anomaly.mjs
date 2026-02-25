import { nowDate, nowDateTime, readJsonOr, writeText } from "./utils.mjs";

const date = nowDate();
const inputPath = process.argv[2] ?? "automation/input/perf-metrics.json";
const outputPath = `automation/reports/perf-anomaly-${date}.md`;

const payload = readJsonOr(inputPath, {
  baseline: {},
  current: {}
});

const keys = ["calendarClickMs", "createTaskReflectMs", "statusChangeReflectMs"];
const thresholdPct = 20;

const rows = keys.map((key) => {
  const base = Number(payload.baseline?.[key] ?? 0);
  const cur = Number(payload.current?.[key] ?? 0);
  const changePct = base > 0 ? ((cur - base) / base) * 100 : 0;
  return {
    key,
    base,
    cur,
    changePct,
    anomaly: changePct > thresholdPct
  };
});

const lines = [
  "# Performance Anomaly Report",
  "",
  `- date: ${date}`,
  `- generatedAt: ${nowDateTime()}`,
  `- source: ${inputPath}`,
  `- threshold: ${thresholdPct}%`,
  "",
  "## Metrics",
  ...rows.map(
    (r) =>
      `- ${r.key}: baseline=${r.base}ms, current=${r.cur}ms, delta=${r.changePct.toFixed(1)}%, anomaly=${
        r.anomaly ? "YES" : "NO"
      }`
  ),
  "",
  "## Summary",
  `- anomalyCount: ${rows.filter((r) => r.anomaly).length}`,
  `- status: ${rows.some((r) => r.anomaly) ? "WARNING" : "OK"}`,
  ""
];

writeText(outputPath, lines.join("\n"));
console.log(`generated: ${outputPath}`);
