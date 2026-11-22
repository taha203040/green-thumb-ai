import { API_BASE_URL } from "./api";

export const TOPICS = ["soil", "disease", "water", "crop_health", "yield"] as const;
export type Topic = (typeof TOPICS)[number];

export const ALLOWED = [".txt", ".md", ".pdf", ".docx", ".html", ".htm"];
export const MAX_MB = 20; // keep in sync with MAX_UPLOAD_MB on the backend
export const CONCURRENCY = 3;

export type IngestResponse = {
  doc_id: string;
  filename: string;
  topic: Topic;
  size_bytes: number;
  sha256: string;
  status: string;
  created_at: string;
  duplicate: boolean;
};

export function validateIngestFile(file: File): string | null {
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  if (!ALLOWED.includes(ext)) return `Unsupported type "${ext || "none"}"`;
  if (file.size === 0) return "Empty file";
  if (file.size > MAX_MB * 1024 * 1024) return `Larger than ${MAX_MB} MB`;
  return null;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function httpMessage(status: number, body: string): string {
  let detail = "";
  try {
    const parsed = JSON.parse(body) as { detail?: unknown };
    if (typeof parsed.detail === "string") detail = parsed.detail;
  } catch {
    /* body was not JSON */
  }
  if (status === 413) return `File too large (max ${MAX_MB} MB)`;
  if (status === 415) return detail || "Unsupported file type";
  if (status === 400) return detail || "Invalid file";
  if (status === 422) return "Invalid topic or file";
  return `Server error (${status})`;
}

export function uploadIngestFile(
  file: File,
  topic: Topic,
  onProgress: (percent: number) => void,
): Promise<IngestResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/ingest`);
    xhr.timeout = 120_000;

    xhr.upload.onprogress = (e: ProgressEvent) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status === 200) {
        resolve(JSON.parse(xhr.responseText) as IngestResponse);
      } else {
        reject(new Error(httpMessage(xhr.status, xhr.responseText)));
      }
    };
    xhr.onerror = () => reject(new Error("Cannot reach the server"));
    xhr.ontimeout = () => reject(new Error("Upload timed out"));

    const body = new FormData();
    body.append("file", file);
    body.append("topic", topic);
    xhr.send(body);
  });
}
