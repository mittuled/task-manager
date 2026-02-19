"use client";

// T161: Completed tasks page

import { useTaskStore, useProjectStore } from "@/lib/store";

export default function CompletedPage() {
  const { tasks } = useTaskStore();
  const { projects } = useProjectStore();

  const completedTasks = tasks.filter((t) => t.isCompleted);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold">Completed</h1>
      {completedTasks.length === 0 && (
        <p className="text-gray-500">No completed tasks yet.</p>
      )}
      <ul className="space-y-1">
        {completedTasks.map((task) => {
          const project = projects.find((p) => p.id === task.projectId);
          return (
            <li
              key={task.id}
              className="flex items-center gap-2 rounded px-2 py-1 text-sm"
            >
              <input type="checkbox" checked readOnly />
              <span className="text-gray-400 line-through">{task.title}</span>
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
