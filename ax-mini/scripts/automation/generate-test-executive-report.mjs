import { execSync } from "node:child_process";
import { nowDate, nowDateTime, writeText } from "./utils.mjs";

const args = new Set(process.argv.slice(2));
const includePredeploy = !args.has("--no-predeploy");
const continueOnFail = true;

const date = nowDate();
const reportPath = `automation/reports/test-executive-report-${date}.md`;
const emailPath = `automation/reports/test-executive-report-${date}-email.md`;

const steps = [
  { key: "lint", title: "코드 문법/규칙 검사", cmd: "npm run lint" },
  { key: "build", title: "배포용 빌드 생성", cmd: "npm run build" },
  { key: "unit", title: "단위 테스트 실행", cmd: "npm run test:unit:run" },
  { key: "e2e", title: "사용자 시나리오(E2E) 테스트", cmd: "npm run test:e2e" },
  ...(includePredeploy
    ? [{ key: "predeploy", title: "배포 전 자동 점검", cmd: "npm run automation:predeploy" }]
    : [])
];

function summarizeBusinessRisk(results) {
  const failed = results.filter((r) => r.status === "FAIL");
  if (failed.length === 0) {
    return "핵심 품질 검증이 통과되어 현재 버전은 배포 진행에 큰 문제가 없습니다.";
  }
  const hasE2EFail = failed.some((r) => r.key === "e2e");
  if (hasE2EFail) {
    return "사용자 화면 동작 검증에 실패가 있어 실제 사용자 사용 중 오류 가능성이 있습니다.";
  }
  return "일부 품질 검증이 실패해 배포 전 추가 확인이 필요합니다.";
}

const results = [];

for (const step of steps) {
  try {
    const stdout = execSync(step.cmd, {
      stdio: "pipe",
      encoding: "utf8",
      maxBuffer: 10 * 1024 * 1024
    });
    results.push({
      ...step,
      status: "PASS",
      output: stdout
    });
  } catch (error) {
    const detail = String(error?.stdout || error?.stderr || error?.message || "");
    results.push({
      ...step,
      status: "FAIL",
      output: detail
    });
    if (!continueOnFail) break;
  }
}

const passCount = results.filter((r) => r.status === "PASS").length;
const failCount = results.filter((r) => r.status === "FAIL").length;
const overall = failCount === 0 ? "정상" : "주의";
const riskSummary = summarizeBusinessRisk(results);

const md = [
  "# 테스트 결과 요약 보고서 (비개발자용)",
  "",
  `- 생성일시: ${nowDateTime()}`,
  `- 전체 상태: ${overall}`,
  `- 통과: ${passCount}건`,
  `- 실패: ${failCount}건`,
  "",
  "## 한눈에 보기",
  `- 결론: ${riskSummary}`,
  "",
  "## 항목별 결과",
  ...results.map((r) => `- ${r.title}: ${r.status}`),
  "",
  "## 실패 항목 상세",
  ...results
    .filter((r) => r.status === "FAIL")
    .flatMap((r) => [
      `### ${r.title}`,
      "```text",
      r.output.slice(-2500),
      "```",
      ""
    ]),
  failCount === 0 ? "- 없음" : "",
  "",
  "## 권장 조치",
  ...(failCount === 0
    ? ["- 현재 기준으로 배포 진행 가능", "- 배포 후 모니터링(에러 로그/성능)을 유지"]
    : ["- 실패 항목 우선 수정", "- 수정 후 `npm run quality:all` 재실행", "- 재실행 통과 후 배포 승인"]),
  ""
];

const email = [
  `[테스트 결과] ${date} 품질 점검 ${overall}`,
  "",
  "안녕하세요,",
  "",
  "오늘 테스트 자동화 결과를 공유드립니다.",
  "",
  `- 전체 상태: ${overall}`,
  `- 통과: ${passCount}건 / 실패: ${failCount}건`,
  `- 결론: ${riskSummary}`,
  "",
  "상세 결과:",
  ...results.map((r) => `- ${r.title}: ${r.status}`),
  "",
  failCount === 0 ? "배포 진행 가능합니다." : "실패 항목 수정 후 재검증이 필요합니다.",
  "",
  `상세 보고서: ${reportPath}`,
  "",
  "감사합니다."
];

writeText(reportPath, md.join("\n"));
writeText(emailPath, email.join("\n"));

console.log(`generated: ${reportPath}`);
console.log(`generated: ${emailPath}`);
console.log(`overall: ${overall}`);
process.exit(failCount === 0 ? 0 : 1);
