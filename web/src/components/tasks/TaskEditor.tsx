"use client";

// TaskEditor component (T088)
// Expandable inline editor for tasks: title, item type, priority, date, pin, markdown

import { useState, useCallback } from "react";
import type { Task, ItemType, Priority } from "@/types/models";
import { useTaskStore } from "@/lib/store";

interface TaskEditorProps {
  task: Task;
  onClose?: () => void;
}

export function TaskEditor({ task, onClose }: TaskEditorProps) {
  const { updateTaskAsync } = useTaskStore();

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.taskDescription ?? "");
  const [itemType, setItemType] = useState<ItemType>(task.itemType);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate ?? "");
  const [isPinned, setIsPinned] = useState(task.isPinned);

  const handleSave = useCallback(async () => {
    await updateTaskAsync(task.id, {
      title,
      taskDescription: description || undefined,
      itemType,
      priority,
      dueDate: dueDate || undefined,
      isPinned,
    });
    onClose?.();
  }, [task.id, title, description, itemType, priority, dueDate, isPinned, updateTaskAsync, onClose]);

  return (
    <div
      className="border rounded-lg p-4 bg-white dark:bg-gray-900 shadow-sm space-y-3"
      data-testid={`task-editor-${task.id}`}
    >
      {/* Title */}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full text-lg font-medium border-b border-gray-200 dark:border-gray-700 pb-1 bg-transparent focus:outline-none focus:border-blue-500"
        placeholder="Task title"
        data-testid="task-editor-title"
      />

      {/* Item Type Toggle */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setItemType(0)}
          className={`px-3 py-1 text-xs rounded ${
            itemType === 0
              ? "bg-blue-500 text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-600"
          }`}
          data-testid="task-editor-type-task"
        >
          Task
        </button>
        <button
          type="button"
          onClick={() => setItemType(1)}
          className={`px-3 py-1 text-xs rounded ${
            itemType === 1
              ? "bg-blue-500 text-white"
              : "bg-gray-100 dark:bg-gray-800 text-gray-600"
          }`}
          data-testid="task-editor-type-note"
        >
          Note
        </button>
      </div>

      {/* Description / Markdown */}
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={4}
        className="w-full text-sm border rounded p-2 bg-transparent focus:outline-none focus:border-blue-500 dark:border-gray-700"
        placeholder="Add description (supports Markdown)"
        data-testid="task-editor-description"
      />

      {/* Priority Picker */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Priority:</span>
        {([1, 2, 3, 4] as Priority[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPriority(p)}
            className={`w-7 h-7 text-xs rounded ${
              priority === p
                ? "bg-blue-500 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600"
            }`}
            data-testid={`task-editor-priority-${p}`}
          >
            P{p}
          </button>
        ))}
      </div>

      {/* Date Picker */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Due:</span>
        <input
          type="date"
          value={dueDate ? dueDate.slice(0, 10) : ""}
          onChange={(e) => setDueDate(e.target.value ? new Date(e.target.value).toISOString() : "")}
          className="text-sm border rounded px-2 py-1 bg-transparent dark:border-gray-700"
          data-testid="task-editor-due-date"
        />
      </div>

      {/* Pin Toggle */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={isPinned}
          onChange={(e) => setIsPinned(e.target.checked)}
          className="rounded"
          data-testid="task-editor-pin"
        />
        <span className="text-xs text-gray-500">Pin to top</span>
      </label>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700"
            data-testid="task-editor-cancel"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
          data-testid="task-editor-save"
        >
          Save
        </button>
      </div>
    </div>
  );
}

export default TaskEditor;
