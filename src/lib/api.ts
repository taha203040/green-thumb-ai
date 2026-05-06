import { Citation, sampleCitations } from "./mockData";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000";

export async function streamChatResponse(
  question: string,
  onToken: (token: string) => void,
  onDone: (citations: Citation[]) => void,
  onError?: (err: Error) => void,
  signal?: AbortSignal,
) {
  try {
    const res = await fetch(`${API_BASE_URL}/chat/stream/simple`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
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

      // SSE messages are separated by blank lines
      const parts = buffer.split(/\r?\n\r?\n/);
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        for (const rawLine of part.split(/\r?\n/)) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;

          try {
            const evt = JSON.parse(payload) as {
              type: string;
              content?: string;
              citations?: Citation[];
            };
            if (evt.type === "token" && evt.content) {
              onToken(evt.content);
            } else if (evt.type === "citations" && evt.citations) {
              collectedCitations.push(...evt.citations);
            } else if (evt.type === "done") {
              // handled after loop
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
