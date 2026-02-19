"use client";

// Minimal ProjectEditor dialog component (T105)

import { useState } from "react";
import { useProjectStore } from "@/lib/store";
import type { Project } from "@/types/models";

const COLOR_OPTIONS = [
  "#FF6B6B", "#FFA500", "#FFD93D", "#6BCB77",
  "#4D96FF", "#9B59B6", "#E91E63", "#607D8B",
];

interface ProjectEditorProps {
  project?: Project;
  onClose: () => void;
}

export default function ProjectEditor({ project, onClose }: ProjectEditorProps) {
  const { createProjectAsync, updateProjectAsync } = useProjectStore();

  const [name, setName] = useState(project?.name ?? "");
  const [colorHex, setColorHex] = useState(project?.colorHex ?? COLOR_OPTIONS[0]);
  const [icon, setIcon] = useState(project?.icon ?? "📁");

  const isEditing = !!project;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isEditing) {
      await updateProjectAsync(project.id, { name, colorHex, icon });
    } else {
      const newProject: Project = {
        id: `project-${Date.now()}`,
        name,
        colorHex,
        icon,
        iconType: 1,
        viewMode: 0,
        isArchived: false,
        isInbox: false,
        isShared: false,
        sortOrder: 0,
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      };
      await createProjectAsync(newProject);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
      >
        <h2 className="mb-4 text-lg font-semibold">
          {isEditing ? "Edit Project" : "New Project"}
        </h2>

        {/* Name */}
        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Project name"
            autoFocus
          />
        </label>

        {/* Color picker */}
        <div className="mb-3">
          <span className="mb-1 block text-sm font-medium text-gray-700">Color</span>
          <div className="flex gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColorHex(c)}
                className={`h-7 w-7 rounded-full border-2 ${
                  colorHex === c ? "border-gray-800" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Icon */}
        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Icon</span>
          <input
            type="text"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-20 rounded border px-3 py-2 text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={2}
          />
        </label>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            {isEditing ? "Save" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
