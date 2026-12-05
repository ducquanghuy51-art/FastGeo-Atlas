import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { JsApiItem, JsGroup, JsLibrary, JsMajorGroup } from '../../types/atlas';
import { JsCodeBlock } from '../ui/JsCodeBlock';
import { JsLiveRunner } from '../ui/JsLiveRunner';

interface ApiDetailProps {
  library: JsLibrary;
  majorGroup: JsMajorGroup | undefined;
  group: JsGroup | undefined;
  item: JsApiItem;
  onSelectItem: (itemId: string) => void;
}

export function ApiDetail({
  library,
  majorGroup,
  group,
  item,
  onSelectItem,
}: ApiDetailProps) {
  const [isEditingExample, setIsEditingExample] = useState(false);
  const [liveCode, setLiveCode] = useState(item.exampleCode);

  useEffect(() => {
    setIsEditingExample(false);
    setLiveCode(item.exampleCode);
  }, [item.id, item.exampleCode]);

  const isModified = liveCode !== item.exampleCode;
  const isInternal = majorGroup?.scope === 'internal';

  return (
    <article className="max-w-4xl mx-auto px-6 sm:px-10 py-10 space-y-10">
      <header className="pb-8 border-b border-neutral-200 dark:border-neutral-800 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span>{library.name}</span>
          {majorGroup && (
            <>
              <span aria-hidden="true">·</span>
              <span>{majorGroup.name}</span>
            </>
          )}
          {group && (
            <>
              <span aria-hidden="true">·</span>
              <span>{group.name}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="font-mono text-blue-600 dark:text-blue-400">{item.subpath}</span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-neutral-900 dark:text-white">
            {item.name}
          </h1>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
            {item.kind}
          </span>
        </div>

        <p className="text-base text-neutral-700 dark:text-neutral-200 font-medium">
          {item.title}
        </p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          {item.summary}
        </p>
      </header>

      {/* 1. Định nghĩa */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          1. Định nghĩa API
        </h2>
        <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
          {item.definition}
        </p>
      </section>

      {/* 2. Phụ thuộc & Liên quan */}
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          2. Module &amp; API liên quan
        </h2>

        {item.modules.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {item.modules.map((mod) => (
              <div
                key={mod.name}
                className="px-3.5 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827]"
              >
                <div className="font-mono text-xs font-semibold text-neutral-900 dark:text-white">
                  {mod.name}
                </div>
                <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                  {mod.purpose}
                </div>
              </div>
            ))}
          </div>
        )}

        {item.relatedApis.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {item.relatedApis.map((dep) =>
              dep.targetId ? (
                <button
                  key={dep.name}
                  type="button"
                  onClick={() => onSelectItem(dep.targetId!)}
                  title={dep.note}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] hover:border-blue-500 text-xs font-mono text-blue-600 dark:text-blue-400 transition-colors"
                >
                  <span>{dep.name}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              ) : (
                <span
                  key={dep.name}
                  title={dep.note}
                  className="inline-flex items-center px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-800 text-xs font-mono text-neutral-600 dark:text-neutral-300"
                >
                  {dep.name}
                </span>
              )
            )}
          </div>
        )}
      </section>

      {/* 3. Cú pháp & Tham số */}
      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          3. Cú pháp &amp; Tham số
        </h2>

        <div className="px-4 py-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/50 font-mono text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 overflow-x-auto">
          {item.syntax.signature}
        </div>

        {item.syntax.parameters.length > 0 && (
          <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Tham số</th>
                  <th className="px-4 py-2.5 font-medium">Kiểu</th>
                  <th className="px-4 py-2.5 font-medium">Bắt buộc</th>
                  <th className="px-4 py-2.5 font-medium">Mô tả</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 bg-white dark:bg-[#111827]">
                {item.syntax.parameters.map((param) => (
                  <tr key={param.name}>
                    <td className="px-4 py-2.5 font-mono font-semibold text-neutral-900 dark:text-white">
                      {param.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-blue-600 dark:text-blue-400">
                      {param.type}
                    </td>
                    <td className="px-4 py-2.5 text-neutral-500">
                      {param.required ? 'Có' : 'Tùy chọn'}
                    </td>
                    <td className="px-4 py-2.5 text-neutral-600 dark:text-neutral-300">
                      {param.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. Ví dụ code minh họa */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            4. Ví dụ minh họa
          </h2>
          {isModified && (
            <button
              type="button"
              onClick={() => setLiveCode(item.exampleCode)}
              className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Khôi phục mặc định</span>
            </button>
          )}
        </div>

        <JsCodeBlock
          code={liveCode}
          caption={item.exampleCaption}
          editable={!isInternal}
          isEditing={isEditingExample}
          onToggleEdit={() => setIsEditingExample((prev) => !prev)}
          onChangeCode={setLiveCode}
        />
      </section>

      {/* 5. Kết quả thực thi & Render trực tiếp */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          5. Kết quả thực thi trực tiếp
        </h2>
        <JsLiveRunner
          packageId={library.id}
          code={liveCode}
          isInternal={isInternal}
          isType={item.kind === 'type'}
        />
      </section>
    </article>
  );
}
