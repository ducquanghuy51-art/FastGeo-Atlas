import { ChevronRight } from 'lucide-react';
import {
  countLibraryGroups,
  countLibraryItems,
  countMajorGroupItems,
} from '../../data/libraries';
import type { JsApiItem, JsLibrary } from '../../types/atlas';
import { JsCodeBlock } from '../ui/JsCodeBlock';
import { JsLiveRunner } from '../ui/JsLiveRunner';

function pickFeaturedItem(library: JsLibrary): JsApiItem | undefined {
  const publicItems = library.majorGroups
    .filter((mg) => mg.scope === 'public')
    .flatMap((mg) => mg.groups)
    .flatMap((grp) => grp.items);

  const svgItem = publicItems.find((it) =>
    /(renderSvg|SvgDriver|fig\.render|svg:)/.test(it.exampleCode)
  );
  if (svgItem) return svgItem;

  const realItem = publicItems.find(
    (it) =>
      it.kind !== 'type' &&
      it.exampleCode.trim().length > 0 &&
      !/exported:\s*typeof|method:\s*'[^']+',\s*type:\s*typeof/.test(it.exampleCode)
  );
  if (realItem) return realItem;

  return publicItems.find((it) => it.exampleCode.trim().length > 0);
}

interface LibraryOverviewProps {
  libraries: JsLibrary[];
  activeLibrary: JsLibrary;
  onSelectLibrary: (libraryId: string) => void;
  onOpenGroup: (groupId: string) => void;
}

export function LibraryOverview({
  libraries,
  activeLibrary,
  onSelectLibrary,
  onOpenGroup,
}: LibraryOverviewProps) {
  const activeGroupCount = countLibraryGroups(activeLibrary);
  const activeItemCount = countLibraryItems(activeLibrary);
  const featuredItem = pickFeaturedItem(activeLibrary);

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-10 py-12 sm:py-16 space-y-12">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span className="font-medium text-blue-600 dark:text-blue-400">
            Thư viện đang chọn
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">
            {activeLibrary.packageName} v{activeLibrary.version}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 dark:text-white">
          {activeLibrary.name}
        </h1>

        <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-2xl">
          {activeLibrary.description}
        </p>

        <div className="pt-2 flex flex-wrap gap-6 text-sm text-neutral-500 dark:text-neutral-400">
          <div>
            <span className="font-semibold text-neutral-900 dark:text-white">
              {activeLibrary.majorGroups.length}
            </span>{' '}
            nhóm lớn (Public &amp; Internal)
          </div>
          <div>
            <span className="font-semibold text-neutral-900 dark:text-white">
              {activeGroupCount}
            </span>{' '}
            nhóm chuyên đề
          </div>
          <div>
            <span className="font-semibold text-neutral-900 dark:text-white">
              {activeItemCount}
            </span>{' '}
            API / biểu tượng
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Hệ sinh thái JS-Compute Packages
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {libraries.map((lib) => {
            const isCurrent = lib.id === activeLibrary.id;
            return (
              <button
                key={lib.id}
                type="button"
                onClick={() => onSelectLibrary(lib.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isCurrent
                    ? 'border-blue-600/50 bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {lib.name}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-400">
                    v{lib.version}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2">
                  {lib.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
          Nhóm chuyên đề trong {activeLibrary.name}
        </h2>

        <div className="space-y-3">
          {activeLibrary.majorGroups.map((mg) => (
            <div
              key={mg.id}
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {mg.name}
                </h3>
                <span className="text-xs font-mono text-neutral-400">
                  {countMajorGroupItems(mg)} API
                </span>
              </div>
              {mg.groups.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {mg.groups.map((grp) => (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => onOpenGroup(grp.id)}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-neutral-200/80 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 text-left text-xs transition-colors"
                    >
                      <span className="font-medium text-neutral-700 dark:text-neutral-200 truncate">
                        {grp.name}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-400">
                  Dữ liệu chi tiết sẽ được đồng bộ tự động ở Giai đoạn B.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {featuredItem && (
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Ví dụ tiêu biểu: {featuredItem.name}
          </h2>
          <JsCodeBlock code={featuredItem.exampleCode} caption={featuredItem.exampleCaption} />
          <JsLiveRunner packageId={activeLibrary.id} code={featuredItem.exampleCode} />
        </section>
      )}
    </div>
  );
}
