# Pre-Deploy Check Report

- date: 2026-02-24
- generatedAt: 2026-02-24T14:33:31.913Z
- result: BLOCKED

## Step Results
- lint: PASS
- unit: PASS
- build: PASS
- e2e: FAIL

## Failure Detail
```text
ment #2: video (video/webm) ──────────────────────────────────────────────────────────────
    test-results/app.e2e-헤더-로고와-날씨-위젯이-표시된다-chromium/video.webm
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/app.e2e-헤더-로고와-날씨-위젯이-표시된다-chromium/error-context.md

  2) [chromium] › e2e/app.e2e.spec.ts:25:5 › 업무 등록 모달로 티켓을 생성하고 칸반에 반영된다 ───────────────────────────

    [31mTest timeout of 30000ms exceeded.[39m

    Error: locator.fill: Test timeout of 30000ms exceeded.
    Call log:
    [2m  - waiting for getByLabel('업무 제목 (필수)')[22m


      27 |
      28 |   await page.getByRole("button", { name: "업무 등록", exact: true }).click();
    > 29 |   await page.getByLabel("업무 제목 (필수)").fill("E2E 업무");
         |                                       ^
      30 |   await page.getByLabel("업무 내용 (Markdown)").fill("- e2e 자동화");
      31 |   await page.getByLabel("상태").selectOption("in_progress");
      32 |   await page.locator("form button[type='submit']").first().click();
        at /Users/moon/Documents/gongdo/ax-mini/e2e/app.e2e.spec.ts:29:39

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/app.e2e-업무-등록-모달로-티켓을-생성하고-칸반에-반영된다-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    attachment #2: video (video/webm) ──────────────────────────────────────────────────────────────
    test-results/app.e2e-업무-등록-모달로-티켓을-생성하고-칸반에-반영된다-chromium/video.webm
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/app.e2e-업무-등록-모달로-티켓을-생성하고-칸반에-반영된다-chromium/error-context.md

  2 failed
    [chromium] › e2e/app.e2e.spec.ts:18:5 › 헤더 로고와 날씨 위젯이 표시된다 ─────────────────────────────────────
    [chromium] › e2e/app.e2e.spec.ts:25:5 › 업무 등록 모달로 티켓을 생성하고 칸반에 반영된다 ────────────────────────────

```
