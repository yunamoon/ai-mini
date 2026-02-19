"use client";

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { parseSseChunkBuffer } from "@/lib/sse/client-parser";
import { captureClientException } from "@/lib/observability/sentry-lite";

type ChatItem = {
  role: "user" | "assistant";
  content: string;
};

type LastRequest = {
  message: string;
  hintLevel: number;
  historyId: string;
};

type MessageSegment =
  | { type: "text"; value: string }
  | { type: "code"; language: string; value: string };

type ConversationHistory = {
  id: string;
  title: string;
  items: ChatItem[];
  updatedAt: number;
  remoteConversationId: string | null;
};

type CodeTokenType = "plain" | "keyword" | "string" | "number" | "comment" | "function";
type CodeToken = { type: CodeTokenType; value: string };

const HINT_LEVEL_OPTIONS = [1, 2, 3, 4, 5] as const;
const MODEL_OPTIONS = ["gpt", "gemini"] as const;
const MAX_AUTO_RETRY = 1;
const MIN_PANEL_PCT = 22;
const MAX_PANEL_PCT = 50;
const UI_STORAGE_KEY = "my-dev-assistant.ui.v1";

const SAMPLE_ASSISTANT_MESSAGE = `예시 답변입니다.
\`\`\`python
print("hello, world")
\`\`\`

\`\`\`js
console.log("hello, world");
\`\`\``;

const JS_KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "break",
  "continue",
  "try",
  "catch",
  "finally",
  "class",
  "new",
  "import",
  "from",
  "export",
  "default",
  "await",
  "async"
]);

const PY_KEYWORDS = new Set([
  "def",
  "return",
  "if",
  "elif",
  "else",
  "for",
  "while",
  "try",
  "except",
  "finally",
  "class",
  "import",
  "from",
  "as",
  "with",
  "lambda",
  "pass",
  "break",
  "continue"
]);

function deriveTitle(items: ChatItem[]): string {
  const firstUser = items.find((item) => item.role === "user");
  if (!firstUser) {
    return "새 대화";
  }
  return firstUser.content.slice(0, 28) || "새 대화";
}

function getNormalizedLanguage(language: string): "js" | "python" | "text" {
  if (["javascript", "js", "ts", "tsx"].includes(language)) {
    return "js";
  }
  if (["python", "py"].includes(language)) {
    return "python";
  }
  return "text";
}

function tokenizeCode(language: "js" | "python", code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;
  const keywordSet = language === "python" ? PY_KEYWORDS : JS_KEYWORDS;

  while (i < code.length) {
    const rest = code.slice(i);

    const commentMatch = language === "python" ? rest.match(/^#.*$/m) : rest.match(/^\/\/.*$/m);
    if (commentMatch && commentMatch.index === 0) {
      tokens.push({ type: "comment", value: commentMatch[0] });
      i += commentMatch[0].length;
      continue;
    }

    const stringMatch = rest.match(/^("([^"\\]|\\.)*"|'([^'\\]|\\.)*')/);
    if (stringMatch) {
      tokens.push({ type: "string", value: stringMatch[0] });
      i += stringMatch[0].length;
      continue;
    }

    const numberMatch = rest.match(/^\b\d+(\.\d+)?\b/);
    if (numberMatch) {
      tokens.push({ type: "number", value: numberMatch[0] });
      i += numberMatch[0].length;
      continue;
    }

    const identMatch = rest.match(/^[A-Za-z_$][A-Za-z0-9_$]*/);
    if (identMatch) {
      const ident = identMatch[0];
      const nextChar = rest.charAt(ident.length);

      if (keywordSet.has(ident)) {
        tokens.push({ type: "keyword", value: ident });
      } else if (nextChar === "(") {
        tokens.push({ type: "function", value: ident });
      } else {
        tokens.push({ type: "plain", value: ident });
      }

      i += ident.length;
      continue;
    }

    tokens.push({ type: "plain", value: code[i] });
    i += 1;
  }

  return tokens;
}

function parseMessageSegments(content: string): MessageSegment[] {
  const regex = /```([a-zA-Z0-9_-]+)?\n([\s\S]*?)```/g;
  const segments: MessageSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const [full, language, code] = match;
    const start = match.index;

    if (start > lastIndex) {
      segments.push({ type: "text", value: content.slice(lastIndex, start) });
    }

    segments.push({
      type: "code",
      language: (language || "text").toLowerCase(),
      value: code.replace(/\n$/, "")
    });

    lastIndex = start + full.length;
  }

  if (lastIndex < content.length) {
    segments.push({ type: "text", value: content.slice(lastIndex) });
  }

  return segments;
}

