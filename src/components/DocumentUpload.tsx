import { useCallback, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { UploadCloud, X, RotateCcw, Trash2 } from "lucide-react";

import {
  ALLOWED,
  CONCURRENCY,
  MAX_MB,
  TOPICS,
  formatSize,
  uploadIngestFile,
  validateIngestFile,
  type IngestResponse,
  type Topic,
} from "@/lib/ingest";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Status = "pending" | "uploading" | "received" | "duplicate" | "error";

interface Item {
  id: string;
  file: File;
  topic: Topic;
  status: Status;
  progress: number;
  message?: string;
  valid: boolean; // false = rejected client-side, never retried
}

const LABEL: Record<Status, string> = {
  pending: "Ready",
  uploading: "Uploading",
  received: "Received",
  duplicate: "Already uploaded",
  error: "Error",
};

const STATUS_TEXT: Record<Status, string> = {
  pending: "text-muted-foreground",
  uploading: "text-primary",
  received: "text-success",
  duplicate: "text-warning",
  error: "text-destructive",
};

export function DocumentUpload() {
  const [items, setItems] = useState<Item[]>([]);
  const [topic, setTopic] = useState<Topic>("soil");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const patch = useCallback((id: string, changes: Partial<Item>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...changes } : i)));
  }, []);

  const run = useCallback(
    async (list: Item[]) => {
      const queue = [...list];
      const worker = async () => {
        for (let it = queue.shift(); it; it = queue.shift()) {
          patch(it.id, { status: "uploading", progress: 0, message: undefined });
          try {
            const res: IngestResponse = await uploadIngestFile(it.file, it.topic, (p) =>
              patch(it.id, { progress: p }),
            );
            patch(it.id, {
              status: res.duplicate ? "duplicate" : "received",
              progress: 100,
            });
          } catch (e) {
            patch(it.id, {
              status: "error",
              message: e instanceof Error ? e.message : "Upload failed",
            });
          }
        }
      };
      await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker),
      );
    },
    [patch],
  );

  const addFiles = (files: FileList | File[]) => {
    const added = Array.from(files).map((file): Item => {
      const problem = validateIngestFile(file);
      return {
        id: crypto.randomUUID(),
        file,
        topic,
        status: problem ? "error" : "pending",
        progress: 0,
        message: problem ?? undefined,
        valid: problem === null,
      };
    });
    setItems((prev) => [...prev, ...added]);
  };

  const pending = items.filter((i) => i.status === "pending");
  const retryable = items.filter((i) => i.status === "error" && i.valid);
  const busy = items.some((i) => i.status === "uploading");

  const retryFailed = () => {
    // Re-summon as pending then upload: `run` reads fresh state via `patch`.
    retryable.forEach((i) => patch(i.id, { status: "pending", message: undefined }));
    void run(retryable);
  };

  const clearFinished = () =>
    setItems((prev) =>
      prev.filter(
        (i) =>
          i.status === "pending" ||
          i.status === "uploading" ||
          (i.status === "error" && i.valid),
      ),
    );

  const onZoneKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  const received = items.filter((i) => i.status === "received").length;
  const duplicates = items.filter((i) => i.status === "duplicate").length;
  const failed = items.filter((i) => i.status === "error").length;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* Topic selector */}
      <div className="flex items-center gap-3">
        <Label htmlFor="topic" className="text-sm text-muted-foreground">
          Topic for new files
        </Label>
        <Select value={topic} onValueChange={(v) => setTopic(v as Topic)}>
          <SelectTrigger id="topic" className="w-44">
            <SelectValue placeholder="Choose topic" />
          </SelectTrigger>
          <SelectContent>
            {TOPICS.map((t) => (
              <SelectItem key={t} value={t}>
                {t.replace("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Drop zone */}
      <div
        className={cn(
          "flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors",
          dragging
            ? "border-primary bg-primary/10"
            : "border-border hover:border-primary/50 surface",
        )}
        role="button"
        tabIndex={0}
        aria-label="Choose files to upload"
        onClick={() => inputRef.current?.click()}
        onKeyDown={onZoneKey}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <div className="size-12 rounded-xl bg-primary/10 border border-primary/30 grid place-items-center text-primary">
          <UploadCloud className="size-6" />
        </div>
        <strong className="text-foreground">Drop files here</strong>
        <span className="text-sm text-muted-foreground">or click to browse</span>
        <small className="text-xs text-muted-foreground font-mono">
          {ALLOWED.join(" ")} · up to {MAX_MB} MB each
        </small>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={ALLOWED.join(",")}
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = ""; // allow picking the same file again
          }}
        />
      </div>

      {items.length > 0 && (
        <>
          <Card className="divide-y divide-border overflow-hidden">
            <ul className="list-none">
              {items.map((i) => (
                <li key={i.id} className="grid grid-cols-1 sm:grid-cols-[1fr_130px_190px_32px] gap-3 items-center px-4 py-3">
                  <div className="name min-w-0 overflow-hidden" title={i.file.name}>
                    <span className="block truncate text-sm text-foreground">
                      {i.file.name}
                    </span>
                    <small className="text-xs text-muted-foreground">
                      {formatSize(i.file.size)}
                    </small>
                  </div>

                  <Select
                    value={i.topic}
                    disabled={i.status !== "pending"}
                    onValueChange={(v) => patch(i.id, { topic: v as Topic })}
                  >
                    <SelectTrigger aria-label={`Topic for ${i.file.name}`} className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TOPICS.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex flex-col gap-1">
                    {i.status === "uploading" ? (
                      <progress
                        value={i.progress}
                        max={100}
                        aria-label="Upload progress"
                        className="w-full h-2 rounded-full [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:rounded-full"
                      />
                    ) : (
                      <span className={cn("text-xs font-semibold", STATUS_TEXT[i.status])}>
                        {LABEL[i.status]}
                      </span>
                    )}
                    {i.message && (
                      <small className="text-xs text-destructive">{i.message}</small>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Remove ${i.file.name}`}
                    disabled={i.status === "uploading"}
                    onClick={() => setItems((prev) => prev.filter((p) => p.id !== i.id))}
                  >
                    <X className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </Card>

          <div className="flex flex-wrap gap-3 items-center justify-between">
            <span aria-live="polite" className="text-sm text-muted-foreground">
              {received} received · {duplicates} duplicate · {failed} failed ·{" "}
              {pending.length} waiting
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={clearFinished} disabled={busy}>
                <Trash2 className="size-4" />
                Clear finished
              </Button>
              <Button
                variant="outline"
                onClick={retryFailed}
                disabled={busy || retryable.length === 0}
              >
                <RotateCcw className="size-4" />
                Retry failed
              </Button>
              <Button
                onClick={() => void run(pending)}
                disabled={busy || pending.length === 0}
              >
                Upload {pending.length > 0 ? `${pending.length} file(s)` : ""}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
