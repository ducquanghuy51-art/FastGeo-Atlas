import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LIBRARY_ID,
  findGroupLocationInLibrary,
  getLibraryById,
  getLoadedLibraryById,
  loadLibraryById,
  resolveItemInLibrary,
} from '../data/libraries';
import type { JsLibrary } from '../types/atlas';

export function useLibraryExplorer() {
  const [activeLibraryId, setActiveLibraryId] = useState<string>(DEFAULT_LIBRARY_ID);
  const [loadedLibraries, setLoadedLibraries] = useState<Record<string, JsLibrary>>({});
  const [expandedMajorGroupIds, setExpandedMajorGroupIds] = useState<Set<string>>(
    () => new Set()
  );
  const [expandedGroupIds, setExpandedGroupIds] = useState<Set<string>>(
    () => new Set()
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (getLoadedLibraryById(activeLibraryId)) return;
    loadLibraryById(activeLibraryId).then((lib) => {
      if (!cancelled) {
        setLoadedLibraries((prev) => ({ ...prev, [lib.id]: lib }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeLibraryId]);

  const activeLibrary = useMemo(
    () => loadedLibraries[activeLibraryId] ?? getLibraryById(activeLibraryId),
    [loadedLibraries, activeLibraryId]
  );

  const resolvedLocation = useMemo(
    () => resolveItemInLibrary(activeLibrary, selectedItemId),
    [activeLibrary, selectedItemId]
  );

  function selectLibrary(libraryId: string) {
    if (libraryId === activeLibraryId) {
      setSelectedItemId(null);
      return;
    }
    setActiveLibraryId(libraryId);
    setExpandedMajorGroupIds(new Set());
    setExpandedGroupIds(new Set());
    setSelectedItemId(null);
    setSearchQuery('');
  }

  function toggleMajorGroup(majorGroupId: string) {
    setExpandedMajorGroupIds((prev) => {
      const next = new Set(prev);
      if (next.has(majorGroupId)) next.delete(majorGroupId);
      else next.add(majorGroupId);
      return next;
    });
  }

  function toggleGroup(groupId: string) {
    setExpandedGroupIds((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }

  function openGroup(groupId: string) {
    const loc = findGroupLocationInLibrary(activeLibrary, groupId);
    if (!loc) return;
    setExpandedMajorGroupIds((prev) => new Set(prev).add(loc.majorGroupId));
    setExpandedGroupIds((prev) => new Set(prev).add(loc.groupId));
  }

  function selectItem(itemId: string) {
    const loc = resolveItemInLibrary(activeLibrary, itemId);
    if (loc.majorGroup && loc.group) {
      setExpandedMajorGroupIds((prev) => new Set(prev).add(loc.majorGroup!.id));
      setExpandedGroupIds((prev) => new Set(prev).add(loc.group!.id));
    }
    setSelectedItemId(itemId);
  }

  function clearSelectedItem() {
    setSelectedItemId(null);
  }

  return {
    activeLibrary,
    expandedMajorGroupIds,
    expandedGroupIds,
    selectedMajorGroup: resolvedLocation.majorGroup,
    selectedGroup: resolvedLocation.group,
    selectedItem: resolvedLocation.item,
    selectedItemId,
    searchQuery,
    setSearchQuery,
    selectLibrary,
    toggleMajorGroup,
    toggleGroup,
    openGroup,
    selectItem,
    clearSelectedItem,
  };
}