function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const normalized = getNormalizedLanguage(language);
  const tokens = normalized === "text" ? [{ type: "plain", value }] : tokenizeCode(normalized, value);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="code-block">
      <div className="code-header">
        <span className="code-lang">{language}</span>
        <button className="code-copy" type="button" onClick={onCopy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="code-pre">
        <code>
          {tokens.map((token, idx) => (
            <span key={`${token.type}-${idx}`} className={`tok-${token.type}`}>
              {token.value}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export default function HomePage() {
  const initialHistoryId = useMemo(() => `local-${crypto.randomUUID()}`, []);

  const [authToken, setAuthToken] = useState("");
  const [message, setMessage] = useState("");
  const [hintLevel, setHintLevel] = useState<number>(1);
  const [model, setModel] = useState<(typeof MODEL_OPTIONS)[number]>("gpt");
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [statusText, setStatusText] = useState("준비됨");
  const [errorText, setErrorText] = useState("");
  const [panelWidthPct, setPanelWidthPct] = useState(30);
  const [showHistoryList, setShowHistoryList] = useState(false);

  const [histories, setHistories] = useState<ConversationHistory[]>([
    {
      id: initialHistoryId,
      title: "새 대화",
      items: [{ role: "assistant", content: SAMPLE_ASSISTANT_MESSAGE }],
      updatedAt: Date.now(),
      remoteConversationId: null
    }
  ]);
  const [currentHistoryId, setCurrentHistoryId] = useState(initialHistoryId);

  const historiesRef = useRef(histories);
  const abortRef = useRef<AbortController | null>(null);
  const isResizingRef = useRef(false);

  useEffect(() => {
    historiesRef.current = histories;
  }, [histories]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(UI_STORAGE_KEY);
      if (!raw) {
        return;
      }

      const parsed = JSON.parse(raw) as {
        histories?: ConversationHistory[];
        currentHistoryId?: string;
        hintLevel?: number;
        model?: (typeof MODEL_OPTIONS)[number];
        panelWidthPct?: number;
      };

      if (Array.isArray(parsed.histories) && parsed.histories.length > 0) {
        setHistories(parsed.histories);
      }
      if (parsed.currentHistoryId) {
        setCurrentHistoryId(parsed.currentHistoryId);
      }
      if (typeof parsed.hintLevel === "number") {
        setHintLevel(parsed.hintLevel);
      }
      if (parsed.model && MODEL_OPTIONS.includes(parsed.model)) {
        setModel(parsed.model);
      }
      if (typeof parsed.panelWidthPct === "number") {
        setPanelWidthPct(Math.min(MAX_PANEL_PCT, Math.max(MIN_PANEL_PCT, parsed.panelWidthPct)));
      }
    } catch (error) {
      void captureClientException(error, { feature: "localStorage_load" });
    }
  }, []);

  useEffect(() => {
    const payload = {
      histories,
      currentHistoryId,
      hintLevel,
      model,
      panelWidthPct
    };
    localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(payload));
  }, [histories, currentHistoryId, hintLevel, model, panelWidthPct]);

  useEffect(() => {
    function onWindowError(event: ErrorEvent) {
      void captureClientException(event.error ?? event.message, { source: "window.onerror" });
    }

    function onUnhandledRejection(event: PromiseRejectionEvent) {
      void captureClientException(event.reason, { source: "window.unhandledrejection" });
    }

    window.addEventListener("error", onWindowError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () => {
      window.removeEventListener("error", onWindowError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  const activeHistory = useMemo(
    () => histories.find((history) => history.id === currentHistoryId) ?? histories[0],
    [histories, currentHistoryId]
  );
  const items = activeHistory?.items ?? [];

  const canSubmit = useMemo(() => !!authToken.trim() && !!message.trim() && !isStreaming, [authToken, isStreaming, message]);

  function updateHistory(historyId: string, updater: (history: ConversationHistory) => ConversationHistory) {
    setHistories((prev) => prev.map((history) => (history.id === historyId ? updater(history) : history)));
  }

  useEffect(() => {
    function onMouseMove(event: MouseEvent) {
      if (!isResizingRef.current) {
        return;
      }

      const viewportWidth = window.innerWidth;
      const fromRight = viewportWidth - event.clientX;
      const nextPct = (fromRight / viewportWidth) * 100;
      const clamped = Math.min(MAX_PANEL_PCT, Math.max(MIN_PANEL_PCT, nextPct));
      setPanelWidthPct(clamped);
    }

    function onMouseUp() {
      isResizingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  function startResize() {
    isResizingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  function createNewConversation() {
    const newId = `local-${crypto.randomUUID()}`;
    const next: ConversationHistory = {
      id: newId,
      title: "새 대화",
      items: [],
      updatedAt: Date.now(),
      remoteConversationId: null
    };

    setHistories((prev) => [next, ...prev]);
    setCurrentHistoryId(newId);
    setShowHistoryList(false);
    setMessage("");
    setErrorText("");
    setStatusText("준비됨");
  }

  function appendAssistantPlaceholder(historyId: string) {
    updateHistory(historyId, (history) => ({
      ...history,
      items: [...history.items, { role: "assistant", content: "" }],
      updatedAt: Date.now()
    }));
  }

  function updateLastAssistantContent(historyId: string, content: string, append = false) {
    updateHistory(historyId, (history) => {
      if (history.items.length === 0) {
        return {
          ...history,
          items: [{ role: "assistant", content }],
          updatedAt: Date.now()
        };
      }

      const cloned = [...history.items];
      const last = cloned[cloned.length - 1];

      if (!last || last.role !== "assistant") {
        cloned.push({ role: "assistant", content });
      } else {
        cloned[cloned.length - 1] = {
          role: "assistant",
          content: append ? last.content + content : content
        };
      }

      return {
        ...history,
        items: cloned,
        title: deriveTitle(cloned),
        updatedAt: Date.now()
      };
    });
  }

  async function runChatStream(request: LastRequest, retryCount = 0, appendUser = true) {
    if (appendUser) {
      updateHistory(request.historyId, (history) => {
        const nextItems: ChatItem[] = [...history.items, { role: "user", content: request.message }];
        return {
          ...history,
          items: nextItems,
          title: deriveTitle(nextItems),
          updatedAt: Date.now()
        };
      });
    }

    appendAssistantPlaceholder(request.historyId);
    setErrorText("");
    setIsStreaming(true);
    setStatusText(retryCount > 0 ? `재시도 중... (${retryCount})` : "응답 생성 중...");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const currentHistory = historiesRef.current.find((history) => history.id === request.historyId);
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken.trim()}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          conversationId: currentHistory?.remoteConversationId,
          message: request.message,
          clientMessageId: crypto.randomUUID(),
          metadata: {
            source: "web",
            clientVersion: "local-ui",
            hintLevel: request.hintLevel,
            model
          }
        })
      });

      if (!response.ok || !response.body) {
        const errorBody = await response.text();
        throw new Error(errorBody || `HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const parsed = parseSseChunkBuffer(buffer);
        buffer = parsed.rest;

        for (const event of parsed.events) {
          const data = event.data as {
            conversationId?: string;
            content?: string;
            message?: string;
          };

          if (data.conversationId) {
            updateHistory(request.historyId, (history) => ({
              ...history,
              remoteConversationId: data.conversationId ?? history.remoteConversationId
            }));
          }

          if (event.event === "delta" && typeof data.content === "string") {
            updateLastAssistantContent(request.historyId, data.content, true);
          }

          if (event.event === "final" && typeof data.content === "string") {
            updateLastAssistantContent(request.historyId, data.content);
          }

          if (event.event === "error") {
            const messageFromServer = typeof data.message === "string" ? data.message : "스트리밍 오류가 발생했습니다.";
            updateLastAssistantContent(request.historyId, messageFromServer);
            setErrorText(messageFromServer);
          }
        }
      }

      setStatusText("완료");
    } catch (error) {
      if (controller.signal.aborted) {
        updateLastAssistantContent(request.historyId, "요청이 중단되었습니다.");
        setStatusText("중단됨");
        return;
      }

      const messageText = error instanceof Error ? error.message : "알 수 없는 오류";

      if (retryCount < MAX_AUTO_RETRY) {
        setStatusText("네트워크 오류 - 자동 재시도 중...");
        await new Promise((resolve) => setTimeout(resolve, 600));
        await runChatStream(request, retryCount + 1, false);
        return;
      }

      updateLastAssistantContent(request.historyId, `요청 실패: ${messageText}`);
      setErrorText(messageText);
      setStatusText("오류");
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }

  async function onComposerKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.shiftKey) {
      return;
    }

    e.preventDefault();
    await submitMessage();
  }

  async function submitMessage() {
    if (!canSubmit) {
      return;
    }

    const composedMessage = revealAnswer ? `${message.trim()}\n\n정답 알려줘` : message.trim();

    const request: LastRequest = {
      message: composedMessage,
      hintLevel,
      historyId: currentHistoryId
    };

    setMessage("");
    setRevealAnswer(false);
    setShowHistoryList(false);
    await runChatStream(request);
  }

  async function onComposerSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await submitMessage();
  }

  return (
    <main className="page">
      <header className="app-topbar">
        <div className="app-topbar-left">
          <span className="dot" />
          <strong>Gong-Ground</strong>
          <span className="muted">코딩 실습툴 연동 어시스턴트</span>
        </div>
        <span className="status-pill">상태: {statusText}</span>
      </header>

      <div className="split-shell">
        <section className="host-stage">
          <div className="host-stage-header">
            <strong>실습 화면 영역</strong>
            <span className="muted">(서비스 본문이 위치하는 영역)</span>
          </div>
          <div className="host-stage-body" />
        </section>

        <aside className="chat-dock" style={{ width: `${panelWidthPct}%` }}>
          <button className="resize-handle" type="button" onMouseDown={startResize} aria-label="채팅 패널 크기 조절" />

          <section className="chat-panel">
            <div className="chat-panel-header">
              <div>
                <h3>Assistant</h3>
                <p className="panel-subtitle">{activeHistory?.title ?? "새 대화"}</p>
              </div>
              <button className="button ghost" type="button" onClick={() => setShowHistoryList((prev) => !prev)}>
                {showHistoryList ? "채팅으로" : "뒤로가기"}
              </button>
            </div>

            {showHistoryList ? (
              <div className="history-list-wrap">
                <div className="history-actions">
                  <button className="button primary" type="button" onClick={createNewConversation}>
                    + 새대화
                  </button>
                </div>
                <ul className="history-list">
                  {histories
                    .slice()
                    .sort((a, b) => b.updatedAt - a.updatedAt)
                    .map((history) => (
                      <li key={history.id}>
                        <button
                          className={`history-item ${history.id === currentHistoryId ? "active" : ""}`}
                          type="button"
                          onClick={() => {
                            setCurrentHistoryId(history.id);
                            setShowHistoryList(false);
                          }}
                        >
                          <strong>{history.title}</strong>
                          <span className="muted">{new Date(history.updatedAt).toLocaleString()}</span>
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ) : (
              <>
                <div className="thread">
                  {items.length === 0 && <p className="muted">대화를 시작해보세요.</p>}
                  {items.map((item, idx) => (
                    <article key={`${idx}-${item.role}`} className={`msg ${item.role}`}>
                      <div className="msg-title">{item.role === "user" ? "You" : "Assistant"}</div>
                      {parseMessageSegments(item.content).map((segment, segIdx) =>
                        segment.type === "text" ? (
                          <pre key={`${idx}-t-${segIdx}`} className="msg-content msg-text">
                            {segment.value}
                          </pre>
                        ) : (
                          <CodeBlock key={`${idx}-c-${segIdx}`} language={segment.language} value={segment.value} />
                        )
                      )}
                    </article>
                  ))}
                </div>

                <form className="composer" onSubmit={onComposerSubmit}>
                  <textarea
                    className="textarea"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={onComposerKeyDown}
                    rows={4}
                    placeholder="문제 설명, 현재 풀이, 코드 등을 입력"
                  />

                  <div className="composer-menu">
                    <div className="composer-group">
                      <button className="button ghost" type="button" onClick={createNewConversation}>
                        + 새대화
                      </button>
                    </div>
                    <div className="composer-group">
                      <label className="inline-control">
                        <span className="muted">모델</span>
                        <select className="select" value={model} onChange={(e) => setModel(e.target.value as (typeof MODEL_OPTIONS)[number])}>
                          {MODEL_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              {m.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="inline-control">
                        <span className="muted">힌트</span>
                        <select className="select" value={hintLevel} onChange={(e) => setHintLevel(Number(e.target.value))}>
                          {HINT_LEVEL_OPTIONS.map((level) => (
                            <option key={level} value={level}>
                              L{level}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button
                        className={`button ghost ${revealAnswer ? "active" : ""}`}
                        type="button"
                        onClick={() => setRevealAnswer((prev) => !prev)}
                      >
                        정답보기
                      </button>
                    </div>
                    <div className="composer-group composer-group-end">
                      <span className="composer-hint">Enter 전송 · Shift+Enter 줄바꿈</span>
                      <button className="button primary" type="submit" disabled={!canSubmit}>
                        보내기
                      </button>
                    </div>
                  </div>

                  <label className="auth-row">
                    <span className="muted">Firebase ID Token</span>
                    <input
                      className="input"
                      value={authToken}
                      onChange={(e) => setAuthToken(e.target.value)}
                      placeholder="Bearer 토큰 값만 입력"
                      style={{ width: "100%" }}
                    />
                  </label>

                  {errorText ? <p className="status error">오류: {errorText}</p> : null}
                </form>

                <div className="notice" style={{ marginTop: 8 }}>
                  현재 대화 ID: {activeHistory?.remoteConversationId ?? "(새 대화)"}
                </div>
              </>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
