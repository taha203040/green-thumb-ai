import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { streamChatResponse } from "@/lib/api";
import { clampTitle, type ChatMessage, type Conversation } from "@/lib/conversations";
import { MessageBubble } from "@/components/MessageBubble";
import { ThinkingIndicator } from "@/components/ThinkingIndicator";

const MAX_INPUT_LENGTH = 2000;

type Starter = { group: string; question: string };

const STARTER_GROUPS: Starter[] = [
  { group: "Soil", question: "Best cover crop for clay soil?" },
  { group: "Disease", question: "Yellow spots on tomato leaves — what is it?" },
  { group: "Water", question: "How often should I irrigate corn?" },
  { group: "Yield", question: "How can I raise maize yield per acre?" },
];

export function ChatInterface() {
  // Conversations only exist here once a first message has been sent — the
  // thread id (conversation.id) is generated lazily, never on "New chat".
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingMessages, setPendingMessages] = useState<ChatMessage[]>([]);

  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [thoughts, setThoughts] = useState<string[]>([]);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Guard against concurrent first-message initialization.
  const firstSendInFlight = useRef(false);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  // Messages currently shown: pending (unsent) chat, or the active conversation.
  const activeMessages = useMemo(
    () => (activeConversation ? activeConversation.messages : pendingMessages),
    [activeConversation, pendingMessages],
  );

  const isPending = activeId === null;

  // Auto-scroll on new content.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [activeMessages.length, thinking, streamingId]);

  const updateActive = useCallback(
    (updater: (c: Conversation) => Conversation) => {
      if (activeId === null) return;
      setConversations((prev) => prev.map((c) => (c.id === activeId ? updater(c) : c)));
    },
    [activeId],
  );

  const clearStreaming = useCallback(() => {
    setStreamingId(null);
    setThinking(false);
    setThoughts([]);
  }, []);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    clearStreaming();
  }, [clearStreaming]);

  const runQuery = useCallback(
    (text: string, threadId: string, targetId: string) => {
      setInput("");
      setErrorMessage(null);
      setThoughts([]);
      setThinking(true);
      if (textareaRef.current) textareaRef.current.style.height = "auto";

      const assistantId = crypto.randomUUID();
      const controller = new AbortController();
      abortRef.current = controller;
      let assistantCreated = false;

      const ensureAssistant = () => {
        if (assistantCreated) return;
        assistantCreated = true;
        setStreamingId(assistantId);
        setThinking(false);
        setConversations((prev) =>
          prev.map((c) =>
            c.id !== targetId
              ? c
              : {
                  ...c,
                  messages: [
                    ...c.messages.filter((m) => !(m.role === "assistant" && m.error)),
                    { id: assistantId, role: "assistant", content: "", timestamp: Date.now() },
                  ],
                },
          ),
        );
      };

      streamChatResponse(
        text,
        (token) => {
          ensureAssistant();
          setConversations((prev) =>
            prev.map((c) =>
              c.id !== targetId
                ? c
                : {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === assistantId ? { ...m, content: m.content + token } : m,
                    ),
                  },
            ),
          );
        },
        // onDone — the signature carries citations; the chat UI no longer uses them.
        () => {
          ensureAssistant();
          abortRef.current = null;
          setStreamingId(null);
          setThoughts([]);
        },
        (thought) => {
          setThoughts((prev) => [...prev, thought]);
        },
        (err) => {
          ensureAssistant();
          abortRef.current = null;
          clearStreaming();
          setErrorMessage(err.message || "Something went wrong. Please try again.");
          setConversations((prev) =>
            prev.map((c) =>
              c.id !== targetId
                ? c
                : {
                    ...c,
                    messages: c.messages.map((m) =>
                      m.id === assistantId
                        ? { ...m, content: m.content || "I couldn't answer that.", error: true }
                        : m,
                    ),
                  },
            ),
          );
        },
        controller.signal,
        threadId,
      );
    },
    [],
  );

  const handleSend = useCallback(
    (explicitText?: string) => {
      const raw = explicitText ?? input;
      const text = raw.trim();
      if (!text || streamingId) return;
      if (text.length > MAX_INPUT_LENGTH) return;
      if (firstSendInFlight.current) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        timestamp: Date.now(),
      };

      if (isPending) {
        // Lazy thread creation: the UUID is generated exactly once, here, on
        // the first message — not when "New chat" is clicked.
        firstSendInFlight.current = true;
        const threadId = crypto.randomUUID();
        const conversation: Conversation = {
          id: threadId,
          title: clampTitle(text) || "New conversation",
          updatedAt: Date.now(),
          messages: [userMsg],
        };
        setConversations((prev) => [conversation, ...prev]);
        setActiveId(threadId);
        setPendingMessages([]);
        firstSendInFlight.current = false;
        runQuery(text, threadId, threadId);
        return;
      }

      // Existing conversation: reuse its id as the thread_id.
      if (activeId === null) return;
      updateActive((t) => ({
        ...t,
        messages: [...t.messages, userMsg],
        updatedAt: Date.now(),
      }));
      runQuery(text, activeId, activeId);
    },
    [input, streamingId, isPending, activeId, updateActive, runQuery],
  );

  const retry = useCallback(() => {
    setErrorMessage(null);
    // For a pending chat, the failed first message lives in pendingMessages;
    // recover its text and re-run with the same (already-generated) thread id
    // via the active conversation. For an existing conversation, reuse its id.
    if (activeConversation) {
      const lastUser = [...activeConversation.messages].reverse().find((m) => m.role === "user");
      runQuery(lastUser?.content ?? "", activeConversation.id, activeConversation.id);
      return;
    }
    const lastUser = [...pendingMessages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      handleSend(lastUser.content);
    }
  }, [activeConversation, pendingMessages, runQuery, handleSend]);

  const newChat = useCallback(() => {
    // Enter a pending conversation: clear UI, no UUID, no API call, no sidebar
    // entry. If already pending, do nothing.
    if (activeId === null && pendingMessages.length === 0) {
      setDrawerOpen(false);
      return;
    }
    setActiveId(null);
    setPendingMessages([]);
    setInput("");
    setErrorMessage(null);
    setThoughts([]);
    setStreamingId(null);
    // Abort any in-flight stream when starting fresh.
    abortRef.current?.abort();
    abortRef.current = null;
    setDrawerOpen(false);
  }, [activeId, pendingMessages.length]);

  const deleteConversation = useCallback(
    (id: string) => {
      setConfirmDeleteId(null);
      const remaining = conversations.filter((c) => c.id !== id);
      if (id === activeId) {
        if (remaining.length > 0) {
          setConversations(remaining);
          setActiveId(remaining[0].id);
        } else {
          setConversations([]);
          setActiveId(null);
          setPendingMessages([]);
        }
      } else {
        setConversations(remaining);
      }
    },
    [activeId, conversations],
  );

  const startRename = (c: Conversation) => {
    setRenamingId(c.id);
    setRenameValue(c.title);
  };

  const commitRename = () => {
    if (renamingId) {
      const value = clampTitle(renameValue) || "New conversation";
      setConversations((prev) =>
        prev.map((c) => (c.id === renamingId ? { ...c, title: value } : c)),
      );
    }
    setRenamingId(null);
  };

  const onTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const autoGrow = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 6 * 24)}px`;
  }, []);

  const handleInputChange = (v: string) => {
    if (v.length <= MAX_INPUT_LENGTH) setInput(v);
    autoGrow();
  };

  const charCount = input.length;
  const nearLimit = charCount >= MAX_INPUT_LENGTH - 200;

  const historyList = (
    <div className="flex flex-col h-full">
      <div className="p-4">
        <Button onClick={newChat} className="w-full justify-start gap-2" variant="outline">
          <Plus className="size-4" /> New chat
        </Button>
      </div>
      <div className="px-3 text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
        Recent
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {conversations.map((t) => (
          <div
            key={t.id}
            className={cn(
              "group flex items-center rounded-lg transition-colors text-sm",
              t.id === activeId
                ? "bg-sidebar-accent text-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
            )}
          >
            <button
              type="button"
              onClick={() => {
                setActiveId(t.id);
                setDrawerOpen(false);
              }}
              className="flex-1 min-w-0 text-left px-3 py-2.5"
            >
              {renamingId === t.id ? (
                <input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitRename();
                    if (e.key === "Escape") setRenamingId(null);
                  }}
                  className="w-full bg-transparent outline-none border-b border-primary text-foreground text-sm"
                  aria-label="Rename conversation"
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <div className="font-medium truncate">{t.title}</div>
              )}
              <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                {t.messages.length
                  ? `${t.messages.length} message${t.messages.length > 1 ? "s" : ""}`
                  : "No messages yet"}
              </div>
            </button>
            <div className="flex items-center pr-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7"
                aria-label={`Rename ${t.title}`}
                onClick={() => startRename(t)}
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 text-destructive"
                aria-label={`Delete ${t.title}`}
                onClick={() => setConfirmDeleteId(t.id)}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="h-[calc(100dvh-4rem)] flex relative">
      {/* History — desktop */}
      <div className="w-64 shrink-0 border-r border-border/60 bg-sidebar/40 hidden lg:flex flex-col">
        {historyList}
      </div>

      {/* History — mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-black/50 lg:hidden"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="fixed left-0 top-0 bottom-0 z-40 w-72 bg-sidebar border-r border-border/60 flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between p-3 border-b border-border/60">
                <span className="text-sm font-semibold">Conversations</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label="Close conversation menu"
                  onClick={() => setDrawerOpen(false)}
                >
                  <X className="size-4" />
                </Button>
              </div>
              {historyList}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile drawer toggle */}
        <div className="lg:hidden flex items-center border-b border-border/60 px-3 py-2">
          <Button
            variant="ghost"
            size="icon"
            className="size-9"
            aria-label="Open conversation menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto pb-8">
          <div className="max-w-[820px] mx-auto p-6 space-y-6">
            {activeMessages.length === 0 && (
              <div className="pt-10 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20 mb-4">
                  <Sparkles className="size-3" /> AgriSense assistant
                </div>
                <h2 className="text-3xl font-semibold tracking-tight glow-text">
                  Ask anything about your crops
                </h2>
                <p className="text-muted-foreground mt-2 mb-8">
                  Ask about soil, disease, water, or yield — answers come from your uploaded documents.
                </p>
                <div className="grid sm:grid-cols-2 gap-3 text-left">
                  {STARTER_GROUPS.map((s) => (
                    <button
                      key={s.group}
                      type="button"
                      onClick={() => setInput(s.question)}
                      className="p-4 rounded-xl surface border border-border/60 hover:border-primary/40 transition-colors text-left h-full flex flex-col gap-1"
                    >
                      <span className="text-[11px] uppercase tracking-wider text-primary font-medium">
                        {s.group}
                      </span>
                      <span className="text-sm text-foreground">{s.question}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeMessages.map((m) => (
              <MessageBubble key={m.id} message={m} streaming={m.id === streamingId} />
            ))}

            {errorMessage && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3"
              >
                <span className="text-sm text-destructive">{errorMessage}</span>
                <Button type="button" variant="outline" size="sm" onClick={retry}>
                  Retry
                </Button>
              </div>
            )}

            <AnimatePresence>
              {thinking && <ThinkingIndicator thoughts={thoughts} />}
            </AnimatePresence>
          </div>
        </div>

        {/* Composer */}
        <div className="border-t border-border/60 bg-background/60 backdrop-blur p-4 pb-6">
          <div className="max-w-[820px] mx-auto">
            <div className="flex items-end gap-2 surface border border-border/60 rounded-2xl p-2 focus-within:border-primary/40 focus-within:glow-ring transition-all">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={onTextareaKeyDown}
                rows={1}
                maxLength={MAX_INPUT_LENGTH}
                placeholder="Ask about plant health, disease, soil…"
                aria-label="Message"
                className="flex-1 bg-transparent outline-none resize-none py-2 px-1 text-sm placeholder:text-muted-foreground max-h-36 leading-snug"
              />
              {streamingId ? (
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={stopStreaming}
                  className="shrink-0"
                  aria-label="Stop generating"
                >
                  <Square className="size-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!input.trim() || thinking}
                  size="icon"
                  className="shrink-0"
                  aria-label="Send message"
                >
                  <Send className="size-4" />
                </Button>
              )}
            </div>
            <div className="flex items-center justify-between mt-2 px-1">
              <p className="text-[11px] text-muted-foreground">
                {streamingId ? "Generating…" : "Enter to send · Shift+Enter for a new line"}
              </p>
              <span
                className={cn(
                  "text-[11px] tabular-nums",
                  nearLimit ? "text-warning font-medium" : "text-muted-foreground",
                )}
              >
                {charCount}/{MAX_INPUT_LENGTH}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground text-center mt-3 px-4 leading-relaxed">
              Answers come from your uploaded documents and can be wrong. Verify before applying
              treatments.
            </p>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      <AnimatePresence>
        {confirmDeleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onClick={() => setConfirmDeleteId(null)}
          >
            <div
              className="surface border border-border/60 rounded-2xl p-6 max-w-sm w-full"
              role="dialog"
              aria-modal="true"
              aria-label="Delete conversation"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold mb-2">Delete conversation?</h3>
              <p className="text-sm text-muted-foreground mb-5">
                This will permanently remove this conversation and its messages.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setConfirmDeleteId(null)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={() => deleteConversation(confirmDeleteId)}>
                  Delete
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
