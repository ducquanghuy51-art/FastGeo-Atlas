import { AlertCircle, CheckCircle2, Clock, Loader2, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { runInSandbox, type SandboxRunResult } from '../../runtime/workerRunner';

interface JsLiveRunnerProps {
  packageId: string;
  code: string;
  isInternal?: boolean;
  isType?: boolean;
}

type PreviewTab = 'svg' | 'canvas' | 'metrics' | 'table' | 'swatches' | 'json';

export function JsLiveRunner({
  packageId,
  code,
  isInternal = false,
  isType = false,
}: JsLiveRunnerProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SandboxRunResult | null>(null);
  const [activeTab, setActiveTab] = useState<PreviewTab>('json');
  const [runNonce, setRunNonce] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isInternal || isType) {
      setResult(null);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = window.setTimeout(() => {
      runInSandbox(code).then((res) => {
        if (cancelled) return;
        setResult(res);
        setLoading(false);
        if (res.ok) {
          if (res.svg) setActiveTab('svg');
          else if (res.table) setActiveTab('table');
          else if (res.swatches?.length) setActiveTab('swatches');
          else if (res.metrics?.length) setActiveTab('metrics');
          else setActiveTab('json');
        }
      });
    }, runNonce === 0 ? 0 : 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [code, isInternal, isType, runNonce]);

  useEffect(() => {
    if (activeTab !== 'canvas' || !result?.svg || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const blob = new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scale = Math.min(canvas.width / img.width, canvas.height / img.height, 1);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }, [activeTab, result]);

  if (isInternal) {
    return (
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 p-4 text-xs text-neutral-500 dark:text-neutral-400">
        API nội bộ (<code>internal</code>) — không import trực tiếp từ ngoài gói.
      </div>
    );
  }

  if (isType) {
    return (
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 p-4 text-xs text-neutral-500 dark:text-neutral-400">
        Hợp đồng kiểu tĩnh TypeScript (<code>type</code> / <code>interface</code>) — dùng để kiểm tra kiểu tại compile-time, không có giá trị thực thi runtime.
      </div>
    );
  }

  const availableTabs: Array<{ id: PreviewTab; label: string }> = [
    ...(result?.svg ? [{ id: 'svg' as const, label: 'SVG' }] : []),
    ...(result?.svg ? [{ id: 'canvas' as const, label: 'Canvas' }] : []),
    ...(result?.metrics?.length ? [{ id: 'metrics' as const, label: 'Kết quả tính toán' }] : []),
    ...(result?.table ? [{ id: 'table' as const, label: 'Bảng biểu' }] : []),
    ...(result?.swatches?.length ? [{ id: 'swatches' as const, label: 'Bảng màu' }] : []),
    { id: 'json', label: 'Data / JSON' },
  ];

  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-300">
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
          ) : result?.ok ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          )}
          <span>Web Worker Sandbox ({packageId})</span>
          {result && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-neutral-200/70 dark:bg-neutral-800 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
              <Clock className="w-3 h-3" />
              {result.durationMs} ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {result?.ok && (
            <div className="flex flex-wrap items-center rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-0.5">
              {availableTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setRunNonce((n) => n + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
          >
            <Play className="w-3 h-3" />
            <span>Chạy lại</span>
          </button>
        </div>
      </div>

      <div className="p-4">
        {loading && !result ? (
          <div className="text-xs text-neutral-400 flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Đang thực thi trong Web Worker...</span>
          </div>
        ) : result && !result.ok ? (
          <div className="rounded-md border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-3 text-xs font-mono text-rose-700 dark:text-rose-300 space-y-1">
            <div className="font-semibold">
              {result.errorName ?? 'Error'}
              {result.errorCode ? ` [${result.errorCode}]` : ''}
            </div>
            <div>{result.errorMessage}</div>
          </div>
        ) : result?.ok ? (
          <>
            {activeTab === 'svg' && result.svg && (
              <div
                className="flex justify-center overflow-auto p-2 bg-white rounded border border-neutral-100 dark:border-neutral-800"
                dangerouslySetInnerHTML={{ __html: result.svg }}
              />
            )}

            {activeTab === 'canvas' && result.svg && (
              <div className="flex justify-center bg-white rounded border border-neutral-100 dark:border-neutral-800 p-2">
                <canvas ref={canvasRef} width={480} height={320} />
              </div>
            )}

            {activeTab === 'metrics' && result.metrics && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {result.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900/60 px-3 py-2.5"
                  >
                    <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                      {m.label}
                    </div>
                    <div className="mt-1 text-base font-semibold font-mono text-blue-700 dark:text-blue-300 break-all">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'table' && result.table && (
              <div className="overflow-x-auto rounded border border-neutral-200 dark:border-neutral-800">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-neutral-50 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300">
                    <tr>
                      {result.table.headers.map((h, i) => (
                        <th key={i} className="px-3 py-2 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.table.rows.map((row, ri) => (
                      <tr key={ri} className="odd:bg-white even:bg-neutral-50/50 dark:odd:bg-[#111827] dark:even:bg-neutral-900/30">
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800/70 font-mono text-neutral-800 dark:text-neutral-200">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'swatches' && result.swatches && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {result.swatches.map((sw) => (
                  <div
                    key={sw.label}
                    className="flex items-center gap-2.5 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 p-2"
                  >
                    <span
                      className="w-6 h-6 rounded border border-neutral-300 dark:border-neutral-700 shrink-0"
                      style={{ backgroundColor: sw.color }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                        {sw.label}
                      </div>
                      <div className="text-xs font-mono text-neutral-800 dark:text-neutral-200 truncate">
                        {sw.color}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'json' && (
              <pre className="text-xs font-mono text-neutral-800 dark:text-neutral-200 overflow-x-auto max-h-96 leading-relaxed">
                {result.json}
              </pre>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
