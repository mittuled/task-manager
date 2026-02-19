"use client";

// T200: DraggableTaskList – minimal stub for drag-and-drop task list
// Full implementation will use @dnd-kit in a future task.

import type { Task } from "@/types/models";

interface DraggableTaskListProps {
  tasks: Task[];
  sectionId?: string;
}

export default function DraggableTaskList({ tasks, sectionId }: DraggableTaskListProps) {
  return (
    <div data-testid="draggable-task-list" data-section-id={sectionId}>
      {tasks.map((task) => (
        <div key={task.id} data-testid={`task-item-${task.id}`}>
          {task.title}
        </div>
      ))}
    </div>
  );
}
