"use client";

// SubtaskList component (T168)
// Shows subtasks for a parent task with add input, checkboxes, delete, and progress bar

import { useState } from "react";
import { useTaskStore } from "@/lib/store";

interface SubtaskListProps {
  parentTaskId: string;
}

export function SubtaskList({ parentTaskId }: SubtaskListProps) {
  const {
    getSubtasks,
    addSubtask,
    removeSubtask,
    toggleSubtaskComplete,
    getSubtaskProgress,
    canAddSubtask,
  } = useTaskStore();

  const [newTitle, setNewTitle] = useState("");

  const subtasks = getSubtasks(parentTaskId);
  const progress = getSubtaskProgress(parentTaskId);
  const canAdd = canAddSubtask(parentTaskId);
  const progressPercent =
    progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  const handleAdd = () => {
    const trimmed = newTitle.trim();
    if (!trimmed || !canAdd) return;
    addSubtask(parentTaskId, trimmed);
    setNewTitle("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAdd();
    }
  };

  return (
    <div className="mt-2" data-testid={`subtask-list-${parentTaskId}`}>
      {/* Progress bar */}
      {progress.total > 0 && (
        <div className="mb-2">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>
              {progress.completed}/{progress.total} completed
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Subtask list */}
      <ul className="space-y-1">
        {subtasks.map((subtask) => (
          <li
            key={subtask.id}
            className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-800 group"
            data-testid={`subtask-row-${subtask.id}`}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={subtask.isCompleted}
              onClick={() => toggleSubtaskComplete(subtask.id)}
              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                subtask.isCompleted
                  ? "bg-blue-500 border-blue-500 text-white"
                  : "border-gray-300 dark:border-gray-600"
              }`}
              data-testid={`subtask-checkbox-${subtask.id}`}
            >
              {subtask.isCompleted && (
                <svg
                  className="w-2.5 h-2.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </button>

            <span
              className={`flex-1 text-sm ${
                subtask.isCompleted
                  ? "line-through text-gray-400"
                  : "text-gray-900 dark:text-gray-100"
              }`}
            >
              {subtask.title}
            </span>

            <button
              type="button"
              onClick={() => removeSubtask(subtask.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 text-xs"
              data-testid={`subtask-delete-${subtask.id}`}
              aria-label={`Delete subtask ${subtask.title}`}
            >
              &times;
            </button>
          </li>
        ))}
      </ul>

      {/* Add subtask input */}
      {canAdd && (
        <div className="flex items-center gap-2 mt-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add subtask..."
            className="flex-1 text-sm px-2 py-1 border border-gray-200 dark:border-gray-700 rounded bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500"
            data-testid={`subtask-input-${parentTaskId}`}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="text-sm text-blue-500 hover:text-blue-600 font-medium"
            data-testid={`subtask-add-btn-${parentTaskId}`}
          >
            Add
          </button>
        </div>
      )}
    </div>
  );
}

export default SubtaskList;
