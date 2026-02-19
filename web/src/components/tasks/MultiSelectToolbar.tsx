"use client";

// T229: MultiSelectToolbar component — toolbar for bulk actions on selected tasks (stub)

import { useMultiSelectStore } from "@/lib/store";

export function MultiSelectToolbar() {
  const { getSelectedCount, clearSelection } = useMultiSelectStore();
  const count = getSelectedCount();

  if (count === 0) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 shadow-lg rounded-lg px-4 py-2 flex items-center gap-4 border"
      data-testid="multi-select-toolbar"
    >
      <span className="text-sm font-medium">{count} selected</span>
      <button
        className="text-sm text-red-600 hover:underline"
        onClick={clearSelection}
      >
        Clear
      </button>
      {/* Future: bulk delete, move, assign, etc. */}
    </div>
  );
}

export default MultiSelectToolbar;
