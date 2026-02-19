import { estimateModelCostUsd, resolveModel } from "@/lib/ai/model-router";

describe("model-router", () => {
  test("resolves known model keys", () => {
    expect(resolveModel("gpt")).toBeTruthy();
    expect(resolveModel("gemini")).toBeTruthy();
  });

  test("estimates cost by model key", () => {
    const gptCost = estimateModelCostUsd("gpt", 1000, 1000);
    const geminiCost = estimateModelCostUsd("gemini", 1000, 1000);

    expect(gptCost).toBeGreaterThan(geminiCost);
  });
});
