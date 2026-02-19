"use client";

// TaskRow component (T087)
// Renders a single task row with checkbox, title, priority, due date, labels, pin

import type { Task } from "@/types/models";
import { useTaskStore } from "@/lib/store";

const PRIORITY_COLORS: Record<number, string> = {
  1: "text-red-500",
  2: "text-orange-500",
  3: "text-blue-500",
  4: "text-gray-400",
};

export function TaskRow({ task }: { task: Task }) {
  const { toggleComplete } = useTaskStore();

  const isNote = task.itemType === 1;

  return (
    <div
      className="flex items-center gap-3 px-3 py-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 group"
      data-testid={`task-row-${task.id}`}
    >
      {/* Checkbox — hidden for notes */}
      {!isNote && (
        <button
          type="button"
          role="checkbox"
          aria-checked={task.isCompleted}
          onClick={() => toggleComplete(task.id)}
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
            task.isCompleted
              ? "bg-blue-500 border-blue-500 text-white"
              : "border-gray-300 dark:border-gray-600"
          }`}
          data-testid={`task-checkbox-${task.id}`}
        >
          {task.isCompleted && (
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
      )}

      {/* Title */}
      <span
        className={`flex-1 text-sm ${
          task.isCompleted ? "line-through text-gray-400" : "text-gray-900 dark:text-gray-100"
        }`}
      >
        {task.title}
      </span>

      {/* Priority flag */}
      {task.priority < 4 && (
        <span
          className={`text-xs font-semibold ${PRIORITY_COLORS[task.priority]}`}
          data-testid={`task-priority-${task.id}`}
        >
          P{task.priority}
        </span>
      )}

      {/* Due date */}
      {task.dueDate && (
        <span
          className="text-xs text-gray-500"
          data-testid={`task-due-${task.id}`}
        >
          {new Date(task.dueDate).toLocaleDateString()}
        </span>
      )}

      {/* Pin indicator */}
      {task.isPinned && (
        <span
          className="text-xs text-yellow-500"
          data-testid={`task-pin-${task.id}`}
          title="Pinned"
        >
          &#x1f4cc;
        </span>
      )}
    </div>
  );
}

export default TaskRow;
