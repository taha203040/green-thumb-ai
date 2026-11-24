import { Citation, sampleCitations } from "./mockData";

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000";

export type StreamCallbacks = {
  onToken: (token: string) => void;
  onThought?: (thought: string) => void;
  onDone: (citations: Citation[]) => void;
  onError?: (err: Error) => void;
  signal?: AbortSignal;
};

export type DiagnoseApiResponse = {
  diagnosis: {
    disease: string;
    confidence: string;
  };
};

export async function diagnoseImage(
  file: File,
  signal?: AbortSignal,
): Promise<DiagnoseApiResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE_URL}/diagnose`, {
    method: "POST",
    body: form,
    signal,
  });
  if (!res.ok) throw new Error(`Diagnose failed: ${res.status}`);
  return (await res.json()) as DiagnoseApiResponse;
}

export async function streamChatResponse(
  question: string,
  onToken: (token: string) => void,
  onDone: (citations: Citation[]) => void,
  onThought?: (thought: string) => void,
  onError?: (err: Error) => void,
  signal?: AbortSignal,
  threadId?: string,
) {
  try {
    const res = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, thread_id: threadId }),
      signal,
    });

    if (!res.ok || !res.body) {
      throw new Error(`Request failed: ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    const collectedCitations: Citation[] = [];

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const parts = buffer.split(/\r?\n\r?\n/);
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        for (const rawLine of part.split(/\r?\n/)) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;

          try {
            const evt = JSON.parse(payload) as Record<string, unknown> & {
              type?: string;
              content?: string;
              citations?: Citation[];
              AIMessage?: string;
            };

            // AI thoughts can arrive as { AIMessage: "..." } or
            // { type: "thought" | "thinking" | "ai_message", content: "..." }
            const thoughtText =
              typeof evt.AIMessage === "string"
                ? evt.AIMessage
                : evt.type === "thought" ||
                    evt.type === "thinking" ||
                    evt.type === "ai_message" ||
                    evt.type === "AIMessage"
                  ? evt.content
                  : undefined;

            if (thoughtText) {
              onThought?.(thoughtText);
              continue;
            }

            if (evt.type === "token" && evt.content) {
              onToken(evt.content);
            } else if (evt.type === "citations" && evt.citations) {
              collectedCitations.push(...evt.citations);
            }
          } catch {
            // ignore malformed line
          }
        }
      }
    }

    onDone(collectedCitations.length ? collectedCitations : sampleCitations.slice(0, 2));
  } catch (err) {
    if ((err as Error).name === "AbortError") return;
    onError?.(err as Error);
    onDone([]);
  }
}
