import { useState } from 'react';
import { ApiDetail } from './components/detail/ApiDetail';
import { TopBar } from './components/layout/TopBar';
import { LibraryOverview } from './components/overview/LibraryOverview';
import { Sidebar } from './components/sidebar/Sidebar';
import { JS_LIBRARIES } from './data/libraries';
import { useLibraryExplorer } from './hooks/useLibraryExplorer';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const {
    activeLibrary,
    expandedMajorGroupIds,
    expandedGroupIds,
    selectedMajorGroup,
    selectedGroup,
    selectedItem,
    selectedItemId,
    searchQuery,
    setSearchQuery,
    selectLibrary,
    toggleMajorGroup,
    toggleGroup,
    openGroup,
    selectItem,
    clearSelectedItem,
  } = useLibraryExplorer();

  return (
    <div className="h-screen overflow-hidden flex bg-[#FAFAFA] dark:bg-[#0B0F17] text-[#111827] dark:text-[#F3F4F6]">
      <Sidebar
        libraries={JS_LIBRARIES}
        activeLibrary={activeLibrary}
        expandedMajorGroupIds={expandedMajorGroupIds}
        expandedGroupIds={expandedGroupIds}
        selectedItemId={selectedItemId}
        searchQuery={searchQuery}
        onSelectLibrary={selectLibrary}
        onSearchChange={setSearchQuery}
        onToggleMajorGroup={toggleMajorGroup}
        onToggleGroup={toggleGroup}
        onSelectItem={selectItem}
        onGoHome={clearSelectedItem}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <TopBar
          library={activeLibrary}
          majorGroup={selectedMajorGroup}
          group={selectedGroup}
          item={selectedItem}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onGoLibraryOverview={clearSelectedItem}
        />

        <main className="flex-1 overflow-y-auto">
          {selectedItem ? (
            <ApiDetail
              library={activeLibrary}
              majorGroup={selectedMajorGroup}
              group={selectedGroup}
              item={selectedItem}
              onSelectItem={selectItem}
            />
          ) : (
            <LibraryOverview
              libraries={JS_LIBRARIES}
              activeLibrary={activeLibrary}
              onSelectLibrary={selectLibrary}
              onOpenGroup={(groupId) => {
                openGroup(groupId);
                setIsMobileSidebarOpen(true);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
