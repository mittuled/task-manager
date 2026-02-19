"use client";

// Minimal ProjectSidebar component (T103)

import { useEffect } from "react";
import { useProjectStore } from "@/lib/store";

export default function ProjectSidebar() {
  const { projects, loading, fetchProjects } = useProjectStore();

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  if (loading) {
    return <div className="p-4 text-sm text-gray-500">Loading projects...</div>;
  }

  return (
    <nav className="flex flex-col gap-1 p-2">
      <h2 className="px-2 py-1 text-xs font-semibold uppercase text-gray-500">
        Projects
      </h2>
      {projects
        .filter((p) => !p.isArchived)
        .map((project) => (
          <a
            key={project.id}
            href={`/project/${project.id}`}
            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-gray-100"
          >
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: project.colorHex }}
            />
            <span className="truncate">{project.name}</span>
          </a>
        ))}
    </nav>
  );
}
