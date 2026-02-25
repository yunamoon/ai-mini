import { nowDate, nowDateTime, hashText, safeRead, writeText } from "./utils.mjs";

const date = nowDate();
const inputPath = process.argv[2] ?? "automation/input/error.log";
const outputPath = `automation/reports/log-analysis-${date}.md`;

const raw = safeRead(inputPath, "");
const lines = raw.split("\n").filter(Boolean);

const groups = new Map();
for (const line of lines) {
  if (!/error|failed|exception/i.test(line)) continue;
  const code = line.match(/\b[A-Z]{2,}-\d+\b/)?.[0] ?? "UNKNOWN";
  const stackHash = hashText(line.replace(/\d+/g, ""));
  const key = `${code}+${stackHash}`;
  const entry = groups.get(key) ?? { code, stackHash, count: 0, samples: [] };
  entry.count += 1;
  if (entry.samples.length < 2) entry.samples.push(line.slice(0, 200));
  groups.set(key, entry);
}

const top = Array.from(groups.values())
  .sort((a, b) => b.count - a.count)
  .slice(0, 10);

const linesOut = [
  "# Log Analysis Report",
  "",
  `- date: ${date}`,
  `- generatedAt: ${nowDateTime()}`,
  `- source: ${inputPath}`,
  `- analyzedLines: ${lines.length}`,
  `- groupedErrors: ${groups.size}`,
  "",
  "## topGroups",
  ...top.flatMap((g, idx) => [
    `### ${idx + 1}. ${g.code} (${g.count})`,
    `- stackHash: ${g.stackHash}`,
    `- confidence: ${g.count >= 5 ? "High" : g.count >= 2 ? "Medium" : "Low"}`,
    "- samples:",
    ...g.samples.map((s) => `  - ${s}`),
    ""
  ]),
  "## recommendedActions",
  "- 빈도 상위 그룹부터 재현 테스트 추가",
  "- 동일 errorCode 반복 시 회귀 위험 경고 발행",
  "- Critical/High 그룹은 이슈 자동 생성 연동",
  ""
];

writeText(outputPath, linesOut.join("\n"));
console.log(`generated: ${outputPath}`);
