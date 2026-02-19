"use client";

// TaskList component (T086)
// Renders a list of tasks with loading skeleton and empty state

import { useEffect } from "react";
import { useTaskStore } from "@/lib/store";
import { TaskRow } from "./TaskRow";

export function TaskList({ projectId }: { projectId?: string }) {
  const { tasks, loading, fetchTasks } = useTaskStore();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filtered = projectId
    ? tasks.filter((t) => t.projectId === projectId)
    : tasks;

  if (loading) {
    return (
      <div className="space-y-2 animate-pulse" data-testid="task-list-skeleton">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-12 bg-gray-200 dark:bg-gray-700 rounded"
          />
        ))}
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 text-gray-400"
        data-testid="task-list-empty"
      >
        <p className="text-lg font-medium">No tasks yet</p>
        <p className="text-sm">Create a task to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-1" data-testid="task-list">
      {filtered.map((task) => (
        <TaskRow key={task.id} task={task} />
      ))}
    </div>
  );
}

export default TaskList;
