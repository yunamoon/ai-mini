import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://api.open-meteo.com/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        current: {
          temperature_2m: 21.5,
          weather_code: 0
        }
      })
    });
  });
});

test("헤더 로고와 날씨 위젯이 표시된다", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByAltText("공도 로고")).toBeVisible();
  await expect(page.getByText("맑음 21.5°C")).toBeVisible();
});

test("업무 등록 모달로 티켓을 생성하고 칸반에 반영된다", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "업무 등록", exact: true }).click();
  await page.getByLabel("업무 제목 (필수)").fill("E2E 업무");
  await page.getByLabel("업무 내용 (Markdown)").fill("- e2e 자동화");
  await page.getByLabel("상태").selectOption("in_progress");
  await page.locator("form button[type='submit']").first().click();

  await expect(page.getByText("E2E 업무")).toBeVisible();
  await expect(page.getByText("🔵 진행중")).toBeVisible();
});
