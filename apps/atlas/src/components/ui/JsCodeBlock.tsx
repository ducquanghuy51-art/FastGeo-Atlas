import { Check, Copy, Pencil, Eye } from 'lucide-react';
import { useState } from 'react';
import { tokenizeJsCode } from '../../runtime/codeHighlighter';

interface JsCodeBlockProps {
  code: string;
  caption?: string;
  editable?: boolean;
  isEditing?: boolean;
  onToggleEdit?: () => void;
  onChangeCode?: (value: string) => void;
}

const TOKEN_CLASSES: Record<string, string> = {
  keyword: 'text-purple-600 dark:text-purple-400 font-medium',
  string: 'text-emerald-600 dark:text-emerald-400',
  number: 'text-amber-600 dark:text-amber-400',
  comment: 'text-neutral-400 dark:text-neutral-500 italic',
  identifier: 'text-neutral-800 dark:text-neutral-200',
  plain: 'text-neutral-700 dark:text-neutral-300',
};

export function JsCodeBlock({
  code,
  caption,
  editable = false,
  isEditing = false,
  onToggleEdit,
  onChangeCode,
}: JsCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const tokens = tokenizeJsCode(code);

  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] overflow-hidden">
      <div className="px-4 py-2 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 flex items-center justify-between gap-2">
        <span className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
          {caption ?? 'JavaScript / ESM'}
        </span>
        <div className="flex items-center gap-1.5">
          {editable && onToggleEdit && (
            <button
              type="button"
              onClick={onToggleEdit}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors"
            >
              {isEditing ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Xem highlight</span>
                </>
              ) : (
                <>
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Chỉnh sửa</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isEditing && onChangeCode ? (
        <textarea
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          spellCheck={false}
          rows={Math.max(5, code.split('\n').length + 1)}
          className="w-full p-4 font-mono text-xs sm:text-sm leading-relaxed bg-transparent text-neutral-900 dark:text-neutral-100 focus:outline-none resize-y"
        />
      ) : (
        <pre className="p-4 overflow-x-auto font-mono text-xs sm:text-sm leading-relaxed">
          <code>
            {tokens.map((tok, idx) => (
              <span key={idx} className={TOKEN_CLASSES[tok.type]}>
                {tok.value}
              </span>
            ))}
          </code>
        </pre>
      )}
    </div>
  );
}
