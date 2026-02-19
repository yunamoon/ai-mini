import OpenAI from "openai";
import { getServerEnv } from "@/lib/utils/env";
import { SYSTEM_PROMPT } from "@/lib/ai/prompt";
import { buildHintLevelInstruction } from "@/lib/ai/hint-policy";
import { HintLevel } from "@/lib/domain/tutor-policy";
import { AssistantModel } from "@/types/api";
import { estimateModelCostUsd, resolveModel } from "@/lib/ai/model-router";

export type StreamAiInput = {
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  hintLevel: HintLevel;
  directAnswerRequested: boolean;
  model: AssistantModel;
};

export type StreamAiCallbacks = {
  onDelta: (content: string) => void;
  onFinal: (content: string, usage: { inputTokens: number; outputTokens: number; totalTokens: number }) => void;
};

type EasyInputMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function streamAiResponse(input: StreamAiInput, callbacks: StreamAiCallbacks) {
  const client = new OpenAI({ apiKey: getServerEnv().OPENAI_API_KEY });
  const hintInstruction = buildHintLevelInstruction(input.hintLevel, input.directAnswerRequested);
  const resolvedModel = resolveModel(input.model);

  const messages: EasyInputMessage[] = [
    {
      role: "system",
      content: `${SYSTEM_PROMPT} ${hintInstruction}`
    },
    ...input.history.map((item) => ({ role: item.role, content: item.content })),
    {
      role: "user",
      content: input.message
    }
  ];

  const stream = await client.responses.stream({
    model: resolvedModel,
    input: messages as unknown as OpenAI.Responses.ResponseInput
  });

  let finalText = "";

  stream.on("response.output_text.delta", (event) => {
    if (event.delta) {
      finalText += event.delta;
      callbacks.onDelta(event.delta);
    }
  });

  const finalResponse = await stream.finalResponse();
  const usage = finalResponse.usage;

  const inputTokens = usage?.input_tokens ?? 0;
  const outputTokens = usage?.output_tokens ?? 0;
  const totalTokens = usage?.total_tokens ?? inputTokens + outputTokens;

  callbacks.onFinal(finalText, {
    inputTokens,
    outputTokens,
    totalTokens
  });

  return {
    model: resolvedModel,
    inputTokens,
    outputTokens,
    totalTokens,
    estimatedCostUsd: estimateModelCostUsd(input.model, inputTokens, outputTokens)
  };
}
