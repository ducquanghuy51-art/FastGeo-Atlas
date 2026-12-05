import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Layers } from 'lucide-react';
import { countLibraryItems } from '../../data/libraries';
import type { JsLibrary } from '../../types/atlas';

interface LibrarySwitcherProps {
  libraries: JsLibrary[];
  activeLibrary: JsLibrary;
  onSelectLibrary: (libraryId: string) => void;
}

export function LibrarySwitcher({
  libraries,
  activeLibrary,
  onSelectLibrary,
}: LibrarySwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <div className="px-1 pb-1.5 text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
        Thư viện đang mở
      </div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
              {activeLibrary.name}
            </div>
            <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
              v{activeLibrary.version} · {countLibraryItems(activeLibrary)} API
            </div>
          </div>
        </div>
        <ChevronsUpDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-50 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111827] shadow-lg py-1 max-h-72 overflow-y-auto"
        >
          {libraries.map((lib) => {
            const isSelected = lib.id === activeLibrary.id;
            return (
              <button
                key={lib.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectLibrary(lib.id);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{lib.name}</div>
                  <div className="text-[11px] font-mono text-neutral-400 truncate">
                    {lib.packageName}
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
