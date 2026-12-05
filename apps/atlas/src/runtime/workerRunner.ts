export interface SandboxMetricItem {
  label: string;
  value: string;
}

export interface SandboxTableData {
  headers: string[];
  rows: string[][];
}

export interface SandboxSwatchItem {
  label: string;
  color: string;
}

export interface SandboxRunResult {
  ok: boolean;
  durationMs: number;
  svg?: string;
  metrics?: SandboxMetricItem[];
  table?: SandboxTableData;
  swatches?: SandboxSwatchItem[];
  json?: string;
  errorCode?: string;
  errorName?: string;
  errorMessage?: string;
}

const DEFAULT_TIMEOUT_MS = 3000;

let activeWorker: Worker | null = null;
let requestCounter = 0;

function getWorker(): Worker {
  if (!activeWorker) {
    activeWorker = new Worker(new URL('./sandboxWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return activeWorker;
}

function resetWorker() {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
}

export function runInSandbox(
  code: string,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<SandboxRunResult> {
  return new Promise((resolve) => {
    const worker = getWorker();
    const id = ++requestCounter;

    const timer = window.setTimeout(() => {
      resetWorker();
      resolve({
        ok: false,
        durationMs: timeoutMs,
        errorName: 'TimeoutError',
        errorMessage: `Thực thi vượt quá ${timeoutMs}ms (đã dừng Worker để bảo vệ trình duyệt).`,
      });
    }, timeoutMs);

    const handleMessage = (event: MessageEvent<SandboxRunResult & { id: number }>) => {
      if (event.data.id !== id) return;
      window.clearTimeout(timer);
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
      resolve(event.data);
    };

    const handleError = (err: ErrorEvent) => {
      window.clearTimeout(timer);
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
      resetWorker();
      resolve({
        ok: false,
        durationMs: 0,
        errorName: 'WorkerError',
        errorMessage: err.message || 'Lỗi không xác định trong Web Worker.',
      });
    };

    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);
    worker.postMessage({ id, code });
  });
}
