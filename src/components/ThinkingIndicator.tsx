import { AnimatePresence, motion } from "framer-motion";
import { Brain, Sprout } from "lucide-react";

export function ThinkingIndicator({ thoughts }: { thoughts?: string[] }) {
  const hasThoughts = thoughts && thoughts.length > 0;
  return (
    <div className="flex items-start gap-3">
      <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center text-primary shrink-0">
        <Sprout className="size-4" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface border border-border/60 rounded-2xl rounded-tl-sm px-4 py-3 flex flex-col gap-2 max-w-[78%]"
      >
        <div className="flex items-center gap-2">
          <Brain className="size-3.5 text-primary" />
          <span className="text-xs text-muted-foreground">
            {hasThoughts ? "AI thoughts" : "Thinking"}
          </span>
          {!hasThoughts &&
            [0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-1.5 rounded-full bg-primary thinking-dot"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
        </div>

        {hasThoughts && (
          <ul className="space-y-1.5 border-l-2 border-primary/30 pl-3">
            <AnimatePresence initial={false}>
              {thoughts!.map((t, i) => (
                <motion.li
                  key={`${i}-${t.slice(0, 20)}`}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: i === thoughts!.length - 1 ? 1 : 0.6, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-xs text-muted-foreground leading-relaxed"
                >
                  {t}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </motion.div>
    </div>
  );
}

export function MessageSkeleton() {
  return (
    <div className="space-y-2 max-w-[85%]">
      <div className="h-3 w-3/4 rounded shimmer" />
      <div className="h-3 w-full rounded shimmer" />
      <div className="h-3 w-1/2 rounded shimmer" />
    </div>
  );
}
