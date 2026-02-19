"use client";

// T161: Pinboard page — shows pinned tasks

import { useTaskStore, useProjectStore } from "@/lib/store";

export default function PinboardPage() {
  const { tasks } = useTaskStore();
  const { projects } = useProjectStore();

  const pinnedTasks = tasks.filter((t) => t.isPinned && !t.isCompleted);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold">Pinboard</h1>
      {pinnedTasks.length === 0 && (
        <p className="text-gray-500">No pinned tasks.</p>
      )}
      <ul className="space-y-1">
        {pinnedTasks.map((task) => {
          const project = projects.find((p) => p.id === task.projectId);
          return (
            <li
              key={task.id}
              className="flex items-center gap-2 rounded px-2 py-1 text-sm"
            >
              <span>{task.title}</span>
              {project && (
                <span className="ml-auto text-xs text-gray-400">
                  {project.name}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
