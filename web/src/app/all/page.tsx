"use client";

// T161: All Items page — all tasks grouped by project

import { useTaskStore, useProjectStore } from "@/lib/store";

export default function AllPage() {
  const { tasks } = useTaskStore();
  const { projects } = useProjectStore();

  const activeTasks = tasks.filter((t) => !t.isCompleted);

  // Group tasks by project
  const grouped = projects.map((project) => ({
    project,
    tasks: activeTasks.filter((t) => t.projectId === project.id),
  }));

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold">All Items</h1>
      {grouped.map(({ project, tasks: projectTasks }) => (
        <div key={project.id} className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: project.colorHex }}
            />
            <h2 className="text-lg font-semibold text-gray-700">
              {project.name}
            </h2>
          </div>
          {projectTasks.length === 0 ? (
            <p className="px-2 text-sm text-gray-400">No tasks</p>
          ) : (
            <ul className="space-y-1">
              {projectTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-2 rounded px-2 py-1 text-sm"
                >
                  <input type="checkbox" checked={false} readOnly />
                  <span>{task.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
