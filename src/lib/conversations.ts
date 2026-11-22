/**
 * Local conversation model + persistence for the chat UI.
 *
 * These types deliberately do NOT carry citations or attached images — the
 * chat UI no longer displays either. They are kept separate from `mockData.ts`
 * (whose `Citation`/`DiagnosisResult` types remain used by the API client and
 * the Diagnosis page) so the chat layer has no citation surface at all.
 */

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  error?: boolean;
  timestamp: number;
};

export type Conversation = {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
};

const STORAGE_KEY = "agrisense.chat.conversations.v1";
const MAX_CONVERSATIONS = 50;
const MAX_TITLE_LENGTH = 40;

export function clampTitle(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.slice(0, MAX_TITLE_LENGTH);
}

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_CONVERSATIONS) as Conversation[];
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  try {
    const capped = conversations.slice(0, MAX_CONVERSATIONS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(capped));
  } catch {
    // Storage may be full or unavailable (private mode) — non-fatal.
  }
}

export function newConversation(): Conversation {
  return {
    id: crypto.randomUUID(),
    title: "New conversation",
    updatedAt: Date.now(),
    messages: [],
  };
}
