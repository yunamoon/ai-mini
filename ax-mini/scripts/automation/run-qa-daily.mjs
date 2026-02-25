import { safeRead, nowDate, nowDateTime, writeText } from "./utils.mjs";

const date = nowDate();
const outPath = `automation/reports/qa-daily-report.md`;
const prdAcPath = "docs/02_prd/03_acceptance-criteria.md";
const uxAcPath = "docs/05_ux/05_ux-acceptance-criteria.md";

function parseAcIds(markdown) {
  return markdown
    .split("\n")
    .map((line) => line.match(/\[(AC|UX)-[A-Z-0-9]+\]/)?.[0] ?? null)
    .filter(Boolean);
}

const prdAc = parseAcIds(safeRead(prdAcPath));
const uxAc = parseAcIds(safeRead(uxAcPath));
const allAc = [...prdAc, ...uxAc];

const lines = [
  "# QA Daily Report",
  "",
  `- date: ${date}`,
  `- generatedAt: ${nowDateTime()}`,
  "- scope: A-08 QA 테스트 케이스 자동 생성/실행",
  "",
  "## Inputs",
  `- ${prdAcPath}`,
  `- ${uxAcPath}`,
  "",
  "## Coverage Summary",
  `- PRD AC count: ${prdAc.length}`,
  `- UX AC count: ${uxAc.length}`,
  `- total mapped AC count: ${allAc.length}`,
  "",
  "## Checklist",
  ...allAc.map((id) => `- [ ] ${id} 검증 결과 기록 필요`),
  "",
  "## Execution Result",
  "- status: PENDING (수동/자동 실행 결과 연결 필요)",
  "- failedCases: 0",
  "- notes: 실행 파이프라인에 연결되면 PASS/FAIL 자동 집계",
  ""
];

writeText(outPath, lines.join("\n"));
console.log(`generated: ${outPath}`);
