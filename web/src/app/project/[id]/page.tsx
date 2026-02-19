"use client";

// Minimal project detail page (T104)

import { useEffect, useState } from "react";
import { useProjectStore, useSectionStore, useTaskStore } from "@/lib/store";
import type { Task } from "@/types/models";

export default function ProjectPage({ params }: { params: { id: string } }) {
  const { projects } = useProjectStore();
  const { sections } = useSectionStore();
  const { tasks } = useTaskStore();
  const [projectTasks, setProjectTasks] = useState<Task[]>([]);

  const project = projects.find((p) => p.id === params.id);
  const projectSections = sections.filter((s) => s.projectId === params.id);

  useEffect(() => {
    setProjectTasks(tasks.filter((t) => t.projectId === params.id));
  }, [tasks, params.id]);

  if (!project) {
    return <div className="p-8 text-gray-500">Project not found.</div>;
  }

  const unsectionedTasks = projectTasks.filter((t) => !t.sectionId);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <header className="mb-6 flex items-center gap-3">
        <span
          className="inline-block h-4 w-4 rounded-full"
          style={{ backgroundColor: project.colorHex }}
        />
        <h1 className="text-2xl font-bold">{project.name}</h1>
      </header>

      {/* Unsectioned tasks */}
      {unsectionedTasks.length > 0 && (
        <ul className="mb-6 space-y-1">
          {unsectionedTasks.map((task) => (
            <li key={task.id} className="flex items-center gap-2 rounded px-2 py-1 text-sm">
              <input type="checkbox" checked={task.isCompleted} readOnly />
              <span className={task.isCompleted ? "line-through text-gray-400" : ""}>
                {task.title}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Sections with tasks */}
      {projectSections.map((section) => {
        const sectionTasks = projectTasks.filter((t) => t.sectionId === section.id);
        return (
          <div key={section.id} className="mb-6">
            <h2 className="mb-2 text-lg font-semibold text-gray-700">{section.name}</h2>
            <ul className="space-y-1">
              {sectionTasks.map((task) => (
                <li key={task.id} className="flex items-center gap-2 rounded px-2 py-1 text-sm">
                  <input type="checkbox" checked={task.isCompleted} readOnly />
                  <span className={task.isCompleted ? "line-through text-gray-400" : ""}>
                    {task.title}
                  </span>
                </li>
              ))}
              {sectionTasks.length === 0 && (
                <li className="px-2 py-1 text-sm text-gray-400">No tasks</li>
              )}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
