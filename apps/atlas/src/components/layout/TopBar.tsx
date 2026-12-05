import { Menu, Moon, Sun } from 'lucide-react';
import type { JsApiItem, JsGroup, JsLibrary, JsMajorGroup } from '../../types/atlas';

interface TopBarProps {
  library: JsLibrary;
  majorGroup: JsMajorGroup | undefined;
  group: JsGroup | undefined;
  item: JsApiItem | undefined;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileSidebar: () => void;
  onGoLibraryOverview: () => void;
}

export function TopBar({
  library,
  majorGroup,
  group,
  item,
  isDark,
  onToggleTheme,
  onOpenMobileSidebar,
  onGoLibraryOverview,
}: TopBarProps) {
  return (
    <header className="h-14 px-5 sm:px-8 border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-[#0B0F17]/80 backdrop-blur-sm sticky top-0 z-20 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 -ml-2 rounded-md text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          aria-label="Mở danh mục thư viện và nhóm API"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          className="flex items-center gap-2 text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 min-w-0"
          aria-label="Đường dẫn hiện tại"
        >
          <button
            type="button"
            onClick={onGoLibraryOverview}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            {library.name}
          </button>

          {majorGroup && (
            <>
              <span aria-hidden="true">/</span>
              <span className="hidden md:inline truncate">{majorGroup.name}</span>
              <span className="hidden md:inline" aria-hidden="true">
                /
              </span>
            </>
          )}

          {group && (
            <>
              <span className="md:hidden" aria-hidden="true">
                /
              </span>
              <span className="truncate">{group.name}</span>
            </>
          )}

          {item && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-mono font-medium text-neutral-900 dark:text-white truncate">
                {item.name}
              </span>
            </>
          )}
        </nav>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      >
        {isDark ? (
          <>
            <Sun className="w-3.5 h-3.5" />
            <span>Giao diện sáng</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5" />
            <span>Giao diện tối</span>
          </>
        )}
      </button>
    </header>
  );
}
