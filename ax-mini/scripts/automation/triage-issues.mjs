import { nowDate, nowDateTime, readJsonOr, writeText } from "./utils.mjs";

const date = nowDate();
const inputPath = process.argv[2] ?? "automation/input/issues.json";
const outputPath = `automation/reports/issue-triage-${date}.md`;

const issues = readJsonOr(inputPath, []);

function classifyDomain(text) {
  if (/calendar|날짜|month/i.test(text)) return "calendar";
  if (/task|kanban|업무|ticket/i.test(text)) return "tasks";
  if (/localstorage|persist|storage|저장/i.test(text)) return "storage";
  return "infra";
}

function classifyType(text) {
  if (/perf|slow|latency|성능/i.test(text)) return "perf";
  if (/doc|문서/i.test(text)) return "docs";
  if (/test|테스트/i.test(text)) return "test";
  if (/bug|error|fail|오류/i.test(text)) return "bug";
  return "task";
}

function classifySeverity(text) {
  if (/crash|data loss|배포 차단|사용 불가/i.test(text)) return "critical";
  if (/핵심|major|high|실패/i.test(text)) return "high";
  if (/minor|중간|불편/i.test(text)) return "medium";
  return "low";
}

function ownerByType(type) {
  if (type === "docs") return "docs";
  if (type === "test") return "qa";
  return "dev";
}

const triaged = issues.map((issue, idx) => {
  const text = `${issue.title ?? ""} ${issue.body ?? ""}`;
  const domain = classifyDomain(text);
  const type = classifyType(text);
  const severity = classifySeverity(text);
  return {
    no: idx + 1,
    title: issue.title ?? "(no-title)",
    domain,
    type,
    severity,
    owner: ownerByType(type)
  };
});

const lines = [
  "# Issue Triage Report",
  "",
  `- date: ${date}`,
  `- generatedAt: ${nowDateTime()}`,
  `- source: ${inputPath}`,
  `- issueCount: ${triaged.length}`,
  "",
  "## Results",
  ...triaged.map(
    (r) =>
      `- [#${r.no}] ${r.title} | domain=${r.domain} | type=${r.type} | severity=${r.severity} | owner=${r.owner}`
  ),
  ""
];

writeText(outputPath, lines.join("\n"));
console.log(`generated: ${outputPath}`);
