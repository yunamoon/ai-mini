import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { nowDate, nowDateTime, writeText } from "./utils.mjs";

const args = new Set(process.argv.slice(2));
const shouldGenerate = args.has("--generate");
const date = nowDate();

const reportsDir = "automation/reports";

function loadDotEnvLocal(filePath = ".env.local") {
  if (!existsSync(filePath)) return;
  const raw = readFileSync(filePath, "utf8");
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadDotEnvLocal();
const dryRun = args.has("--dry-run") || process.env.MAIL_DRY_RUN === "true";

function latestEmailReportPath() {
  const files = readdirSync(reportsDir)
    .filter((name) => /^test-executive-report-\d{4}-\d{2}-\d{2}-email\.md$/.test(name))
    .sort()
    .reverse();
  if (files.length === 0) {
    throw new Error("이메일 보고서 파일이 없습니다. 먼저 automation:test-report를 실행하세요.");
  }
  return path.join(reportsDir, files[0]);
}

function fullReportPathFromEmail(emailReportPath) {
  return emailReportPath.replace(/-email\.md$/, ".md");
}

function parseRecipients(value) {
  return String(value || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`환경변수 누락: ${name}`);
  }
  return value;
}

if (shouldGenerate) {
  try {
    execSync("npm run automation:test-report:no-predeploy", {
      stdio: "pipe",
      encoding: "utf8",
      maxBuffer: 10 * 1024 * 1024
    });
  } catch {
    // 실패 보고서도 전달해야 하므로 생성 실패(exit 1)여도 계속 진행
  }
}

const emailReportPath = latestEmailReportPath();
const reportPath = fullReportPathFromEmail(emailReportPath);
const emailBody = readFileSync(emailReportPath, "utf8");
const reportBody = readFileSync(reportPath, "utf8");

const subjectPrefix = process.env.MAIL_SUBJECT_PREFIX ? `${process.env.MAIL_SUBJECT_PREFIX} ` : "";
const subjectFromFile = emailBody.split("\n")[0] || `[테스트 결과] ${date}`;
const subject = `${subjectPrefix}${subjectFromFile}`.trim();

const from = requiredEnv("MAIL_FROM");
const to = parseRecipients(requiredEnv("MAIL_TO"));

if (to.length === 0) {
  throw new Error("MAIL_TO에 수신자 이메일을 설정하세요.");
}

const dispatchLogPath = `${reportsDir}/test-email-dispatch-${date}.md`;

if (dryRun) {
  const dryRunLog = [
    "# Test Email Dispatch (Dry Run)",
    "",
    `- generatedAt: ${nowDateTime()}`,
    `- from: ${from}`,
    `- to: ${to.join(", ")}`,
    `- subject: ${subject}`,
    `- emailBody: ${emailReportPath}`,
    `- attachment: ${reportPath}`,
    ""
  ];
  writeText(dispatchLogPath, dryRunLog.join("\n"));
  console.log(`dry-run generated: ${dispatchLogPath}`);
  process.exit(0);
}

const smtpHost = requiredEnv("MAIL_SMTP_HOST");
const smtpPort = Number(process.env.MAIL_SMTP_PORT || "587");
const smtpSecure = String(process.env.MAIL_SMTP_SECURE || "false") === "true";
const smtpUser = requiredEnv("MAIL_SMTP_USER");
const smtpPass = requiredEnv("MAIL_SMTP_PASS");
let nodemailer;
try {
  ({ default: nodemailer } = await import("nodemailer"));
} catch {
  throw new Error("nodemailer가 설치되지 않았습니다. `npm install nodemailer` 후 다시 실행하세요.");
}
const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: smtpUser,
    pass: smtpPass
  }
});

const info = await transporter.sendMail({
  from,
  to,
  subject,
  text: emailBody,
  attachments: [
    {
      filename: path.basename(reportPath),
      content: reportBody,
      contentType: "text/markdown"
    }
  ]
});

const log = [
  "# Test Email Dispatch",
  "",
  `- generatedAt: ${nowDateTime()}`,
  `- messageId: ${info.messageId}`,
  `- from: ${from}`,
  `- to: ${to.join(", ")}`,
  `- subject: ${subject}`,
  `- emailBody: ${emailReportPath}`,
  `- attachment: ${reportPath}`,
  ""
];

writeText(dispatchLogPath, log.join("\n"));
console.log(`sent: ${info.messageId}`);
console.log(`dispatch-log: ${dispatchLogPath}`);
