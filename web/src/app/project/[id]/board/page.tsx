"use client";

// T160: Board (Kanban) view for a project

import { useProjectStore } from "@/lib/store";

export default function BoardPage({ params }: { params: { id: string } }) {
  const { projects, getColumnsForProject, moveCardBetweenColumns, toggleViewMode } =
    useProjectStore();

  const project = projects.find((p) => p.id === params.id);
  const columns = getColumnsForProject(params.id);

  if (!project) {
    return <div className="p-8 text-gray-500">Project not found.</div>;
  }

  return (
    <div className="p-8">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className="inline-block h-4 w-4 rounded-full"
            style={{ backgroundColor: project.colorHex }}
          />
          <h1 className="text-2xl font-bold">{project.name}</h1>
        </div>
        <button
          className="rounded bg-gray-200 px-3 py-1 text-sm hover:bg-gray-300"
          onClick={() => toggleViewMode(params.id)}
        >
          Switch to List
        </button>
      </header>

      <div className="flex gap-4 overflow-x-auto">
        {columns.map(({ section, tasks }) => (
          <div
            key={section.id}
            className="w-72 flex-shrink-0 rounded-lg bg-gray-100 p-4"
          >
            <h2 className="mb-3 font-semibold text-gray-700">{section.name}</h2>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded bg-white p-3 shadow-sm"
                  draggable
                >
                  <p className="text-sm">{task.title}</p>
                </div>
              ))}
              {tasks.length === 0 && (
                <p className="text-sm text-gray-400">No tasks</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
