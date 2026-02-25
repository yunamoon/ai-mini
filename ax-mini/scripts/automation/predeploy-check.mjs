import { execSync } from "node:child_process";
import { nowDate, nowDateTime, writeText } from "./utils.mjs";

const date = nowDate();
const outputPath = `automation/reports/pre-deploy-check-${date}.md`;

const steps = [
  { name: "lint", cmd: "npm run lint" },
  { name: "unit", cmd: "npm run test:unit:run" },
  { name: "build", cmd: "npm run build" },
  { name: "e2e", cmd: "npm run test:e2e" }
];

const results = [];

for (const step of steps) {
  try {
    execSync(step.cmd, { stdio: "pipe" });
    results.push({ ...step, status: "PASS", detail: "" });
  } catch (error) {
    const detail = String(error?.stdout || error?.stderr || error?.message || "").slice(-2000);
    results.push({ ...step, status: "FAIL", detail });
    break;
  }
}

const blocked = results.some((r) => r.status === "FAIL");
const lines = [
  "# Pre-Deploy Check Report",
  "",
  `- date: ${date}`,
  `- generatedAt: ${nowDateTime()}`,
  `- result: ${blocked ? "BLOCKED" : "READY"}`,
  "",
  "## Step Results",
  ...results.map((r) => `- ${r.name}: ${r.status}`),
  "",
  ...results
    .filter((r) => r.status === "FAIL")
    .flatMap((r) => ["## Failure Detail", "```text", r.detail || "no detail", "```", ""])
];

writeText(outputPath, lines.join("\n"));
console.log(`generated: ${outputPath}`);
process.exit(blocked ? 1 : 0);
