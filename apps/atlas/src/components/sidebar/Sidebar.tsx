import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { countMajorGroupItems } from '../../data/libraries';
import type { JsLibrary } from '../../types/atlas';
import { LibrarySwitcher } from './LibrarySwitcher';

interface SidebarProps {
  libraries: JsLibrary[];
  activeLibrary: JsLibrary;
  expandedMajorGroupIds: Set<string>;
  expandedGroupIds: Set<string>;
  selectedItemId: string | null;
  searchQuery: string;
  onSelectLibrary: (libraryId: string) => void;
  onSearchChange: (value: string) => void;
  onToggleMajorGroup: (majorGroupId: string) => void;
  onToggleGroup: (groupId: string) => void;
  onSelectItem: (itemId: string) => void;
  onGoHome: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  libraries,
  activeLibrary,
  expandedMajorGroupIds,
  expandedGroupIds,
  selectedItemId,
  searchQuery,
  onSelectLibrary,
  onSearchChange,
  onToggleMajorGroup,
  onToggleGroup,
  onSelectItem,
  onGoHome,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredMajorGroups = activeLibrary.majorGroups
    .map((majorGroup) => {
      if (!normalizedQuery) return majorGroup;

      const majorMatches = majorGroup.name.toLowerCase().includes(normalizedQuery);
      const matchingGroups = majorGroup.groups
        .map((group) => {
          const groupMatches = group.name.toLowerCase().includes(normalizedQuery);
          const matchingItems = group.items.filter(
            (it) =>
              it.name.toLowerCase().includes(normalizedQuery) ||
              it.title.toLowerCase().includes(normalizedQuery) ||
              it.summary.toLowerCase().includes(normalizedQuery)
          );
          if ((groupMatches || majorMatches) && matchingItems.length === 0) {
            return group;
          }
          return { ...group, items: matchingItems };
        })
        .filter((group) => group.items.length > 0);

      return { ...majorGroup, groups: matchingGroups };
    })
    .filter((majorGroup) => majorGroup.groups.length > 0);

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-80 shrink-0 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0B0F17] flex flex-col transition-transform duration-200 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onGoHome();
                onCloseMobile();
              }}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              <span className="text-base font-bold tracking-tight text-neutral-900 dark:text-white">
                JSAtlas
              </span>
              <span className="ml-2 text-[11px] font-mono text-blue-600 dark:text-blue-400">
                fast*.js
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-md text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              aria-label="Đóng thanh điều hướng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <LibrarySwitcher
            libraries={libraries}
            activeLibrary={activeLibrary}
            onSelectLibrary={onSelectLibrary}
          />

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm hàm, class, driver..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-3" aria-label="Danh mục API">
          {filteredMajorGroups.length === 0 ? (
            <div className="px-2 py-6 text-center text-xs text-neutral-400">
              Không tìm thấy API phù hợp.
            </div>
          ) : (
            filteredMajorGroups.map((majorGroup) => {
              const isMajorOpen = normalizedQuery
                ? true
                : expandedMajorGroupIds.has(majorGroup.id);

              return (
                <div key={majorGroup.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => onToggleMajorGroup(majorGroup.id)}
                    className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-left text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/60"
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {isMajorOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                      )}
                      <span className="truncate">{majorGroup.name}</span>
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400 shrink-0">
                      {countMajorGroupItems(majorGroup)}
                    </span>
                  </button>

                  {isMajorOpen && (
                    <div className="pl-3 space-y-1">
                      {majorGroup.groups.map((group) => {
                        const isGroupOpen = normalizedQuery
                          ? true
                          : expandedGroupIds.has(group.id);

                        return (
                          <div key={group.id} className="space-y-0.5">
                            <button
                              type="button"
                              onClick={() => onToggleGroup(group.id)}
                              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-left text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/50"
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                {isGroupOpen ? (
                                  <ChevronDown className="w-3 h-3 shrink-0 text-neutral-400" />
                                ) : (
                                  <ChevronRight className="w-3 h-3 shrink-0 text-neutral-400" />
                                )}
                                <span className="truncate">{group.name}</span>
                              </span>
                              <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                                {group.items.length}
                              </span>
                            </button>

                            {isGroupOpen && (
                              <ul className="pl-4 space-y-0.5">
                                {group.items.map((item) => {
                                  const isSelected = item.id === selectedItemId;
                                  return (
                                    <li key={item.id}>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onSelectItem(item.id);
                                          onCloseMobile();
                                        }}
                                        className={`w-full px-2.5 py-1.5 rounded-md text-left text-xs font-mono truncate transition-colors ${
                                          isSelected
                                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                                            : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/40 hover:text-neutral-900 dark:hover:text-neutral-100'
                                        }`}
                                      >
                                        {item.name}
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </nav>
      </aside>
    </>
  );
}
