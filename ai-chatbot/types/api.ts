export type ApiErrorCode =
  | "AUTH_ERROR"
  | "VALIDATION_ERROR"
  | "INTERNAL_ERROR"
  | "OPENAI_ERROR";

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
  };
};

export type AssistantModel = "gpt" | "gemini";

export type ChatRequest = {
  conversationId?: string | null;
  message: string;
  clientMessageId: string;
  metadata?: {
    source: "web";
    clientVersion?: string;
    hintLevel?: 1 | 2 | 3 | 4 | 5;
    model?: AssistantModel;
  };
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};
