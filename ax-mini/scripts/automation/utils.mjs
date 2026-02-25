import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export function nowDate() {
  const d = new Date();
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function nowDateTime() {
  return new Date().toISOString();
}

export function ensureDirFor(filePath) {
  mkdirSync(dirname(filePath), { recursive: true });
}

export function writeText(filePath, content) {
  ensureDirFor(filePath);
  writeFileSync(filePath, content, "utf8");
}

export function readJsonOr(filePath, fallbackValue) {
  try {
    const raw = readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function safeRead(filePath, fallback = "") {
  try {
    return readFileSync(filePath, "utf8");
  } catch {
    return fallback;
  }
}

export function normalizeSteps(steps = []) {
  return steps
    .map((step, idx) => `${idx + 1}. ${String(step).trim()}`)
    .join("\n")
    .trim();
}

export function hashText(text = "") {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash).toString(16);
}
