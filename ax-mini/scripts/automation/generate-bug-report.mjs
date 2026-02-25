import { nowDate, nowDateTime, normalizeSteps, readJsonOr, writeText } from "./utils.mjs";

const date = nowDate();
const inputPath = process.argv[2] ?? "automation/input/qa-failures.json";
const outputPath = `automation/reports/bug-report-${date}.md`;

const failures = readJsonOr(inputPath, []);
const dedup = new Map();

for (const item of failures) {
  const key = `${item.errorCode ?? "UNKNOWN"}::${item.stackHash ?? "no-stack"}`;
  if (!dedup.has(key)) dedup.set(key, item);
}

const bugs = Array.from(dedup.values()).map((item, idx) => ({
  bugId: `BUG-${date.replaceAll("-", "")}-${String(idx + 1).padStart(3, "0")}`,
  summary: item.summary ?? "요약 없음",
  severity: item.severity ?? "medium",
  reproSteps: normalizeSteps(item.reproSteps ?? ["재현 경로 정보 없음"]),
  expected: item.expected ?? "정상 동작",
  actual: item.actual ?? "실패",
  environment: item.environment ?? "local",
  errorCode: item.errorCode ?? "UNKNOWN",
  attachments: item.attachments ?? []
}));

const lines = [
  "# Bug Report",
  "",
  `- date: ${date}`,
  `- generatedAt: ${nowDateTime()}`,
  `- source: ${inputPath}`,
  `- uniqueBugCount: ${bugs.length}`,
  "",
  "## Bugs",
  ...bugs.flatMap((bug) => [
    `### ${bug.bugId} - ${bug.summary}`,
    `- severity: ${bug.severity}`,
    `- environment: ${bug.environment}`,
    `- errorCode: ${bug.errorCode}`,
    "- reproSteps:",
    bug.reproSteps,
    `- expected: ${bug.expected}`,
    `- actual: ${bug.actual}`,
    `- attachments: ${(bug.attachments || []).join(", ") || "없음"}`,
    ""
  ])
];

writeText(outputPath, lines.join("\n"));
console.log(`generated: ${outputPath}`);
