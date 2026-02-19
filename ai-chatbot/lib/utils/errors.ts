import { NextResponse } from "next/server";
import type { ApiErrorBody, ApiErrorCode } from "@/types/api";

export class AppError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;

  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function jsonError(status: number, code: ApiErrorCode, message: string) {
  const payload: ApiErrorBody = { error: { code, message } };
  return NextResponse.json(payload, { status });
}
