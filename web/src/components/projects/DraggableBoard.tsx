"use client";

// T201: DraggableBoard – minimal stub for drag-and-drop board view
// Full implementation will use @dnd-kit in a future task.

import type { Section } from "@/types/models";
import type { Task } from "@/types/models";

interface Column {
  section: Section;
  tasks: Task[];
}

interface DraggableBoardProps {
  columns: Column[];
  projectId: string;
}

export default function DraggableBoard({ columns, projectId }: DraggableBoardProps) {
  return (
    <div data-testid="draggable-board" data-project-id={projectId}>
      {columns.map((col) => (
        <div key={col.section.id} data-testid={`board-column-${col.section.id}`}>
          <h3>{col.section.name}</h3>
          {col.tasks.map((task) => (
            <div key={task.id} data-testid={`board-card-${task.id}`}>
              {task.title}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
