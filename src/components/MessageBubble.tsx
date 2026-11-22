import { useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy, Sprout, User } from "lucide-react";

import type { ChatMessage } from "@/lib/conversations";
import { Button } from "@/components/ui/button";

function MarkdownContent({ content }: { content: string }) {
  // react-markdown does not render raw HTML by default (no rehype-raw), so
  // user/assistant HTML is shown as text — the intended safe behavior.
  return (
    <div className="prose-chat break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

export function MessageBubble({
  message,
  streaming,
}: {
  message: ChatMessage;
  streaming?: boolean;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable — ignore.
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div
        className={`size-8 rounded-lg grid place-items-center shrink-0 border ${
          isUser
            ? "bg-secondary/40 border-secondary/40 text-foreground"
            : "bg-primary/10 border-primary/20 text-primary"
        }`}
      >
        {isUser ? <User className="size-4" /> : <Sprout className="size-4" />}
      </div>

      <div className={`max-w-[78%] flex flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "surface border border-border/60 rounded-tl-sm"
          }`}
        >
          <MarkdownContent content={message.content} />
          {streaming && (
            <span className="inline-block w-1.5 h-3.5 bg-primary ml-0.5 align-middle animate-pulse" />
          )}
        </div>

        {!isUser && !message.error && !streaming && message.content.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={copy}
            className="h-7 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
            aria-label="Copy answer"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
      </div>
    </motion.div>
  );
}
